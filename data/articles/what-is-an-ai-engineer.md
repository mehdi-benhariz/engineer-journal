An AI engineer builds software on top of AI models that already exist. The work is connecting a model to real data and tools, testing whether its answers are good enough, and keeping the result running for real users. Most AI engineers don't train models from scratch.

That is what employers describe too. We collected 111 live AI engineer job postings on December 31, 2026. Of those, 93% mention production, 87% mention agents, and 70% mention evaluation. Only about 13% mention training models.

![Engraved drawing of an engine under a glass dome on a workbench, with gauges, valves, and a small machine joined to it by a gold line](/assets/art/what-is-an-ai-engineer.webp "The model is the engine under the glass. The job is everything connected to it.")

## What does an AI engineer do?

Most of the work falls into five parts, and they repeat:

1. **Pick a task worth doing.** Find one where a model helps and a mistake is affordable.
2. **Give the model what it needs.** Write the instructions, and fetch the right documents or records.
3. **Connect it to tools.** Let it search, look something up, or update a system, within limits.
4. **Measure the answers.** Build a set of test cases, called evals, and run them on every change.
5. **Ship it and watch it.** Track cost, speed, and failures, then feed the failures back into the tests.

![Diagram of five steps in a loop: pick a task, give context, connect tools, measure answers, ship and watch](/assets/articles/ai-engineer-work-loop.webp "The fourth step is what separates a product from a demo.")

Take a support team that wants suggested replies. An AI engineer would load past tickets, let the model look up an order, and test it on 200 real questions with known good answers. Then comes the usual software work: login, logging, error handling, and a way to turn it off.

## Where does the job title come from?

The title spread after ["The Rise of the AI Engineer"](https://www.latent.space/p/ai-engineer), an essay published on Latent Space on June 30, 2023. Its argument was simple: ready-made models let software engineers do work that used to need a research team.

The essay quotes Andrej Karpathy, who expected more AI engineers than machine learning engineers, and added: "One can be quite successful in this role without ever training anything."

Chip Huyen, who wrote the book *AI Engineering*, [defines the field](https://huyenchip.com/books/) in similar words: "the process of building applications with readily available foundation models."

## What skills do employers ask for?

| Skill or topic | Share of 111 AI engineer postings |
| --- | --- |
| Agents | 87% |
| Evaluation or evals | 70% |
| Python | 69% |
| Communication | 61% |
| TypeScript or JavaScript | 49% |
| Retrieval, including RAG | 45% |
| Prompts | 32% |
| Cloud platforms | 26% |
| Model Context Protocol | 20% |
| Fine-tuning | 14% |
| PyTorch, TensorFlow, or JAX | 6% |

RAG means retrieval-augmented generation: finding relevant text first, then asking the model to answer from it. [What is MCP?](/articles/what-is-mcp) explains the Model Context Protocol, the common way to connect models to tools.

The low numbers matter as much as the high ones. Deep learning libraries appear in 6% of AI engineer postings, compared with 54% of machine learning engineer postings. The [role comparison](/articles/ai-engineer-vs-ml-engineer) covers that gap.

## Is every "AI engineer" job the same?

No. The same title covers at least three jobs:

- **Product AI engineer.** Builds AI features inside one company's own product.
- **Applied AI engineer.** Often works with customers. At OpenAI and Anthropic, these roles help other companies build on the lab's models.
- **Internal tools AI engineer.** Automates work for teams such as finance, sales, or human resources.

The second kind is close to a [forward deployed engineer](/articles/what-is-a-forward-deployed-engineer). Read the daily tasks in a posting, not only the title.

## What does an AI engineer earn?

In our sample, the median advertised US base range runs from $211,000 to $280,000. That sample leans toward well-funded tech companies, so treat it as the upper part of the market. The [salary guide](/articles/ai-engineer-salary) breaks it down by company and includes the UK.

## How do you become one?

If you already write software, you're close. Learn to call a model reliably, add retrieval, write evals, and ship one small project that people use. The [step-by-step roadmap](/articles/how-to-become-an-ai-engineer) puts these in order.

## How this was researched

We collected public job feeds from 164 companies on December 31, 2026 and found 111 roles with an AI engineer title at 42 of them. A script then searched each posting for each word. A mention isn't always a requirement.

OpenAI accounts for 30 of the 111, so its wording has a strong effect. You can [download the data](/assets/articles/ai-engineer-job-postings-2026-12-31.csv), and the [jobs article](/articles/ai-engineer-jobs#how-we-collected-the-data) explains the method.
