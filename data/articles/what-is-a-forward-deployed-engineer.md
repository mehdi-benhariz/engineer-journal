A forward deployed engineer (FDE) is a software engineer who works inside a customer's environment to get a product running on that customer's real problem. The job covers discovery, system design, production code, and rollout. Success means the customer uses the result, not that the code shipped.

The title comes from Palantir. AI companies have since adopted it, because buying a model is easy and putting one into production isn't.

![Engraved drawing of a small workshop joined by a stone bridge to a factory, with a gold ribbon running to a workbench inside](/assets/art/what-is-a-forward-deployed-engineer.webp "The workbench moves to where the problem is.")

## What does a forward deployed engineer do?

An FDE takes one customer from a vague problem to software in daily use. OpenAI's [FDE posting](https://jobs.ashbyhq.com/openai/967f94aa-1706-4dba-ac89-bfbc2c38b688) lists the stages: "discovery, technical scoping, system design, build, and production rollout."

In practice, the work falls into five parts:

1. **Find the real problem.** Sit with the people who do the work and learn where time or money goes.
2. **Scope it.** Agree on what to build first, what to leave out, and how to measure success.
3. **Build it.** Write production code against the customer's data, identity system, and network rules.
4. **Get it adopted.** Fix what breaks, train users, and stay until the workflow changes.
5. **Bring it home.** Turn repeated patterns into tools, and tell the product team what the field needs.

![Diagram of a forward deployed engineer's five stages: find the real problem, scope it, build it, get it adopted, and bring it home](/assets/articles/fde-five-stages.webp "The five stages. The last one sends what the field learned back to the product team.")

The fifth part separates the role from contract work. Anthropic asks its FDEs to ["identify and codify repeatable deployment patterns"](https://job-boards.greenhouse.io/anthropic/jobs/5302966008) and pass them to product and engineering.

## What does an FDE deliver?

The output is working software, plus the material that keeps it working. Anthropic's posting names Model Context Protocol (MCP) servers, sub-agents and agent skills used in production workflows. Palantir's names [custom applications, LLM workflows and production solutions](https://jobs.lever.co/palantir/2e6b0ac8-83e9-4be5-a3aa-cf319f751728) built for one customer.

Take a made-up example: an insurer wants AI to help with claims. The FDE might deliver:

- A connector that reads claims from the internal system with the right permissions
- A workflow that drafts a decision and shows its evidence
- A test set of past claims, with an agreed pass mark
- Logging, alerts, and a manual fallback
- A runbook for the insurer's own engineers

A demo needs only the second item. Production needs all five.

## Where did the role come from?

Palantir says it ["pioneered this unique position"](https://jobs.lever.co/palantir/1bb19522-3936-4adc-9ced-c3df8b5900b9). According to [The Pragmatic Engineer](https://newsletter.pragmaticengineer.com/p/forward-deployed-engineers), Palantir created the role in the early 2010s and called it "Delta." Until 2016, the company had more Deltas than software engineers.

Palantir's own contrast, [quoted in the same article](https://newsletter.pragmaticengineer.com/p/forward-deployed-engineers), is still the shortest definition. A product engineer, or "Dev," works on "one capability, many customers." A Delta works on "one customer, many capabilities."

The words "forward deployed" come from [US military jargon](https://en.wikipedia.org/wiki/Forward_deployed_engineer) for forces placed close to where they're needed.

## Why is everyone hiring them now?

Demand grew quickly in 2026. [Revelio Labs](https://www.reveliolabs.com/news/tech/forward-deployed-engineer-jobs-salary) counted fewer than 150 new FDE openings in January 2025 and more than 7,500 worldwide in October 2026.

The likely reason is the gap between a model and a business process. A model doesn't know a company's data, permissions, exceptions, or approval rules. Someone has to connect them, test the result, and own the failures.

That growth might not continue. One [hiring index](https://kernavique.com/briefing/forward-deployed-engineer-hiring-index-q4-2026) that follows the same 62 job feeds found 312 postings on October 11, 2026, and 308 on November 20. Six weeks is too short to call a trend, but it's worth watching.

## Is a forward deployed engineer a consultant?

Not quite, although the two overlap. A consultant usually leaves behind advice or a finished project. An FDE works for the company that makes the product, stays through production and feeds lessons back into that product.

The line can blur. If every engagement starts from zero and nothing returns to the product, the job is consulting with a different title. Before you accept an offer, ask what the FDE team has added to the core product in the past six months.

For a role-by-role breakdown, see [forward deployed engineer vs software engineer](/articles/forward-deployed-engineer-vs-software-engineer).

## What are the downsides?

- **Travel.** In our sample of 155 FDE engineering postings, 102 state a travel percentage. OpenAI usually asks for up to 50%.
- **Uneven work.** Some weeks are design and code. Others are access requests, meetings, and data cleanup.
- **Pressure.** You're the person in the room when something fails.
- **Less depth.** You work on many systems and might not own one for years.

The role suits engineers who like unclear problems and direct contact with users. It frustrates engineers who want long, quiet stretches on one codebase.

## How this was researched

The sample covers public job boards at 10 companies, read on December 30, 2026. It has 215 postings with a forward deployed title, of which 155 are engineering roles. It's a convenience sample, not a census. You can [read the full method and data](/articles/forward-deployed-engineer-jobs#how-we-collected-the-data).
