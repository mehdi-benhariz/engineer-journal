AI engineers need the parts of Python that keep an unreliable service under control: async calls, timeouts, retries, data validation, and tests. You need less machine learning code than most courses suggest. A model call is a slow network request that sometimes returns something wrong, and your Python has to expect that.

Python appears in 69% of the [111 AI engineer postings](/articles/ai-engineer-jobs) we collected on December 31, 2026. PyTorch, TensorFlow, or JAX appear in 6%.

![Engraved drawing of a workbench with a toolbox, gears, and a caliper around a segmented mechanical snake threaded with a gold ribbon](/assets/art/python-for-ai-engineers.webp "A few good tools, and one careful mechanism.")

## How much Python do you need?

| Learn first | Learn when you need it | Leave for later |
| --- | --- | --- |
| Functions, classes, modules | Web APIs with FastAPI or Django | Training loops |
| Dictionaries, lists, JSON | Database access | Custom neural networks |
| Exceptions and timeouts | Embeddings and vector search | GPU programming |
| Type hints and dataclasses | Background jobs | Advanced NumPy |
| `async` and `await` | Streaming responses | |
| Tests and Git | Packaging and Docker | |

If the first column feels comfortable, you're ready to build AI features.

## How do you call a model safely?

Every model call needs four protections:

![Diagram of a model call passing through a limit, a timeout, a check, and a retry before a result reaches the app](/assets/articles/python-for-ai-engineers-request.webp "The model is one box out of five. The other four are ordinary Python.")

This example sorts support messages. It uses a fake model, so it runs without an API key. The fake is slow and fails about 30% of the time on purpose.

```python title="app.py"
import asyncio
import json
import random
from dataclasses import dataclass


@dataclass(frozen=True)
class Ticket:
    category: str
    urgent: bool


CATEGORIES = {"billing", "bug", "question"}


async def fake_model(prompt: str) -> str:
    """Stands in for a real API call: slow, and it sometimes fails."""
    await asyncio.sleep(0.2)
    if random.random() < 0.3:
        raise TimeoutError("model timed out")
    text = prompt.lower()
    category = "billing" if "invoice" in text else "bug" if "crash" in text else "question"
    return json.dumps({"category": category, "urgent": "now" in text})


def parse_ticket(raw: str) -> Ticket:
    data = json.loads(raw)
    if not isinstance(data, dict):
        raise ValueError("expected a JSON object")
    if str(data.get("category")) not in CATEGORIES:
        raise ValueError(f"unknown category: {data.get('category')!r}")
    if not isinstance(data.get("urgent"), bool):
        raise ValueError("urgent must be true or false")
    return Ticket(data["category"], data["urgent"])


async def classify(message: str, limit: asyncio.Semaphore, attempts: int = 5) -> Ticket:
    for attempt in range(attempts):
        try:
            async with limit:
                raw = await asyncio.wait_for(fake_model(message), timeout=2)
            return parse_ticket(raw)
        except (TimeoutError, ValueError):
            if attempt == attempts - 1:
                raise
            await asyncio.sleep(0.1 * 2**attempt)
    raise AssertionError("unreachable")
```

What each part does:

- **The semaphore** limits how many calls run at once, which makes it easier to stay under the provider's rate limit.
- **`wait_for`** stops waiting after two seconds.
- **`parse_ticket`** checks the answer before the rest of your program sees it. Invalid JSON also raises a `ValueError`, so the same `except` line catches it.
- **The retry** waits a little longer each time, then gives up and raises the real error.

In a real project, replace `fake_model` with your provider's client. Check which exceptions it raises, because they usually aren't `TimeoutError`. Many clients also retry by themselves, so don't stack two retry loops.

## How do you test code that uses a model?

Write a small eval: a list of real inputs with the answers you expect.

```python title="eval.py"
import asyncio
import random
import time

from app import Ticket, classify

CASES = [
    ("My invoice is wrong", Ticket("billing", False)),
    ("The app crashes on login, fix it now", Ticket("bug", True)),
    ("How do I export my data?", Ticket("question", False)),
    ("I was charged twice", Ticket("billing", False)),
]


async def main() -> None:
    random.seed(7)
    limit = asyncio.Semaphore(4)
    start = time.perf_counter()
    results = await asyncio.gather(*(classify(text, limit) for text, _ in CASES))
    passed = 0
    for (text, expected), got in zip(CASES, results, strict=True):
        ok = got == expected
        passed += ok
        print("PASS" if ok else "FAIL", "|", text, "|", got.category)
    print(f"{passed}/{len(CASES)} passed in {time.perf_counter() - start:.1f}s")


asyncio.run(main())
```

Running it on Python 3.13 prints:

```text
PASS | My invoice is wrong | billing
PASS | The app crashes on login, fix it now | bug
PASS | How do I export my data? | question
FAIL | I was charged twice | question
3/4 passed in 0.5s
```

The failure is the useful line. The program ran without an error, and the answer was still wrong. Ordinary tests would miss that, which is why 70% of the postings mention evaluation.

The time is useful too. Four calls of at least 0.2 seconds each, some of them retried, finished in half a second because they ran together.

## Which Python libraries should you know?

Start with fewer than you think:

- **Your provider's client library.** Read its documentation before you add a framework.
- **[Pydantic](https://docs.pydantic.dev/latest/)** for checking structured data. It replaces a hand-written `parse_ticket` once you have more than a few fields.
- **[pytest](https://docs.pytest.org/en/stable/)** for ordinary tests around the model.
- **[FastAPI](https://fastapi.tiangolo.com/)** or your team's web framework, to put the feature behind an API.
- **[uv](https://docs.astral.sh/uv/)** to install Python versions and packages quickly.

Agent frameworks are optional. LangChain or LangGraph appear in 17% of the postings. Write one agent loop by hand first, so you know what the framework does for you.

## Do you need TypeScript too?

It helps, especially at product companies. TypeScript or JavaScript appears in 49% of the postings. OpenAI and Anthropic raise that number. Without them, it's 36%. Learn Python first, and add TypeScript when your work reaches the interface.

## How should you practice?

1. Copy the two files above and run them.
2. Fix the failing case, then add 10 cases of your own.
3. Replace the fake model with a real one, and set a spending limit first.
4. Give the model a tool. Our tested tutorial on [building an MCP server in Python](/articles/how-to-build-an-mcp-server) is a good next project.

The [AI engineer roadmap](/articles/how-to-become-an-ai-engineer) shows what comes after that.

## How this was researched

The skill figures come from 111 AI engineer postings, read on December 31, 2026, and you can [download the data](/assets/articles/ai-engineer-job-postings-2026-12-31.csv). We ran both files on Python 3.13.11 and pasted the output unchanged. Your timing can differ by a fraction of a second. The three-column table is a recommendation, not a measurement.
