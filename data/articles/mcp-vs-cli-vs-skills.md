Use a command-line tool (CLI) when your agent has a terminal and a good command already exists. Use MCP when there's no command, when users need their own sign-in, or when the AI app has no terminal. Use a skill to teach the agent how to do a job, with either one.

A CLI and MCP give an agent abilities. A skill gives it know-how.

![Engraved drawing of three workbenches in a row: one with a rack of hand tools, one with a machine, and one with an open manual, joined by a gold ribbon](/assets/art/mcp-vs-cli-vs-skills.webp "Hand tools, a machine, and the manual that explains the job.")

## What's the difference?

| | CLI | MCP server | Skill |
| --- | --- | --- | --- |
| What it is | A program run by typing a command | A program that offers tools to AI apps | A folder with written instructions |
| Gives the agent | An action | An action or data | A way of working |
| Needs | A terminal | An app that supports MCP | An app that supports skills |
| Sign-in | Whatever the command uses | OAuth or keys, per server | None of its own |
| Loaded at the start | Nothing | Tool names or full definitions | A short description |
| Example | `gh pr list` | A GitHub server | "How we write release notes" |

## Is MCP dead?

No, but the criticism has a point. In February 2026, Eric Holmes argued in ["MCP is dead. Long live the CLI"](https://ejholmes.github.io/2026/02/28/mcp-is-dead-long-live-the-cli.html) that commands combine well, use sign-ins you already have, and are easier to debug. A person can run the exact command the agent ran.

The same post says MCP can be the right choice when a tool has no command-line version. That covers a lot of ground: web apps, phone apps, and every user who never opens a terminal.

The numbers don't suggest a dying protocol either. MCP's software kits had [more than 4.5 billion downloads](https://blog.modelcontextprotocol.io/posts/mcp-turns-two/) in the year to November 2026.

## How many tokens do MCP tools use?

The common complaint is that MCP fills the model's context window with tool descriptions. We measured it on December 30, 2026, by asking five public servers for their tool lists and counting tokens in each name, description, and input schema (the list of inputs a tool accepts).

![Bar chart of tool definition tokens: Chrome DevTools 7,897, Playwright 4,056, Filesystem 3,523, Git 1,852, and Memory 1,817](/assets/articles/mcp-tool-definition-tokens.webp "Tokens used by tool definitions alone, before any work starts.")

| Server | Version | Tools | Tokens |
| --- | --- | --- | --- |
| Chrome DevTools | 1.17.0 | 38 | 7,897 |
| Playwright | 0.0.88 | 25 | 4,056 |
| Filesystem | 2.6.0 | 18 | 3,523 |
| Git | 2026.12.25 | 15 | 1,852 |
| Memory | 2.2.4 | 9 | 1,817 |
| **All five** | | **105** | **19,145** |

Together they use about 19,000 tokens before you ask anything. That's a real cost if the app loads every definition at the start.

Some apps no longer do. By default, Claude Code [loads only tool names and server instructions](https://code.claude.com/docs/en/mcp) at the start, then fetches a definition when it needs one. The names of all 105 tools come to 275 tokens, without the server instructions.

[Download the measurements (CSV)](/assets/articles/mcp-tool-definition-tokens-2026-12-30.csv).

## Is a CLI cheaper than MCP in practice?

Less than you'd expect. In July 2026, [Checkly ran the same browser task](https://www.checklyhq.com/blog/mcp-vs-cli-token-efficiency/) three times each way. The MCP sessions ended at 48,000 to 50,000 tokens, and the CLI sessions at 45,000 to 48,000. That's one task from one company, so test your own.

The tie isn't a surprise here. Checkly notes that both tools now share the same engine, and Claude Code loaded the MCP tools on demand. A different pair could give a different result.

Two approaches cut the cost of either one:

- **Filter results before the model sees them.** A command can pipe through `grep`. An MCP tool can accept a limit.
- **Let the model write code that calls the tools.** It then loads only the definitions it needs. Anthropic describes an [example that falls from 150,000 tokens to 2,000](https://www.anthropic.com/research/code-execution-with-mcp) this way. That code needs a secure sandbox to run in.

## When should you choose each one?

**Choose a CLI if:**

- The agent runs in a terminal you control.
- A mature command exists, such as `git`, `gh`, or `kubectl`.
- You want to pipe, filter, and repeat the exact steps yourself.

**Choose MCP if:**

- The app has no shell, such as a chat app in a browser.
- Each user must sign in as themselves.
- You need to offer some actions without giving access to a whole terminal.

**Choose a skill if:**

- The agent has the tools but does the job in the wrong order or style.
- You keep pasting the same instructions.
- The knowledge belongs to your team, such as a review checklist.

## Can you use them together?

Yes, and that's often the best setup. A release skill could say: run the tests, use `gh` to open the pull request, then post to the team channel through an MCP server. The [skill's description](https://code.claude.com/docs/en/skills) stays in context, and the full text loads only when it's used.

Access is the bigger difference. A shell can do anything your account can do. An MCP server offers a fixed list, although a local one still runs with your account's access. [The MCP security guide](/articles/mcp-security) explains how to limit both.

## How this was measured

We counted tokens with OpenAI's `o200k_base` tokenizer. Other models count differently, so treat the figures as approximate. We left out optional fields, such as output schemas and annotations. Each app adds its own formatting too.
