Claude Code can hand work to other copies of Claude, called agents. The common kind is a subagent: it does one side job in its own conversation and returns a short result. For bigger jobs there are background sessions, agent teams, and workflows. Start with subagents, and add more only if you need it.

Agents save time and keep your conversation clean. They don't make Claude smarter, and they use more of your limit.

![Engraved drawing of a round signal room with a switchboard and four separate workshops around it, each reached by a walkway and a gold ribbon](/assets/art/claude-code-agents.webp "One room sends out the work. The results come back to it.")

## Which kind of agent do you need?

![Chart of four ways to run agents, from a subagent inside one conversation, to background sessions, to an agent team, to a workflow run by a script](/assets/articles/claude-code-parallel.webp "Every extra agent uses more of your limit.")

| Option | Use it when | Who's in charge |
| --- | --- | --- |
| Subagents | A search or test run would flood your conversation | Claude |
| Background sessions | You have several separate tasks | You |
| Agent teams | The workers need to talk to each other | A lead agent |
| Workflows | The job needs dozens of agents | A script |

The [documentation](https://code.claude.com/docs/en/agents) also lists projects, which coordinate cloud sessions over days or weeks.

## How do you use a subagent?

Ask for one:

```text title="Claude Code"
use a subagent to find every place that reads the user's email address.
return only the file names and line numbers
```

The agent might read forty files. You get back a short list. Claude also starts subagents by itself when it sees a reason to.

Good jobs for a subagent:

- Searching a large codebase
- Running a long test suite and reporting only failures
- Reviewing a change with fresh eyes
- Two or three independent jobs at once

A poor one is a small edit that depends on your conversation. Most agents start without that history and have to work it out again. To give one your whole conversation, type `/subtask` and the task.

## How do you create your own agent?

Save a file in `.claude/agents/`. This reviewer can read but not edit, because of its `tools` line:

```markdown title=".claude/agents/reviewer.md"
---
name: reviewer
description: Checks changed files against the spec. Use after a feature is built, before the pull request.
tools: Read, Grep, Glob
model: sonnet
---

You're reviewing code you didn't write. Compare the changed files
with the spec you're given. Report missing requirements, missing tests,
and bugs, with the file and line. Skip style. If nothing is wrong, say so.
```

It can't run Git, so tell it which files changed. For example, "Have the reviewer check `src/auth.ts` and `src/login.ts` against SPEC.md." Put the file in `~/.claude/agents/` instead to use it in all your projects.

The `tools` line is a real restriction. Claude Code enforces it. The same sentence in a prompt would only be a request.

## How do you run several sessions at once?

Two sessions in the same folder can overwrite each other's work. A Git worktree avoids that: it's a second copy of the project on its own branch. Open two terminals and run one line in each:

```bash title="Terminal"
claude --worktree new-search
claude --worktree fix-login
```

Each copy [starts from your main branch](https://code.claude.com/docs/en/worktrees) on the remote, so push first. To start from your current commit instead, set `worktree.baseRef` to `"head"`. It's a fresh checkout, so install the dependencies again. Files that Git ignores, such as `.env`, don't come along unless you list them in a `.worktreeinclude` file.

To see background sessions in one place, run `claude agents`. That view is still a research preview.

## What are agent teams?

A team is a group of sessions with a lead. The members send each other messages and can share a task list. That helps when they should challenge each other, for example by testing three explanations for the same bug.

Teams are [experimental and turned off](https://code.claude.com/docs/en/agent-teams) by default. To try them:

```json title="~/.claude/settings.json"
{
  "env": {
    "CLAUDE_CODE_EXPERIMENTAL_AGENT_TEAMS": "1"
  }
}
```

Give each member different files. Teams don't get separate copies of the project, so two members can collide.

## What are workflows and ultracode?

In a workflow, Claude writes a script, and the script runs the agents. It suits jobs such as checking every endpoint for a missing permission test, where the same step repeats many times and the results need a second look.

Put the word `ultracode` in your request, or ask for a workflow in your own words. To see one first, try the built-in `/deep-research` with a question. On Pro, switch workflows on in `/config`.

## What do agents cost?

Every agent sends its own requests, and they count toward [your usage limit](/articles/claude-code-usage-limits). Anthropic says a team uses [about seven times](https://code.claude.com/docs/en/costs) the tokens of a normal session when its members work in plan mode.

To keep it reasonable:

- Ask for short answers back
- Use `model: haiku` for simple collecting jobs, and `sonnet` for most others
- Start with one agent, then add more if it helped

## When should you not use agents?

- The task is small
- The steps depend on each other
- Several agents would edit the same file
- You can't check the results. Five agents make five times as much to review

That last one is the real limit. Running more agents is easy. Reading what they did isn't.

## How this was researched

The facts come from Anthropic's pages on agents, subagents, agent teams, worktrees, workflows, and costs, read on January 1, 2027. The reviewer is our own version of an example in the documentation. Agent teams are experimental, so expect changes.
