A Claude Code skill is a folder with a `SKILL.md` file that teaches Claude how to do one job your way. Claude sees a short description in every session and opens the full instructions only when a task needs them. You can also start a skill yourself by typing its name, such as `/release-notes`.

Write one when you catch yourself pasting the same instructions again. Use a plugin when you want to share a setup with other people.

![Engraved drawing of a wall of small apothecary drawers, some open with rolled sheets and tools inside, and a gold ribbon unrolling onto a desk](/assets/art/claude-code-skills.webp "Every drawer has a label. You open only the one you need.")

## How do you make a skill?

This one writes release notes. Create the folder:

```bash title="Terminal"
mkdir -p .claude/skills/release-notes
```

Then save this as `.claude/skills/release-notes/SKILL.md`:

```markdown title="SKILL.md"
---
description: Writes release notes from Git history. Use when the user asks for release notes, a changelog entry, or what changed since the last version.
---

## Recent commits, newest first

!`git log --oneline --decorate -n 100`

## Instructions

1. Use only the commits above the newest version tag.
2. Group them into New, Fixed, and Changed.
3. Write one plain sentence each, for users rather than developers.
4. Leave out internal changes, such as tests and refactoring.
5. If a commit is unclear, ask. Don't guess.
```

The line that starts with an exclamation mark is a command. Claude Code runs it first and puts the output in its place, so Claude starts with the real history. If your permission rules don't allow the command, the skill stops with an error.

Now try it both ways. Type `/release-notes`, or ask, "What changed since the last version?"

## What makes a good skill?

- **A clear description.** Claude uses it to decide when to open the skill. Say what it does and which requests should trigger it.
- **One job.** Two jobs are two skills.
- **Only what Claude can't know.** It can write release notes already. It doesn't know that yours leave out refactoring.
- **Extra files for long material.** Put examples or scripts in the same folder, and mention them in `SKILL.md`.

If a skill does something you can't undo, such as publishing, add `disable-model-invocation: true` under the description. Then it runs only when you type its name.

## Where do you put a skill?

| Location | Who gets it |
| --- | --- |
| `~/.claude/skills/` | You, in all your projects on this computer |
| `.claude/skills/` in a project | Everyone who works on that project |
| A plugin | Everyone who installs the plugin |
| Your claude.ai account | You, including cloud sessions |

Older commands in `.claude/commands/` still work. Custom commands and skills are now the same feature.

## Skills vs plugins vs hooks vs agents: which do you need?

![Table of four ways to extend Claude Code: a skill gives instructions when a task matches, a hook runs a script at a fixed moment, an agent does a side job in its own context, and a plugin packs any of them together](/assets/articles/claude-code-extensions.webp "Four ways to extend Claude Code, and the question each one answers.")

| You want | Use |
| --- | --- |
| Claude to know a fact in every session | `CLAUDE.md` |
| Claude to follow a procedure when it's relevant | A skill |
| Something to happen every time, without Claude deciding | A [hook](/articles/claude-code-hooks) |
| A side job done without filling your conversation | An [agent](/articles/claude-code-agents) |
| Claude to reach another system | An [MCP server](/articles/what-is-mcp) |
| To share any of these as one package | A plugin |

[MCP vs CLI vs Skills](/articles/mcp-vs-cli-vs-skills) compares the ways to reach outside tools in more depth.

## What is a Claude Code plugin?

A plugin is a package. It can hold skills, hooks, agents, and MCP servers, and it installs with one command. You don't need one for your own use. It's for sharing a setup, or for using someone else's.

Type `/plugin` and open the **Discover** tab. Anthropic's own marketplace is already there. You can add others.

> [!WARNING] Plugins run code on your computer
> A plugin can run code on your computer with your permissions. Its hooks and servers run outside Claude's sandbox. Before you install one, read the **Will install** list, then look at its hooks and scripts. The [official checklist](https://code.claude.com/docs/en/plugins/security) shows where they are.

A skill is safer than a plugin, but not harmless. It can contain commands like the one above, and Claude follows its instructions. Read a downloaded `SKILL.md` before you use it.

## Do skills use up your limit?

A little. Most descriptions are sent in every session, and the full text only when the skill runs. Type `/skills`, then press `t` to sort them by size, and turn off the ones you don't use. Skills from a plugin are turned off in `/plugin`.

## Do skills work in other tools?

Often. Skills follow an [open standard](https://agentskills.io) that several coding tools read, including Codex. Claude Code adds its own extras, such as the command line in our example, and those might not work elsewhere.

## Why doesn't Claude use my skill?

1. **It isn't loaded.** Type `/skills` and look for it. The file must be named `SKILL.md`, inside its own folder.
2. **The description is vague.** Add the words you'd really type.
3. **It's blocked.** Check for `disable-model-invocation: true`.
4. **It's in the wrong place.** Cloud sessions don't read the skills on your computer.

## How this was researched

The facts come from Anthropic's skills and plugins documentation, read on January 1, 2027. The release notes skill is our own example. We ran its Git command, but not the whole skill inside Claude Code.
