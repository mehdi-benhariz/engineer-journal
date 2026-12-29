Most slow container pipelines are doing correct work twice. The dependencies did not change, the base image did not change, and the runner reinstalls everything anyway, because it is a fresh machine that has never seen the previous build.

Buying larger runners makes the repeated work faster. Understanding what the cache is keyed on removes it.

## What invalidates a layer

BuildKit turns a Dockerfile into a graph. Each step is keyed on its parent, its instruction and, for `COPY` and `ADD`, a checksum of the files involved. If a key matches, the result is reused. If it does not, that step runs, and so does every step that depends on it.

That last clause is the whole subject. A common first Dockerfile looks like this:

```dockerfile title="Dockerfile (before)"
FROM python:3.13-slim
WORKDIR /app
COPY . .
RUN pip install -r requirements.txt
CMD ["gunicorn", "config.wsgi"]
```

Changing one character in a README changes the checksum of `COPY . .`, which invalidates the install below it. The file that is edited most often sits above the step that costs the most.

![Two build graphs side by side. In the first, a source change invalidates the dependency install. In the second, only the final copy is rebuilt](/assets/articles/build-graph.webp "Order steps by how rarely their inputs change. The expensive install should depend on the lockfile and nothing else.")

## Copy what the step needs, when it needs it

The fix is to give the install step its real inputs, which are the manifest and the lockfile:

```dockerfile title="Dockerfile"
# syntax=docker/dockerfile:1
FROM python:3.13-slim AS build
COPY --from=ghcr.io/astral-sh/uv:0.9 /uv /bin/uv
ENV UV_COMPILE_BYTECODE=1 UV_LINK_MODE=copy
WORKDIR /app

# Changes rarely: dependencies only
COPY pyproject.toml uv.lock ./
RUN --mount=type=cache,target=/root/.cache/uv \
    uv sync --locked --no-dev --no-install-project

# Changes on every commit: your code
COPY . .
RUN --mount=type=cache,target=/root/.cache/uv \
    uv sync --locked --no-dev

FROM python:3.13-slim
RUN useradd --create-home app
COPY --from=build --chown=app:app /app /app
USER app
WORKDIR /app
ENV PATH="/app/.venv/bin:$PATH"
CMD ["gunicorn", "config.wsgi"]
```

A source change now reuses the dependency layer. The final stage starts from a clean base, so build tools never reach production, and the process does not run as root.

Add a `.dockerignore` before anything else. Without one, `.git`, local virtual environments and test output all count towards the checksum of `COPY . .`, and the image may contain files you did not intend to ship.

## The runner has no memory

This works beautifully on a laptop and then does nothing in CI. The layer cache lives in the builder, and an ephemeral runner gets a new builder for each job.

The cache has to live somewhere that survives, and you already have a registry:

```yaml title=".gitlab-ci.yml"
build:
  image: docker:29
  services: [docker:29-dind]
  variables:
    IMAGE: $CI_REGISTRY_IMAGE:$CI_COMMIT_SHA
    CACHE: $CI_REGISTRY_IMAGE/cache
  before_script:
    - echo "$CI_REGISTRY_PASSWORD" | docker login "$CI_REGISTRY" -u "$CI_REGISTRY_USER" --password-stdin
    - docker context create ci
    - docker buildx create --use ci
  script:
    - >
      docker buildx build --push --tag "$IMAGE"
      --cache-from "type=registry,ref=$CACHE:$CI_COMMIT_REF_SLUG"
      --cache-from "type=registry,ref=$CACHE:$CI_DEFAULT_BRANCH"
      --cache-to "type=registry,ref=$CACHE:$CI_COMMIT_REF_SLUG,mode=max"
      .
```

There are three decisions in that file worth making deliberately.

- **Two sources.** A branch reads its own cache first and falls back to the default branch, so the first pipeline on a new branch is already warm.
- **`mode=max`.** The default, `min`, exports only the layers in the final image. With a multi-stage build, that leaves out the stage where your dependencies were installed, which is the one you wanted to keep.
- **A named context.** With Docker-in-Docker over TLS, `docker buildx create` cannot take its connection from environment variables alone. Creating a context first avoids an error that is otherwise tedious to track down.

> [!NOTE] Cache mounts stay behind
> `RUN --mount=type=cache` speeds up repeated builds on one builder. Its contents are not part of any layer, so a registry cache does not export them. On ephemeral runners the mount starts empty each time, and the layer cache is doing the work.

## Build once, then promote

A fast build is wasted if each environment runs its own. Rebuilding for staging and again for production means the image you tested is not the image you deployed, even when the commit is the same, because a base tag or a package may have moved in between.

Build one image per commit, tag it with the commit SHA, and move that same artefact forward. Promotion then becomes adding a tag, and rollback becomes deploying an earlier SHA that already exists.

```yaml title=".gitlab-ci.yml"
promote:
  stage: deploy
  image: docker:29
  services: [docker:29-dind]
  rules:
    - if: $CI_COMMIT_TAG
  before_script:
    - echo "$CI_REGISTRY_PASSWORD" | docker login "$CI_REGISTRY" -u "$CI_REGISTRY_USER" --password-stdin
  script:
    - docker buildx imagetools create --tag "$CI_REGISTRY_IMAGE:$CI_COMMIT_TAG" "$CI_REGISTRY_IMAGE:$CI_COMMIT_SHA"
```

`imagetools create` works on the registry directly. Nothing is pulled, and nothing is rebuilt.

## Measure before the next change

Read one pipeline's log with `--progress=plain` and mark each step as `CACHED` or not. It takes five minutes and it tells you which of these problems you have:

1. The install step runs on every commit. Its inputs are too broad.
2. Everything runs on every commit. The cache is not being imported, so check the reference and the registry login.
3. Everything is cached and the job is still slow. The time is going into tests, pushes or image pulls, and the Dockerfile is no longer the place to look.

The third result is the good one. It means the build has stopped being the reason people wait.
