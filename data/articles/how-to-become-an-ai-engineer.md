To become an AI engineer, learn to write solid Python, call a model reliably, add retrieval and tools, and measure the results with evals. Then ship one small project that real people use. If you already work as a software engineer, start at step 2. You can skip training your own models at first.

This order comes from what employers ask for. In [111 AI engineer postings](/articles/ai-engineer-jobs) from December 31, 2026, evaluation appears in 70% and Python in 69%. Deep learning libraries appear in 6%.

![Engraved drawing of a mountain ridge path that climbs past small buildings to an observatory at the top, followed by a gold ribbon](/assets/art/how-to-become-an-ai-engineer.webp "Each stop on the path is something you build, not something you watch.")

## What is the AI engineer roadmap?

![Diagram of six roadmap steps: Python and Git, model calls, retrieval, tools and agents, evals, and shipping](/assets/articles/ai-engineer-roadmap.webp "Finish each step with something that runs before you start the next.")

### 1. Learn Python and the basics of software

You need functions, classes, files, JSON, HTTP requests, tests, and Git. You also need to read an error message calmly. [Python for AI engineers](/articles/python-for-ai-engineers) lists the parts that matter and the parts you can leave for later.

**You're done when** you can build a small web API with tests, without following a tutorial.

### 2. Call a model like an engineer

Pick one provider and learn its API. Send a prompt, ask for structured output, and check that output before you use it. Handle timeouts, retries, and cost limits.

**You're done when** your script can sort 100 messages into categories and survive a failed call.

### 3. Add retrieval

Models don't know your documents. Learn to split text, search it, and pass the best parts to the model. Start with keyword search and a small set of documents, then try embeddings.

**You're done when** your tool answers from your documents, shows its source, and says so when it finds nothing.

### 4. Add tools and agents

Let the model call functions you wrote: look up an order, search a calendar, open a ticket. Set limits on what it may do and how many steps it may take. Building [an MCP server in Python](/articles/how-to-build-an-mcp-server) is good practice here.

**You're done when** an agent finishes a three-step task, and you can explain every call it made.

### 5. Write evals

Collect 50 real examples with known good answers. Score each version of your system against them, and read the failures yourself. This step is easy to skip, and it's the skill employers mention most after agents.

**You're done when** you can say "this change took us from 71% to 84%" and show the test set.

### 6. Ship it

Put the project online, or give it to a team that needs it. Add logs, a cost limit, and a way to turn it off. Then fix what breaks.

**You're done when** someone who isn't your friend uses it twice.

## How long does it take?

That depends on where you start, and nobody has a reliable figure. These are planning estimates, not survey results:

| Starting point | Steps to focus on | Rough plan at 10 hours a week |
| --- | --- | --- |
| Working software engineer | 2 to 6 | 3 to 4 months |
| Data scientist or analyst | 1, 2, and 6 | 4 to 6 months |
| Beginner in programming | All six | 12 months or more |

Doing it from scratch is possible, but it's really two goals: becoming a software engineer, then specializing. Be careful with any course that promises both in a few weeks.

## What projects should an AI engineer portfolio have?

One finished project beats five notebooks. Good choices solve a problem you know well:

- **A document assistant** for one narrow area, such as your town's planning rules, with sources in every answer.
- **A triage tool** that sorts messages or bug reports, with a published accuracy score.
- **A small agent** that does one boring task from start to finish, with a log of each step.

In the README, include the problem, a diagram, the eval results, what it costs per request, and what still fails. That last part shows judgment.

## How should you write an AI engineer resume?

Describe results, not tools. Compare these two lines:

- "Used LangChain, a vector database, and GPT to build a chatbot."
- "Built a support assistant that answers 200 test questions at 84% accuracy, up from 71%, for under one cent each."

The numbers here are an example. Use your own, and be ready to explain how you measured them. If your experience is ordinary software work, keep it: 93% of the postings mention production.

## Do you need math or machine learning first?

Not much to start. You need averages, percentages, and enough statistics to know that 20 test cases are too few. Linear algebra and training methods help later, especially if you move toward [machine learning engineering](/articles/ai-engineer-vs-ml-engineer).

A degree helps with some employers, but most postings don't mention one. See [do you need a degree?](/articles/ai-engineer-degree)

## What should you do this week?

1. Choose one annoying task that you or a friend does by hand.
2. Write 20 real examples of it, with the right answer for each.
3. Write a script that asks a model to do it, and count how many it gets right.

That's already a tiny eval, and it puts you ahead of people still choosing a course. For structured learning, compare [courses and certifications](/articles/ai-engineer-courses-certifications) or start with a [book](/articles/ai-engineer-books).

## How this was researched

The order of the steps follows the skills in 111 AI engineer postings, read on December 31, 2026. You can [download the data](/assets/articles/ai-engineer-job-postings-2026-12-31.csv). The time estimates and the "done when" tests are judgment, not measurements.
