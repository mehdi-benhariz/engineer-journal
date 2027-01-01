Claude Code is a coding agent made by Anthropic. You describe a task in plain language, and it reads your project, edits the files, runs the commands, and checks the result. It works in a terminal, in VS Code and JetBrains editors, in the Claude desktop app, and in a browser. You need a paid Claude plan, from $20 a month. In the terminal and editors, an API account works too.

It first appeared as a [research preview in February 2025](https://www.anthropic.com/news/claude-3-7-sonnet) and became [generally available that May](https://www.anthropic.com/news/claude-4). The name covers the tool. Claude is the model inside it.

![Engraved drawing of a mechanical arm at a central desk with three stations around it, joined in a loop by a gold ribbon](/assets/art/what-is-claude-code.webp "One agent, a few tools, and a loop that runs until the work is done.")

## How does Claude Code work?

It runs a loop with three steps, which the [documentation](https://code.claude.com/docs/en/how-claude-code-works) calls gathering context, taking action, and verifying results.

![Diagram of the Claude Code loop: your request goes to gather context, then take action, then verify results, which either loops back or returns finished work](/assets/articles/claude-code-loop.webp "The loop repeats until the check passes or you step in.")

Say you ask it to fix a failing test. It searches for the test, reads the code around it, and edits a file. Then it runs the test again. If the test still fails, it reads the new error and tries something else. You can stop it or correct it at any point.

A chatbot can only reply with text. Claude Code has tools, so it can act:

| Tool type | What it lets Claude do |
| --- | --- |
| Files | Read, edit, create, and rename |
| Search | Find files and text across the project |
| Commands | Run tests, builds, Git, and scripts |
| Web | Search and read documentation |
| Code intelligence | Jump to definitions and see type errors, with a plugin |

You can add more through [MCP servers](/articles/what-is-mcp), [skills](/articles/claude-code-skills), and [hooks](/articles/claude-code-hooks).

## What can you do with it?

- Ask how an unfamiliar codebase works
- Fix a bug from an error message or a screenshot
- Build a feature across several files
- Write tests, then run them until they pass
- Write a commit message and open a pull request
- Do a repetitive change in hundreds of files

It isn't limited to programs. It can work with any folder of files, such as notes, data, or a website.

## Do you need to know how to code?

Not to start. You type requests in ordinary English, and the desktop app needs no terminal at all. But someone has to decide whether the result is right. If you can't read the code, ask for tests, try the app yourself, and keep anything with customer data or payments in front of a developer.

## Claude vs Claude Code vs Cowork: what's the difference?

| | Best for | Works on |
| --- | --- | --- |
| Claude | Questions, writing, and analysis | The conversation and files you share |
| Cowork | Finished office work: reports, decks, spreadsheets | Folders and apps you choose |
| Claude Code | Software | A code project, its commands, and its Git history |

The line between the first two has moved. Anthropic says [Cowork is now part of Claude](https://claude.com/product/cowork), although some organizations still have it separately. Claude Code remains its own product. Use it when the work lives in a code project.

## Where does Claude Code run?

The same engine runs everywhere, and the [platform list](https://code.claude.com/docs/en/platforms) shows what each version adds:

- **Terminal:** the most complete version, and the only one for scripts
- **VS Code and Cursor:** an extension with a chat panel beside your files
- **JetBrains:** a plugin that runs the terminal version inside the editor
- **Desktop app:** the **Code** tab, with a visual view of changes
- **Browser and phone:** sessions that run in the cloud, or a [remote control](/articles/claude-code-remote-control) for the one on your computer

[The install guide](/articles/how-to-install-claude-code) covers each of them.

## Who owns Claude Code, and is it open source?

Anthropic owns it. It isn't open source, even though parts of it have been seen in public: a packaging mistake in March 2026 [exposed its source code](/articles/claude-code-security). Seeing code isn't the same as having a license to use it.

## Is Claude Code free?

No. The free Claude plan doesn't include it. Pro costs $20 a month and does. You can also pay per use with an API account. [The pricing guide](/articles/claude-code-pricing) compares the plans.

## What are its limits?

- **It can be wrong and sound sure.** Ask for evidence, such as test output, rather than a summary.
- **It starts each session fresh.** A `CLAUDE.md` file in your project carries instructions from one session to the next.
- **It can run commands on your computer.** Learn what the [permission modes](/articles/claude-code-security) allow before you use it on important work.
- **Your plan has a usage limit.** Long sessions [use it faster](/articles/claude-code-usage-limits).

To try it, pick a small project you know well and ask, "What does this project do?" You'll be able to judge the answer.

## How this was researched

The facts come from Anthropic's documentation, product pages, and launch posts, read on January 1, 2027. Features and prices change often, so check the linked page before you decide. This is an independent guide, not an Anthropic page.
