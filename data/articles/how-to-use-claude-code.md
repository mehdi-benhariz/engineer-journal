To use Claude Code, open a terminal in your project, type `claude`, and say what you want in plain English. Start by asking a question about the project. Then ask for one small change, look at what it did, and save it with Git. That's the whole routine. Everything else makes it faster.

This tutorial assumes you've [installed it](/articles/how-to-install-claude-code). In the desktop app or VS Code, you type the same requests in a chat box.

![Engraved drawing of a long drafting table where a blank plan becomes a wooden model and then a finished building, linked by a gold ribbon](/assets/art/how-to-use-claude-code.webp "Ask, plan, build, check.")

## Before you start

Choose a small project that you know and that already uses Git. Git is your undo button for anything you've committed. It can't bring back ignored files or a database.

If the project doesn't use Git yet, add files with passwords to `.gitignore`. Then run `git init` and make a first commit.

```bash title="Terminal"
cd path/to/your/project
claude
```

## Your first session, step by step

![Five steps of a first session: ask about the project, ask for a small change, check it, commit it, and clear the conversation](/assets/articles/claude-code-first-session.webp "The same five steps work for a small fix or a large feature.")

### 1. Ask a question

```text title="Claude Code"
what does this project do, and where does it start?
```

Claude finds and reads the files it needs. You don't have to add them. Because you know the project, you can judge how good the answer is.

### 2. Ask for one small change

```text title="Claude Code"
add a check to the sign-up form so an empty email shows an error
```

Name the place, the problem, and the result you want. "Fix the form" makes Claude guess.

### 3. Make it prove the change works

```text title="Claude Code"
run the tests and show me the output
```

Then look at the changes yourself with `/diff`, and try the form.

### 4. Save it

```text title="Claude Code"
commit this with a clear message
```

### 5. Start clean

Type `/clear` before you begin something unrelated. Old messages cost [usage](/articles/claude-code-usage-limits) and can distract it.

## Will it change files without asking?

Often, yes. New terminal and VS Code sessions start in auto mode on current versions. A second model checks each risky action instead of asking you. To approve edits yourself, choose manual mode, which is a good choice for your first day. In the terminal, press `Shift+Tab` until the bar says **manual mode on**. In VS Code and the desktop app, use the mode selector by the prompt box.

| Mode | What happens |
| --- | --- |
| Manual | Asks before most edits and commands |
| Accept edits | Edits, moves, and deletes files in your project without asking. Asks before most other commands |
| Plan | Explores and writes a plan first |
| Auto | Works without routine questions, with a safety check |

[The security guide](/articles/claude-code-security) explains the risks of each.

## What are the most useful commands?

Type `/` to see the full list. These cover most days:

| Command | What it does |
| --- | --- |
| `/init` | Writes a first `CLAUDE.md` for your project |
| `/plan` | Asks for a plan before any work |
| `/diff` | Shows what changed |
| `/clear` | Starts a new conversation |
| `/compact` | Shortens a long conversation |
| `/rewind` | Goes back to an earlier point |
| `/usage` | Shows how much of your plan is left |
| `/model` | Changes the model |
| `/resume` | Reopens an old conversation |

Three shortcuts help too. `Esc` stops Claude, `@` adds a file to your message, and the up arrow brings back your last one.

## How do you teach it about your project?

Run `/init` once. It writes a file called `CLAUDE.md`, which Claude reads at the start of every session. Then cut it down to things Claude can't work out from the code:

```markdown title="CLAUDE.md"
# Commands
- Run one test file: npm test -- path/to/file.test.ts
- Check types: npx tsc --noEmit

# Good to know
- src/legacy is still live, but don't copy its patterns
- Tests need DATABASE_URL, see .env.example
```

The [official advice](https://code.claude.com/docs/en/memory) is to stay under 200 lines.

## What if it goes wrong?

- **It's heading the wrong way.** Press `Esc` and say what to do instead.
- **The change is bad.** Use `/rewind`, or go back with Git. `/rewind` restores files that Claude edited with its own tools, not files changed by a command.
- **You've corrected it twice.** Stop. Use `/clear` and write one better request with what you learned.
- **It says it's finished, but it isn't.** Ask for the command it ran and the output.

## What should you learn next?

Take them in this order:

1. [Better habits](/articles/claude-code-best-practices), which help on every task
2. [Skills](/articles/claude-code-skills), for instructions you keep repeating
3. [Hooks](/articles/claude-code-hooks), for steps that must always happen
4. [Agents](/articles/claude-code-agents), for work that can run side by side

Anthropic also has free courses, including [Claude Code 101](https://academy.claude.com/courses/claude-code-101), and `/powerup` opens short lessons inside the tool.

## How this was researched

The steps follow Anthropic's quickstart, commands, memory, and permission pages, read on January 1, 2027. The example requests are ours. Menus and defaults change with new versions, so type `/help` if something looks different.
