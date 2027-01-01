A Claude Code hook is a command that runs automatically at a fixed moment, such as before Claude edits a file or when it finishes. Claude can forget an instruction in a prompt. It can't forget a hook, because Claude Code runs it. Use hooks for formatting, for blocking risky edits, and for notifications.

This tutorial builds a hook that stops Claude from editing secrets and existing database migrations. The script is tested, and the results are below.

![Engraved drawing of a conveyor belt passing through three mechanical gates with levers and bells, one of them closed and turning a crate aside](/assets/art/claude-code-hooks.webp "Everything passes the gates. One of them can say no.")

## How do hooks work?

![Flow of a hook before an edit: Claude asks to edit a file, Claude Code sends the details to your script, and exit code 0 lets it continue while exit code 2 blocks it and tells Claude why](/assets/articles/claude-code-hook-flow.webp "Your script gets the details and answers with a number.")

You choose an event and a command. When the event happens, Claude Code sends the details to your command as JSON. Your command answers with an exit code:

| Exit code | Meaning |
| --- | --- |
| 0 | No objection. The normal permission rules still apply |
| 2 | Stop. Claude sees your error message as the reason |
| Anything else | Your script failed. In most cases the action **goes ahead** |

Remember the last row. A safety hook that crashes usually protects nothing. On recent versions, you can add `"onFailure": "block"` to a hook to [change that](https://code.claude.com/docs/en/hooks#block-the-action-when-a-hook-fails).

## Which events can you use?

There are more than 30. These cover most needs:

| Event | When it runs | Good for |
| --- | --- | --- |
| `PreToolUse` | Before an edit or command | Blocking |
| `PostToolUse` | After it succeeds | Formatting, logging |
| `Stop` | When Claude wants to finish | Running tests |
| `Notification` | When Claude needs you | Alerts |
| `SessionStart` | When a session opens | Adding context |

The [reference](https://code.claude.com/docs/en/hooks) lists the rest.

## Build a hook that protects files

You need `jq`, a small tool that reads JSON. On a Mac, install it with `brew install jq`.

### 1. Write the script

```bash title=".claude/hooks/protect-files.sh"
#!/bin/bash
# Stops Claude's Edit and Write tools from changing protected files.
shopt -s nocasematch # .ENV counts as .env
input=$(cat)
file=$(jq -er '.tool_input.file_path // ""' <<<"$input") || {
  echo "Blocked: can't read the hook input." >&2
  exit 2
}
file="${file//\\//}" # Windows paths use backslashes

case "${file##*/}" in
  .env.example) exit 0 ;;
  .env | .env.* | package-lock.json)
    echo "Blocked: ${file##*/} is protected. Ask the user to change it." >&2
    exit 2 ;;
esac

if [[ "$file" == */migrations/* && -e "$file" ]]; then
  echo "Blocked: this migration exists already. Create a new one." >&2
  exit 2
fi
exit 0
```

The first check matters. If `jq` is missing or the input is broken, the script blocks instead of letting everything through. The last one blocks only migrations that exist, so Claude can still add a new one.

Make it runnable:

```bash title="Terminal"
chmod +x .claude/hooks/protect-files.sh
```

### 2. Test it without Claude

A hook is only a script, so you can send it the same JSON yourself:

```bash title="Terminal"
echo '{"tool_name":"Edit","tool_input":{"file_path":"/app/.env"}}' \
  | .claude/hooks/protect-files.sh
echo "exit code: $?"
```

```text title="Output"
Blocked: .env is protected. Ask the user to change it.
exit code: 2
```

We ran it against these cases:

| Input | Exit code | Result |
| --- | --- | --- |
| `/app/src/index.ts` | 0 | Allowed |
| `/app/src/environment.ts` | 0 | Allowed |
| `/app/.env.example` | 0 | Allowed |
| `/app/.env`, `/app/.env.local`, and `/app/.ENV` | 2 | Blocked |
| `C:\app\.env` | 2 | Blocked |
| `/app/my dir/.env` | 2 | Blocked |
| `/app/package-lock.json` | 2 | Blocked |
| A migration that exists | 2 | Blocked |
| A new file in `migrations` | 0 | Allowed |
| Broken or empty input | 2 | Blocked |
| `jq` not installed | 2 | Blocked |

### 3. Connect it

```json title=".claude/settings.json"
{
  "hooks": {
    "PreToolUse": [
      {
        "matcher": "Edit|Write",
        "hooks": [
          {
            "type": "command",
            "command": "\"$CLAUDE_PROJECT_DIR\"/.claude/hooks/protect-files.sh"
          }
        ]
      }
    ]
  }
}
```

Type `/hooks` in Claude Code to check that it's listed. Then ask Claude to add a comment to `.env`.

## What doesn't this hook catch?

It sees the Edit and Write tools only. Claude can also change a file with a shell command, such as `echo KEY=1 >> .env`, and this hook never runs for that. Add the deny rule `Edit(/.env)`, and turn on the [sandbox](/articles/claude-code-security) as well. The sandbox alone still lets commands write inside your project. One lock isn't a security system.

## Two more hooks worth having

**Format after each edit.** This runs Prettier on the file Claude changed:

```json title=".claude/settings.json"
{
  "hooks": {
    "PostToolUse": [
      {
        "matcher": "Edit|Write",
        "hooks": [
          {
            "type": "command",
            "command": "f=$(jq -r '.tool_input.file_path') && npx prettier --write --ignore-unknown \"$f\""
          }
        ]
      }
    ]
  }
}
```

**Don't finish with type errors.** This sends Claude back to work until the check passes. After eight blocks in a row with no tool call between them, Claude Code lets it stop anyway:

```json title=".claude/settings.json"
{
  "hooks": {
    "Stop": [
      {
        "hooks": [
          { "type": "command", "command": "npx tsc --noEmit 1>&2 || exit 2" }
        ]
      }
    ]
  }
}
```

If you use several, put them in one `hooks` block, side by side.

## Where do you save hooks?

- `~/.claude/settings.json`: you, in every project
- `.claude/settings.json`: everyone on the project, once it's committed
- `.claude/settings.local.json`: you, in this project

## Are hooks safe?

A hook runs with your full permissions, and the sandbox doesn't cover it. In a normal session, Claude Code waits until you trust a folder before it runs that folder's hooks. In scripts that use `claude -p`, it doesn't ask. Read the `.claude` folder of any project you didn't write.

## Why doesn't my hook run?

- Check `/hooks`. If it isn't there, the JSON has a mistake or the file is in the wrong place.
- Tool names are exact: `Edit`, not `edit`.
- The script must be executable.
- Start with `claude --debug` to see what ran.

## How this was researched

The behavior comes from Anthropic's hooks guide and reference, read on January 1, 2027. We ran the protection script on macOS with jq 1.7.1 and sent it the inputs in the table. We didn't test it inside a live Claude Code session. The other two hooks follow examples in the documentation.
