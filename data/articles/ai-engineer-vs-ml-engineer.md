An AI engineer builds products with models that already exist. A machine learning (ML) engineer trains models and runs the systems behind them. AI engineers mostly change prompts, data, tools, and code around a model. ML engineers change the model itself.

The job postings show the split. We compared 111 AI engineer postings with 179 ML engineer postings, all live on December 31, 2026. PyTorch, TensorFlow, or JAX appear in 54% of the ML postings and 6% of the AI ones.

![Engraved drawing of two open workshops joined by a bridge: a foundry with a furnace on the left and a carriage assembly shop on the right](/assets/art/ai-engineer-vs-ml-engineer.webp "One shop casts the parts. The other builds the vehicle.")

## How do the skills compare?

![Chart comparing how often AI engineer and ML engineer postings mention seven skills](/assets/articles/ai-engineer-vs-ml-skills.webp "Agents and TypeScript lean toward AI engineers. Deep learning libraries lean toward ML engineers.")

Python is common to both. The clearest signals are the ones that appear on one side only:

- **TypeScript or JavaScript:** 49% of AI engineer postings, 2% of ML engineer postings.
- **Agents:** 87% compared with 36%.
- **Deep learning libraries:** 6% compared with 54%.
- **PhD:** 5% compared with 32%.

## What does each role do in a normal week?

| | AI engineer | ML engineer |
| --- | --- | --- |
| Starting point | A model someone else trained | Data, and often a model to train |
| Main output | A feature or an agent people use | A model, or the system that trains and serves it |
| Typical fix | Better context, tools, or tests | Better data, features, or training |
| Measures | Task success, cost, response time | Model accuracy, drift, training cost |
| Common tools | Model APIs, retrieval, evals | PyTorch, data pipelines, GPUs |

The line isn't strict. Some companies use "AI/ML engineer" for both jobs in one, and small teams rarely have two people to split the work.

## AI engineer vs software engineer

An AI engineer is a software engineer with one difficult extra part: a component that can give a different answer to the same question. Ordinary tests check for one right output. AI work needs evals, which score many outputs against examples.

In our sample, 70% of AI engineer postings mention evaluation, compared with 12% of 2,222 software engineer postings. If you're moving from software, that's the main new skill.

## AI engineer vs data scientist

A data scientist answers questions with data: what happened, why, and what will probably happen next. SQL appears in 74% of the 187 data scientist postings we collected, and in 19% of the AI engineer ones.

Data scientists are also asked for formal study more often. A degree appears in 61% of their postings and in 27% of AI engineer postings. The [degree guide](/articles/ai-engineer-degree) looks at that in detail.

## AI engineer vs data engineer

A data engineer moves and cleans data so other people can use it. Cloud platforms appear in 57% of their postings and SQL in 65%. AI engineers depend on that work, because retrieval is only as good as the documents behind it.

## What is an agentic AI engineer?

It's mostly the same job with a narrower title. An agent is a model that chooses its own next step and calls tools until the task is done. Since 87% of AI engineer postings already mention agents, building them is a normal part of the role.

## Which one pays more?

ML engineers advertise slightly more in our sample. The figures are median advertised US base ranges:

| Role | US postings with pay | Median low | Median high |
| --- | --- | --- | --- |
| ML engineer | 94 | $220,370 | $310,000 |
| Software engineer | 1,272 | $200,000 | $289,200 |
| AI engineer | 51 | $211,000 | $280,000 |
| Data scientist | 97 | $185,000 | $250,900 |
| Data engineer | 29 | $184,000 | $250,000 |

Seniority explains part of the gap. About two thirds of the ML postings have senior, staff, or a similar word in the title, compared with about a third of the AI ones. The [salary guide](/articles/ai-engineer-salary) has ranges by company.

## Which should you choose?

Choose **AI engineering** if you like building products, already write backend or web code, and want results in weeks.

Choose **ML engineering** if you like statistics and experiments, and you want to work on the model itself. Expect more math and, more often, a graduate degree.

You can change later. The shared base is Python, data handling, and careful measurement, so learn those first. Then follow the [AI engineer roadmap](/articles/how-to-become-an-ai-engineer).

## How this was researched

All figures come from public job feeds of 164 companies, read on December 31, 2026. A script grouped postings by title and searched the text for each term. A mention isn't always a requirement, and these companies are mostly in tech.

The [data file](/assets/articles/ai-engineer-job-postings-2026-12-31.csv) lists the AI, ML, data scientist, and data engineer postings. The software engineer figures use the same method, but those 2,222 rows aren't in the file. The [jobs article](/articles/ai-engineer-jobs#how-we-collected-the-data) explains the limits.
