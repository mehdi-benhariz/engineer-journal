AI engineer interviews usually test four things: ordinary coding, knowledge of language models, the design of an AI system, and how you decide whether it works. The last one catches people out. Prepare one project you can explain in depth, including its test results and what still fails.

These are practice questions built from what [111 live AI engineer postings](/articles/ai-engineer-jobs) ask for. They aren't leaked questions from any company, and each company runs its own process.

![Engraved drawing of a paneled room with a long table, two empty chairs, and a small machine, with a gold ribbon running in one door and out the other](/assets/art/ai-engineer-interview-questions.webp "The interview follows one thread: what goes in, what comes out, and how you know it's right.")

## What should you prepare first?

Use the postings to decide where your hours go:

| Topic | Share of postings | Practice |
| --- | --- | --- |
| Production | 93% | Explain a failure you handled |
| Agents | 87% | Design a loop with limits |
| Evaluation | 70% | Build a test set and defend it |
| Python | 69% | Async calls, parsing, clean functions |
| Communication | 61% | Explain a trade-off without jargon |
| Retrieval | 45% | Find out why a search missed |

## Language model questions

**What is the difference between RAG and fine-tuning?** RAG gives the model facts at the time of the question. Fine-tuning changes how the model behaves by training it on examples. Use RAG when the facts change or need a source. Consider fine-tuning when you need a steady style or format and prompts aren't enough.

**Why does a model make things up?** It produces likely text, not checked facts. Lower the risk by giving it sources, letting it say "I don't know," and checking its claims against those sources. You can reduce the problem, but you can't promise to remove it.

**What does temperature do?** It changes how much randomness goes into choosing the next word. A low value gives steadier output. It doesn't make the output correct, and it doesn't guarantee the same answer every time.

**What happens when the context gets very long?** Cost and response time go up, and the model can overlook details. Send less, but choose it better.

## Retrieval questions

**Your search returns the wrong document. How do you find out why?** Test retrieval on its own, before the model. Take 20 real questions, write down the right document for each, and count how often it's in the results. Then check how the text was split, then the search method.

This short program shows a classic failure. It compares questions and documents by shared words:

```python title="search.py"
import math
from collections import Counter

DOCS = {
    "refunds": "Refunds are paid within 14 days of a return",
    "shipping": "Orders ship within two working days",
    "warranty": "The warranty covers defects for two years",
}


def vector(text: str) -> Counter[str]:
    return Counter(text.lower().split())


def cosine(a: Counter[str], b: Counter[str]) -> float:
    dot = sum(a[word] * b[word] for word in a)
    size = math.hypot(*a.values()) * math.hypot(*b.values())
    return dot / size if size else 0.0


def search(query: str) -> tuple[str, float]:
    q = vector(query)
    scores = {name: cosine(q, vector(text)) for name, text in DOCS.items()}
    best = max(scores, key=scores.get)
    return best, round(scores[best], 2)


print(search("when are refunds paid"))
print(search("can I get my money back"))
```

It prints:

```text
('refunds', 0.5)
('refunds', 0.0)
```

The second result is the right document, but only by luck. The question shares no words with any document, so every score is 0, and the program returns the first one in the list. A good answer names two fixes: reject low scores, and add embeddings, which compare meaning instead of exact words.

## Evaluation questions

**How do you know your system is good enough to launch?** Agree on a target with the people who own the risk. Build a test set from real cases, including hard ones. Compare the system with what happens today, not with perfection.

**Can you use a model to grade another model?** Yes, if you check the grader. Have a person grade a sample, and measure how often the two agree. Without that step, you've only moved the problem.

**A change improves the average score but breaks three cases. Do you ship?** Look at the three. If they're wrong refunds, stop. If they're clumsy wording, it might be fine. The point is to read failures, not only the average.

## How do you answer an AI system design question?

Say you're asked to design an assistant that answers staff questions about company policy. Work in this order:

![Diagram of six steps for a design answer: task and risk, data, simplest version, evals, limits, and running it](/assets/articles/ai-engineer-interview-design.webp "Evals come fourth, before the clever parts.")

1. **Task and risk.** Who asks, and what does a wrong answer cost?
2. **Data.** Where are the policies, who may read them, and how often do they change?
3. **Simplest version.** Search plus one model call, with a link to the source.
4. **Evals.** 100 real questions, scored for the right source and the right answer.
5. **Limits.** Permissions, refusals, and a way to reach a person.
6. **Running it.** Logs, cost per question, and what you'd watch in the first week.

Start simple out loud. Many candidates jump to a group of agents when one search and one call would do.

## Coding questions

Expect ordinary Python more often than algorithm puzzles. Useful exercises:

- Call a slow function 100 times, with at most five running at once.
- Retry a failed call with growing waits, then give up cleanly.
- Read JSON from a model and reject anything that doesn't fit.

[Python for AI engineers](/articles/python-for-ai-engineers) shows the pattern for all three. If AI tools are allowed, say what you accept, what you change, and why.

## Questions about your own work

- What did you build, who used it, and what changed for them?
- What was the hardest failure, and how did you find it?
- What did you decide not to build?

Give real numbers, and say how you measured them. If a number is weak, say that too.

## What should you ask the interviewer?

- How do you decide that an AI feature is ready to launch?
- Who owns the test set?
- What broke in the last month?
- How much of this job is product work, and how much is customer work?

Vague answers to the first two mean you might be the first person to care. That can be a chance or a warning. For customer-facing roles, also read the [forward deployed engineer interview guide](/articles/forward-deployed-engineer-interview).

## How this was researched

The topic shares come from [our data](/assets/articles/ai-engineer-job-postings-2026-12-31.csv) of 111 postings, read on December 31, 2026. The questions and sample answers are our own. We ran the search program on Python 3.13 and pasted its output unchanged. For more practice, Chip Huyen's [Machine Learning Interviews](https://huyenchip.com/books/) book is free online.
