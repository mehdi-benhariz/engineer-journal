Claude Code, Codex, and Cursor all do the same basic job: you describe a change, and an agent makes it. Choose Claude Code if you want Claude models and like working in the terminal. Choose Codex if you already pay for ChatGPT. Choose Cursor if you want the agent built into a code editor. If price or open source matters most, look at OpenCode.

They copy each other's features quickly, so the model, the price, and where you like to work matter more than a checklist.

![Engraved drawing of three workbenches on separate platforms, each building the same small bridge with different tools, above one gold ribbon](/assets/art/claude-code-vs-codex-vs-cursor.webp "Three benches, one bridge.")

## The short comparison

| | Claude Code | Codex | Cursor |
| --- | --- | --- | --- |
| Made by | Anthropic | OpenAI | SpaceX, since August 2026 |
| Main form | Terminal, plus editors, desktop, and web | Desktop app, terminal, editors, and web | Code editor, plus terminal, cloud, and mobile |
| Models | Claude | GPT | Its own, plus Claude, GPT, and Gemini at extra cost |
| Free level | No | Yes, small | Yes, limited |
| First paid plan | $20 a month | $8 a month | $8 a month |

Prices are for the US, before tax, and were read on January 1, 2027.

## What does each one cost?

![Chart of monthly plan prices for Claude Code, Codex, Cursor, and GitHub Copilot, from free to 500 dollars](/assets/articles/claude-code-rival-prices.webp "Monthly plans for one person. The same price doesn't buy the same amount of work.")

Be careful with price comparisons. Each company measures usage in its own way, so $20 here and $20 there aren't the same amount of work. The only honest test is your own project.

## Claude Code vs Codex: which should you choose?

They're very close. Both run in the terminal, in editors, on the desktop, and in the cloud. Both support skills, hooks, MCP servers, subagents, and a sandbox. Codex's [sandbox](https://learn.chatgpt.com/docs/sandboxing) is on by default and works on Windows. Claude Code's is off until you turn it on, and on Windows it needs WSL 2.

- **Models.** Claude Code is made for Claude. Codex is made for GPT.
- **Price.** Codex has a [free level and an $8 plan](https://learn.chatgpt.com/docs/pricing), both limited to the GPT-6 Luna model in the desktop app, which may not have reached everyone yet. The terminal tool needs Plus at $20, the same price as Claude Pro, or an API key.
- **Source code.** The [Codex command line tool](https://github.com/openai/codex) is open source under the Apache 2.0 license. Claude Code isn't open source.
- **Instructions.** Codex reads `AGENTS.md`. Claude Code reads `CLAUDE.md`, and can read `AGENTS.md` if there's no `CLAUDE.md`.

If you already pay for one of the two subscriptions, start there.

## Claude Code vs Cursor: which should you choose?

Cursor is best known as an editor. You type code in it, and it completes your lines and runs an agent beside you. It also runs in the terminal and the cloud, with its own skills, hooks, and subagents. Claude Code is an agent first, and it goes into the editor you already have.

Cursor has changed a lot. SpaceX [completed its purchase](https://www.advisorperspectives.com/articles/2026/08/14/spacex-completes-60-billion-cursor-acquisition) on August 14, 2026. New plans are now part of a subscription shared with Grok, and the documentation calls the product Grok Build. Older Cursor plans still work.

One detail matters if you want Claude: [third-party models aren't included](https://docs.grok.com/build/agents-window/models-and-pricing) in the new plans. From the $30 plan up, you can use them, but you pay their API price from prepaid credit. The $8 plan doesn't offer them.

You don't have to choose. The Claude Code extension also works inside Cursor.

## What are the alternatives?

- **OpenCode** is open source under the MIT license. It works with many model providers, and the tool itself is free. Its makers also sell [a $10 plan](https://opencode.ai/go) for open models. Choose it if you want to switch models or avoid being tied to one company.
- **GitHub Copilot** starts free, with paid plans at [$10, $39, and $100](https://github.com/features/copilot/plans). It fits best if your team lives in GitHub. Paid plans can hand tasks to Claude and Codex, but GitHub's page is unclear on whether the $10 plan includes this.
- **Claude Code with another model.** [Ollama can run it](/articles/claude-code-pricing) with open models. Anthropic doesn't support that.

## How should you decide?

| Your situation | Start with |
| --- | --- |
| You pay for Claude already | Claude Code |
| You pay for ChatGPT already | Codex |
| You want to keep typing code, with help | Cursor or Copilot |
| You want open source and a choice of models | OpenCode |
| You want to spend nothing today | Codex, Cursor, or Copilot on their free levels |
| Your company has rules about data | Whatever they've approved |

Then run a small trial. Pick three real tasks from your project: a bug, a small feature, and a question about old code. Give each tool the same words. Compare how much you had to fix, how long it took, and how much of your limit it used. An hour of that tells you more than any review, including this one.

Nothing locks you in. Your code stays yours, and the instructions move over with small changes. Claude Code even has an `/import` command that brings settings from Codex, Gemini CLI, or Cursor.

## How this was researched

Prices and features come from each company's own pages, read on January 1, 2027. The Cursor purchase comes from news reports. We didn't run a speed or quality test, so this page doesn't name a winner. AI tools, including Claude, helped prepare this article, so weigh that as you read a comparison that includes Claude Code.
