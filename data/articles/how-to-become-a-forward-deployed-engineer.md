To become a forward deployed engineer (FDE), get good at three things: shipping production code, working with unclear requirements and explaining technical choices to people who aren't engineers. Then show proof of all three in one project. OpenAI, Anthropic, and Databricks usually ask for four or more years of experience. Palantir and Databricks also advertise new graduate roles.

![Engraved drawing of a half-built wooden bridge between two cliffs, with a gold ribbon stretching to a doorway on the far side](/assets/art/how-to-become-a-forward-deployed-engineer.webp "Start building from the side you already stand on.")

## What skills do you need?

We read [155 FDE engineering postings](/articles/forward-deployed-engineer-jobs) from public job boards. Python appears in 83% of them, JavaScript or TypeScript in 71%, and communication in 76%.

Those mentions point to four skill groups:

| Skill | What you should be able to do |
| --- | --- |
| Full-stack engineering | Build an API, a data pipeline and a usable screen, then deploy them |
| Integration | Connect to someone else's database, identity system, and private network |
| Applied AI | Build with a language model, and measure how often it's right |
| Customer work | Run a discovery call, write a scope, and say no with a reason |

You don't need to master every framework. You do need to go from an empty folder to a deployed system without waiting for another team.

## Can you become an FDE without coding experience?

Not in an engineering role. The postings expect production code, and interviews test it.

If you're strong with customers but don't code, look at deployment strategist, technical program manager, or customer success roles. Palantir and Databricks both advertise deployment strategist roles next to their engineers. You can learn to code from there and move later.

## Which background gives you a head start?

Each background covers part of the job and leaves a gap:

- **Software engineer:** you can build. Practice discovery, scoping, and presenting.
- **Solutions architect or sales engineer:** you know customers. Rebuild your production coding habits.
- **Data engineer:** you know messy data. Add application and interface work.
- **Consultant:** you can structure a problem. Prove that you can ship and maintain software.
- **Founder or early startup engineer:** you've done most of this. Anthropic's posting says [former technical founders are "encouraged to apply."](https://job-boards.greenhouse.io/anthropic/jobs/5302966008)

## A 12-week plan

This plan assumes you already write code at work. If you're new to programming, spend several months on Python, SQL, and web basics first.

![Timeline of a 12-week plan to become a forward deployed engineer in four blocks: engineering gap, applied AI, a real user, then shipping and writing it up](/assets/articles/fde-12-week-plan.webp "Four blocks of three weeks. Each one ends with something you can show.")

**Weeks 1 to 3: close the engineering gap.** Build and deploy a small service with authentication, a database, logs, and tests. Use a cloud platform you haven't tried.

**Weeks 4 to 6: add applied AI.** Connect a model to private documents or an internal tool. Write 50 test cases with expected answers, and track the pass rate as you make changes.

**Weeks 7 to 9: find a real user.** Help a local business, charity, or another team at work. Watch them do the task before you propose anything. Write a one-page scope and agree on one number to improve.

**Weeks 10 to 12: ship and write it up.** Put it in daily use, fix what breaks, and record what changed. Then start applying.

## What project should you build?

Build one end-to-end project for a real person. It proves more than five demos. A strong write-up answers these questions:

1. Who had the problem, and how did they handle it before?
2. What did you choose not to build?
3. What did the data look like when you first opened it?
4. How do you know it works? Show the test set and the pass rate.
5. What broke after launch, and what did you change?

The fifth answer carries the most weight, because only people who shipped something can give it.

> [!WARNING] Protect the customer
> Remove names, data and screenshots that aren't yours to share. An FDE handles confidential systems every day, so a careless portfolio counts against you.

## How should you write your resume?

Lead each bullet with the outcome, then the system, then your part. Compare these two made-up examples:

- **Weak:** "Built a document processing pipeline using Python and LLMs."
- **Better:** "Cut invoice review from two days to three hours for a 12-person finance team. Scoped, built, and ran the Python pipeline, and trained the team."

Name the user in at least two bullets. If you've never worked with customers, internal teams count. Use only numbers you can explain, because interviewers ask how you measured them.

## How do you get an entry-level role?

Entry-level routes exist, but they're narrow. In our sample, 10 of the 11 new graduate postings and all 12 internships were at Palantir. Its New York commercial [new graduate posting](https://jobs.lever.co/palantir/2e6b0ac8-83e9-4be5-a3aa-cf319f751728) asks for an engineering degree, one programming language, and willingness to travel.

There are other ways in:

- Join a small startup where engineers already talk to customers.
- Start in software, data or support engineering at a company with an FDE team, then move across.
- Ask to join customer calls and site visits in your current job.

## What should you do next?

Pick one real user this week and watch them work for an hour. That gives you a project, a story for interviews and an early test of whether you like the job.

When you're ready, prepare for the [forward deployed engineer interview](/articles/forward-deployed-engineer-interview). If you're thinking about paying for training, read [whether FDE courses and certifications are worth it](/articles/forward-deployed-engineer-courses-certifications) first.
