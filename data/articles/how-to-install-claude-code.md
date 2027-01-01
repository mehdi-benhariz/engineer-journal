On macOS, Linux, or Windows with WSL, run `curl -fsSL https://claude.ai/install.sh | bash`. In Windows PowerShell, run `irm https://claude.ai/install.ps1 | iex`. Open a new terminal, go to your project, and type `claude` to sign in. If you'd rather skip the terminal, download the Claude desktop app and open its **Code** tab.

You need a paid Claude plan. An API account also works in the terminal and in editors, but not in the standard desktop app. If you're still deciding, see [what Claude Code is](/articles/what-is-claude-code).

![Engraved drawing of a crane lowering a machine onto a stone foundation, with a gold ribbon running from the hook into a socket in the base](/assets/art/how-to-install-claude-code.webp "One command, one sign-in, and it's in place.")

## Which version should you install?

| You want | Install |
| --- | --- |
| No terminal | The desktop app |
| A chat panel in VS Code or Cursor | The VS Code extension |
| IntelliJ, PyCharm, or WebStorm | The command line tool and the JetBrains plugin |
| Scripts, servers, or every feature | The command line tool |

You can have several. On your own computer they share the same project instructions and settings.

## What does your computer need?

The [official requirements](https://code.claude.com/docs/en/setup) are modest: 4 GB of memory and a 64-bit Intel, AMD, or ARM processor. It runs on macOS 13 or later, Windows 10 (version 1809) or later, Ubuntu 20.04 or later, Debian 10 or later, and Alpine 3.19 or later.

## How do you install the command line tool?

On macOS, Linux, or WSL:

```bash title="Terminal"
curl -fsSL https://claude.ai/install.sh | bash
```

On Windows, in PowerShell:

```powershell title="PowerShell"
irm https://claude.ai/install.ps1 | iex
```

On Windows, in Command Prompt:

```bash title="Command Prompt"
curl -fsSL https://claude.ai/install.cmd -o install.cmd && install.cmd && del install.cmd
```

The installer shows no progress while it downloads, so give it a minute. Then open a new terminal and check it:

```bash title="Terminal"
claude --version
```

Now start it inside a project:

```bash title="Terminal"
cd path/to/your/project
claude
```

Your browser opens so you can sign in. After that, [the beginner's guide](/articles/how-to-use-claude-code) takes you through a first session.

## Can you use Homebrew, WinGet, or npm?

Yes. All three are supported:

```bash title="Terminal"
brew install --cask claude-code
winget install Anthropic.ClaudeCode
npm install -g @anthropic-ai/claude-code@latest
```

Run only the line for the tool you use. Two details matter:

- **Updates.** The main installer updates itself. Homebrew and WinGet don't by default, so you have to upgrade by hand.
- **npm.** It needs Node.js 18 or later. Don't add `sudo`, because it causes permission problems later.

## How do you add it to VS Code, Cursor, or JetBrains?

**VS Code and Cursor:** open the Extensions view, search for "Claude Code" and install the one published by Anthropic. The extension brings its own private copy of the tool. It doesn't add the `claude` command to your terminal.

**JetBrains:** install the command line tool first, then the Claude Code plugin from the JetBrains Marketplace. Restart the editor and run `claude` in its terminal.

## How do you install the desktop app?

Download Claude for macOS or Windows from [claude.com/download](https://claude.com/download), sign in, and choose the **Code** tab. Linux has a beta for Ubuntu and Debian. You don't need Node.js or the command line tool.

## Why doesn't the install work?

The [troubleshooting page](https://code.claude.com/docs/en/troubleshoot-install) lists dozens of messages. These are common ones:

| What you see | What it means |
| --- | --- |
| `'claude' is not recognized` or `command not found` | The tool's folder isn't on your PATH |
| `'irm' is not recognized` | You're in Command Prompt. Use its command, or open PowerShell |
| `The token '&&' is not a valid statement separator` | You're in PowerShell. Use the `irm` command |
| `syntax error near unexpected token '<'` | The download returned a web page instead of the script |
| `403` | A network filter is blocking it, or your country isn't supported |

For the first one, open a new terminal before you try anything else. If that doesn't help on a Mac, add the folder yourself:

```bash title="Terminal"
echo 'export PATH="$HOME/.local/bin:$PATH"' >> ~/.zshrc
source ~/.zshrc
```

For a health check, run `claude doctor` in your terminal, outside a Claude Code session.

## How do you update Claude Code?

Run `claude update`, or let the main installer do it in the background. New versions come quickly. We counted the versions listed on npm: 592 since February 2025.

![Bar chart of Claude Code versions published to npm each month from February 2025 to December 2026, mostly between 20 and 35 a month](/assets/articles/claude-code-releases.webp "Claude Code versions on npm by month. Counted on January 1, 2027.")

If you don't want changes that often, choose the stable channel. It runs about a week behind and skips releases with serious problems:

```bash title="Terminal"
curl -fsSL https://claude.ai/install.sh | bash -s stable
```

This can move you to a slightly older version. Homebrew's `claude-code` already follows the stable channel.

> [!WARNING] Check the address first
> Install only from the addresses on this page or the official documentation. Fake download pages are an old trick, and this command runs whatever it downloads.

## How this was researched

The commands come from Anthropic's setup, quickstart, and troubleshooting pages, read on January 1, 2027. The version count uses the public npm registry on the same day and excludes versions that were removed. We didn't run every installer on every system.
