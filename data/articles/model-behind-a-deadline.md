A call to a language model is a network request to a service you do not run. It has a long tail, it is billed by the unit, it sometimes refuses work, and it can return a well-formed answer that is wrong.

Backend engineers already know how to live with dependencies like that. The usual tools apply. They need different numbers, and one of them needs a different shape.

## Start from the deadline

Per-call timeouts add up in ways nobody chose. A thirty-second timeout with three attempts is a ninety-second request, plus the waits in between, and by then the user has reloaded the page and started a second one.

Decide how long the whole operation may take, then pass the remaining time down.

```python title="app/llm/deadline.py"
import time
from dataclasses import dataclass


@dataclass(frozen=True)
class Deadline:
    at: float

    @classmethod
    def after(cls, seconds: float) -> "Deadline":
        return cls(time.monotonic() + seconds)

    @property
    def remaining(self) -> float:
        return max(0.0, self.at - time.monotonic())
```

`time.monotonic()` matters here. Wall-clock time can jump when a machine synchronises its clock, and a deadline should not move with it.

## Retry inside the budget

Retries help with rate limits and brief overloads. They do harm when the provider is struggling, since every client multiplies its traffic at the worst moment. Three rules keep them civil: retry only errors that can succeed later, add jitter, and never start an attempt that cannot finish.

```python title="app/llm/call.py"
import asyncio
import random
from collections.abc import Awaitable, Callable

from .deadline import Deadline


class Retryable(Exception):
    """Rate limited, overloaded, or a dropped connection."""


class BudgetExhausted(Exception):
    """No useful attempt fits in the time that is left."""


async def call_with_budget[T](
    attempt: Callable[[], Awaitable[T]],
    deadline: Deadline,
    *,
    max_attempts: int = 3,
    min_useful: float = 2.0,
) -> T:
    for n in range(max_attempts):
        if deadline.remaining < min_useful:
            break
        try:
            async with asyncio.timeout(deadline.remaining):
                return await attempt()
        except TimeoutError:
            break
        except Retryable:
            if n == max_attempts - 1:
                break
            backoff = random.uniform(0, 0.5 * 2**n)
            await asyncio.sleep(min(backoff, deadline.remaining))
    raise BudgetExhausted
```

Check what your SDK does before adding this. Several provider clients retry by default, and two layers of three attempts make nine requests. Turn one of them off.

> [!NOTE] Respect Retry-After
> If a rate-limit response says when to come back, use that value in place of the random backoff. If the wait is longer than the time remaining, fail now and let the caller decide.

## Limit concurrency before the provider does

A slow dependency fills up the service in front of it. If a call normally takes three seconds and today takes thirty, ten times as many requests are in flight, each holding memory and perhaps a database connection.

Put a ceiling on concurrent model calls, and keep the queue in front of it short. When it is full, turning a request away in a few milliseconds is kinder than accepting it and timing out after thirty seconds.

![A request passes a concurrency limit and a deadline before reaching the model. If the budget runs out it moves to a fallback path](/assets/articles/deadline-flow.webp "Every exit is designed. The question is which one a request takes, never whether it returns.")

Two related habits help:

- **Never hold a database transaction open across a model call.** Read what you need, commit, call the model, then open a new transaction to write.
- **Give background work its own limit.** A nightly summarisation job should not be able to starve the person waiting at a screen.

## Decide what failure looks like

"The AI is unavailable" is a product decision that often gets made by an exception handler. Write the ladder down for each feature while things are calm:

1. A full answer from the primary model.
2. A shorter answer from a smaller, faster model, if you have evaluated it on this task.
3. A useful result with no model at all: search results, a template, the unsorted list.
4. An honest message, with the user's input kept.

The third step is the one teams skip, and it is frequently the one users would accept. If the feature ranks support tickets, showing them by date is a working product.

A fallback model needs its own evaluation. Prompts tuned for one model do not transfer automatically, and a fallback that runs for the first time during an incident is an experiment on your users.

## Streaming changes what slow means

With streaming, total duration stops describing the experience. Track two numbers: the time to the first token, and the longest gap between tokens. A response that starts in under a second and runs for twenty feels healthy. One that stalls for eight seconds in the middle feels broken, although it may finish sooner.

So use two timers, a short one until the first token and a gap timer after that, inside the overall deadline. Remember too that retries end at the first token. Once text is on the screen, starting over means replacing what somebody is already reading.

## Record enough to explain one bad answer

Request rate and error rate will not tell you why an answer was wrong on Tuesday. For every call, record:

- the model identifier and prompt version
- input and output token counts
- time to first token and total time
- the attempt number, and which rung of the ladder answered
- the stop reason, because a truncated answer looks like a complete one

OpenTelemetry has [semantic conventions for generative AI](https://opentelemetry.io/docs/specs/semconv/gen-ai/), so these can sit in the same trace as the rest of the request. Keep prompt and response text out of ordinary logs unless you have decided who may read them and for how long.

None of this is specific to one provider, and little of it is new. A model is a slow, expensive and occasionally wrong dependency. Treat it as one, and the interesting part of the feature can stay interesting.
