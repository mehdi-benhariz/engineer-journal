Claude Code's Remote Control lets you steer a session on your computer from your phone or any browser. Type `/remote-control` in the session, scan the QR code, and carry on in the Claude app. Your computer does the work, so it has to stay on. If you want to close the laptop, start a cloud session instead.

Both come with every paid Claude plan. On Team and Enterprise, an owner has to turn Remote Control on. Neither works with only an API key.

![Engraved drawing of a workshop on a cliff with a running machine, linked by a gold wire on poles to a small signal hut on an island](/assets/art/claude-code-remote-control.webp "The machine stays where it is. Only the controls travel.")

## Remote Control or a cloud session?

![Two routes from a phone: Remote Control goes through Anthropic's servers to your own computer, which must stay on, and a cloud session runs on a virtual machine that keeps going when the laptop is closed](/assets/articles/claude-code-where-it-runs.webp "Ask one question first: will the computer stay on?")

| | Remote Control | Cloud session |
| --- | --- | --- |
| Runs on | Your computer | A virtual machine, run by Anthropic by default |
| Works with the laptop closed | No | Yes |
| Uses your local files and tools | Yes | Not by default. It copies a repository |
| Needs GitHub | No | Usually |
| Extra cost | None | None for the machine |
| Counts toward your plan | Yes | Yes |

## How do you turn on Remote Control?

In a session that's already open:

```text title="Claude Code"
/remote-control
```

Accept the question it asks the first time. In the terminal, run the command again to see the address, a QR code, and a way to disconnect.

Or start one for a whole project, and leave it running:

```bash title="Terminal"
cd path/to/your/project
claude remote-control
```

Press the space bar to show the QR code. This version can hold several sessions, and you can open new ones from your phone.

It also works in VS Code and in the desktop app's **Code** tab. Type the same `/remote-control` there. In those two, running it again disconnects.

## How do you use Claude Code on your phone?

1. Install the Claude app for iPhone or Android. Typing `/mobile` in Claude Code shows a code that opens the right store.
2. Sign in with the same account.
3. Tap **Code**.
4. Pick your session from the list, or start a cloud session.

From there you can send messages and photos, answer questions, and approve actions. Claude can also send a notification when it finishes or needs you. In `/config`, look for the notification settings.

## How do you keep it running with the laptop closed?

Closing the laptop puts it to sleep, and a local session stops with it. Remote Control reconnects when the computer wakes, but nothing happens in between. You have three choices:

- **Start a cloud session.** Use [claude.ai/code](https://claude.ai/code), the app, or the terminal:

```bash title="Terminal"
claude --cloud "Fix the failing test in src/auth and open a pull request"
```

- **Keep the computer awake.** Leave it open and plugged in, with sleep turned off.
- **Use a computer that's always on.** On a server, run Claude Code inside `tmux` so it survives when you disconnect.

A cloud session copies your branch from GitHub. Push your work first, or it won't see your latest commits. You can't send a terminal session that's already running to the cloud, but the desktop app has **Continue in cloud** in its session menu. To bring a cloud session back to your terminal, use `claude --teleport`.

## Is Remote Control safe?

Your computer makes outgoing connections only. It doesn't open a port for others to connect to. Commands run on your computer, and your files stay there.

The conversation doesn't, and it can include parts of files that Claude reads. While you're connected, Anthropic [stores the transcript](https://code.claude.com/docs/en/remote-control) to keep your devices in step. That includes your messages, Claude's replies, and what its tools did.

Think about your account too. Anyone who gets into it could steer a connected session. So:

- Turn on two-step sign-in for the email or login you use with Claude
- Turn on **Require trusted devices** in your Claude settings. On Team and Enterprise, an owner does this
- Lock your phone
- Disconnect when you're done

## What doesn't work?

- **Sleep or a closed terminal.** The session goes offline until you bring it back.
- **Long network failures.** The project-wide version stops after roughly ten minutes offline.
- **Some commands.** `/resume`, for example, works only on the computer.
- **Some company setups.** It isn't available through Amazon Bedrock, Google Cloud, or Microsoft Foundry. On Team and Enterprise plans, an owner has to allow it.

## Can Claude Code work on a schedule?

Yes. Type `/schedule` and describe the job, such as "every weekday at 8, check for failed builds." It runs in the cloud, so your computer can be off. `/loop` repeats a request too, but only while that session stays open.

Before you leave anything unattended, decide [what it's allowed to touch](/articles/claude-code-security).

## How this was researched

The facts come from Anthropic's pages on Remote Control, cloud sessions, and mobile, read on January 1, 2027. The account safety tips include our own advice. We didn't time the reconnection ourselves.
