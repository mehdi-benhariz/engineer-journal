Claude Code has two limits on Pro and Max: one that resets five hours after your first message, and one that resets once a week. When you reach either, you can wait, buy usage credits, or upgrade. To see where you stand, type `/usage`. Ultra has the weekly limit, and verified Ultra accounts have no five-hour limit.

Anthropic doesn't publish the limits as a number of tokens or messages. Anyone who gives you an exact figure is estimating.

![Engraved drawing of a large hourglass beside a reservoir with a half-closed gate, and a gold ribbon flowing down to a water wheel](/assets/art/claude-code-usage-limits.webp "The week is the reservoir. The five hours are the gate.")

## How do the two limits work?

![Timeline of one week: a weekly allowance spans the whole week, and several five-hour windows sit inside it, each starting with a first message](/assets/articles/claude-code-two-limits.webp "Each window opens with your first message. All of them draw from the same week.")

| | Five-hour limit | Weekly limit |
| --- | --- | --- |
| Starts | With your first message | At a fixed time set for your account |
| Resets | In full, five hours later | The same day and time each week |
| Covers | Almost all your Claude use | All your Claude use |

That last row is the part people miss. Chats on claude.ai, the desktop app, and Claude Code [share one allowance](https://support.claude.com/en/articles/11647753-how-do-usage-and-length-limits-work). Max and Ultra also have a separate weekly limit for Fable, the most capable model in Claude Code.

## When does my limit reset?

Type `/usage` in Claude Code, or open **Settings**, then **Usage**, on claude.ai. Both show what's left and the next reset.

> [!NOTE] Usage counts half until January 3
> Until January 3, 2027, at 4 PM Pacific time, [a holiday offer](https://support.claude.com/en/articles/19096155-holiday-2026-usage-promotion) makes usage count half on most paid plans. After that, the same work takes twice as much of your limit.

## What can you do when you hit the limit?

1. **Wait.** Claude Code can continue your task by itself after the reset. Type `/rate-limit-options` to see the choices.
2. **Buy usage credits.** They're charged at [API prices](/articles/claude-code-pricing). Set a monthly spending limit first.
3. **Upgrade.** The new plan's limits apply right away.

Switching to a smaller model doesn't help with the session or weekly limit, because all models share it. It does help if the message names a model, such as "You've hit your Opus limit."

## Why does it run out so fast?

Each request sends the whole conversation again. That's cheap while the text is cached, but it adds up. A one-line question at the end of a long day still pays for the whole day.

The [documentation](https://code.claude.com/docs/en/costs) names other common causes:

- **A long break.** After about an hour on a subscription, the cache expires and everything is read at full price again.
- **Agents.** Each one sends its own requests.
- **Things running in the background,** such as a repeating task in an open session.
- **Higher effort.** More thinking means more output.

`/usage` shows which of these applies to you once it passes 10% of your recent use.

## How do you make your usage last?

Start with the first three. They need no setup.

1. **Use `/clear` between tasks.** It's free, and it removes history you no longer need.
2. **Be specific.** "Add a check for empty emails in `auth.ts`" reads far fewer files than "improve this code" does.
3. **Stop early.** Press `Esc` as soon as it goes the wrong way.
4. **Use Sonnet for simple work.** Type `/model sonnet` right after `/clear`. Switching in the middle of a long conversation makes it read everything again at full price.
5. **Lower the effort for small jobs.** Type `/effort low`. This choice and the model stay until you change them.
6. **Keep `CLAUDE.md` under 200 lines.** It's sent in every session.
7. **Turn off MCP servers you don't use.** Type `/mcp`.

`/compact` also shortens a conversation, but it has to read all of it first. In a very long session that's a large request. If you don't need the history, `/clear` costs nothing.

## Which model should you use?

| Model | Use it for |
| --- | --- |
| Opus 5.6 | Most coding. It's the default on most plans |
| Sonnet 5.6 | Clear, smaller tasks. Half the API price of Opus |
| Haiku 5.5 | Simple helper jobs, such as searching or collecting |
| Fable 5.2 | Your hardest and longest tasks |

Effort matters as much as the model. Opus and Sonnet start at medium, which suits everyday work. Raise it for tricky bugs, then lower it again.

## Is it a limit, or is Claude Code down?

These look alike, but they aren't the same:

| Message | Meaning | What to do |
| --- | --- | --- |
| "You've hit your session limit" or "weekly limit" | Your plan's allowance is used up | See the options above |
| "529 Overloaded" | Anthropic's servers are full. It isn't your quota | Claude Code has already retried. Wait a few minutes, or switch models with `/model` |
| A context warning | The conversation is too long | `/compact` or `/clear` |

If you see a 529 or a server error, check [status.claude.com](https://status.claude.com). Problems there aren't rare. Of the 50 most recent incidents on that page on January 1, 2027, going back to September 3, 29 listed Claude Code as affected.

## How this was researched

The rules come from Anthropic's help center and the Claude Code documentation on costs, models, and errors. We counted incidents from the public status page. Everything was read on January 1, 2027. Anthropic says it may change limits, so trust what `/usage` shows you.
