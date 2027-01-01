Claude Code is reasonably safe if you treat it like a capable stranger at your keyboard. It can run commands with your access, so a mistake or a hidden instruction in a file can do real damage. Three things lower the risk: keep permission checks on, keep secrets out of reach, and update often.

Here's what it can do, what leaked, and what Anthropic does with your code.

![Engraved drawing of a walled yard with a gatehouse, a moat, and an inner fence around a machine, where a gold ribbon stops at the last fence](/assets/art/claude-code-security.webp "Several fences, because any one of them can fail.")

## What can go wrong?

- **A mistake.** It deletes or changes something it shouldn't.
- **Prompt injection.** A web page, a bug report, or a file contains text written to trick it.
- **A bad project.** You open someone else's code, and its settings run something.
- **A bad add-on.** A plugin or MCP server does more than it says. [MCP security](/articles/mcp-security) covers that one.

## Which permission mode should you use?

Press `Shift+Tab` to change it. The bar at the bottom shows the current mode.

| Mode | What runs without asking you | Use it for |
| --- | --- | --- |
| Manual | Reading files in your project | Unfamiliar or sensitive code |
| Accept edits | Edits, plus simple file commands | Changes you review afterward |
| Plan | Reading and checked commands | Deciding what to do |
| Auto | Most things. A second model blocks risky ones | Everyday work you trust |
| Bypass permissions | Almost everything | A throwaway container only |

New terminal and VS Code sessions start in auto mode on current versions, unless your company turned it off. Anthropic's own [warning](https://code.claude.com/docs/en/permission-modes) is clear: it "reduces permission prompts but does not guarantee safety."

## What is YOLO mode?

It's the nickname for `--dangerously-skip-permissions`. Almost nothing is checked before it runs. Use it only in a container or virtual machine that holds nothing you'd miss. If you want fewer questions on your real computer, use auto mode.

## Why does it keep asking for permission?

You're probably in manual or accept edits mode. You can:

1. Choose **Yes, and don't ask again** for commands you trust
2. Run `/fewer-permission-prompts`, which adds common read-only commands from your history to the project's allow list. Check the list afterward
3. Switch to auto mode

Don't approve without reading. After the tenth question, most people stop looking, and then the question protects nobody.

## How do you lock it down?

![Four layers around your files: a permission mode, deny rules, the sandbox, and a container, each stopping a different kind of problem](/assets/articles/claude-code-layers.webp "Each layer catches something the one before it misses.")

**Block what it should never read.** Deny rules apply in every mode. They stop Claude's file tools and common commands such as `cat`, but a script can [still open the file](https://code.claude.com/docs/en/permissions):

```json title=".claude/settings.json"
{
  "permissions": {
    "deny": ["Read(./.env)", "Read(./secrets/**)"],
    "ask": ["Bash(git push *)"]
  }
}
```

**Turn on the sandbox.** Type `/sandbox`. Claude's shell commands then run with limits on where they can write and connect. They can still read most of your files. In auto mode, Claude can rerun a blocked command outside the sandbox without asking you, unless you turn on strict mode in the `/sandbox` **Overrides** tab. It works on macOS, Linux, and WSL 2. Anthropic says it [isn't a security boundary](https://code.claude.com/docs/en/sandboxing): it catches accidents, not a determined attacker.

**Use a container for code you don't trust.** That's the strongest option, because the whole tool runs inside.

**Keep real secrets elsewhere.** A key that isn't on your computer can't leak from it. For rules with no exceptions, add a [hook](/articles/claude-code-hooks).

## What was the Claude Code leak?

On March 31, 2026, people found that [version 2.1.88](https://www.zscaler.com/blogs/security-research/anthropic-claude-code-leak) on npm included a file that revealed the tool's source code. A copy soon held [about 1,900 files and more than 512,000 lines](https://www.heise.de/en/news/Claude-Code-unintentionally-open-source-Source-map-reveals-all-11242079.html).

Anthropic told reporters it was "a release packaging issue caused by human error, not a security breach," and that no sensitive customer data or credentials were exposed. So the leak was of Anthropic's code, not of yours. The npm registry still shows the gap: 2.1.88 was published on March 30 at 22:36 UTC, and it's no longer available.

The leak did give scammers a new lure. Security researchers found [fake repositories](https://www.zscaler.com/blogs/security-research/anthropic-claude-code-leak) that install password-stealing malware. Don't download "leaked" copies of Claude Code.

## Has Claude Code had security holes?

Yes, and they're public. On January 1, 2027, the project's [advisory page](https://github.com/anthropics/claude-code/security/advisories) listed 36, published since June 2025. 29 were rated high. A few concern the desktop app instead.

The same themes come back: commands that slipped past the approval question, projects that ran code before you trusted them, and ways out of the sandbox. Every one lists a fixed version. The main installer updates itself. If you used Homebrew, WinGet, or a Linux package manager, [update it yourself](/articles/how-to-install-claude-code).

## Does Anthropic steal or train on your code?

Your prompts and the files Claude reads go to Anthropic's servers. What happens next [depends on your account](https://code.claude.com/docs/en/data-usage):

| Account | Used for training? | Kept for |
| --- | --- | --- |
| Free, Pro, Max, Ultra | Only if the setting is on | 30 days, or 5 years if it's on |
| Team, Enterprise, API | No, unless the customer opts in | 30 days as standard |

On Pro, Max, or Ultra, type `/privacy-settings` and check the choice yourself. Before you use it on your employer's code, ask which account you should use.

Your computer also keeps a readable copy of each conversation in `~/.claude/projects/`, for 30 days by default. Don't paste passwords into a chat.

## Can it find security problems in your code?

It can help. `/security-review` checks the changes on your branch. Anthropic also has [Claude Security](https://claude.com/product/claude-security), which scans whole codebases. It's in public beta for Enterprise customers. Neither replaces a proper review.

## A short safety checklist

- Update to the latest version
- Commit to Git before each task
- Deny access to secret files
- Turn on the sandbox
- Read hooks and settings in projects you didn't write
- Check the privacy setting
- Never use bypass mode outside a container or virtual machine

## How this was researched

We read Anthropic's security, permissions, sandbox, and data pages, and counted the public advisories through GitHub, on January 1, 2027. Details of the leak come from heise online, which quotes Anthropic's statement to CNBC, from Zscaler, and from the npm registry. This is general guidance, not a security audit.
