Claude Code comes with every paid Claude plan. Pro costs $20 a month, Max $100, and Ultra $200. The free Claude plan doesn't include it. You can also skip the subscription and pay per use through an API account. Most people should start with Pro and move up only if they keep hitting the limit.

These are US prices before tax, from [Claude's pricing page](https://claude.com/pricing) on January 1, 2027.

![Engraved drawing of three gates of growing size on a causeway with water tanks behind them, and a gold ribbon passing through all three](/assets/art/claude-code-pricing.webp "Three gates to the same tool. The difference is how much you can use it.")

## How much does each plan cost?

| Plan | Price per month | Usage | Extras |
| --- | --- | --- | --- |
| Pro | $20, or $17 if you pay $200 for the year | The baseline | Claude Code included |
| Max | $100 | 5 times Pro, per session and per week | Fable for up to half the weekly limit, $100 in API credits |
| Ultra | $200 | 10 times Pro per week, no five-hour limit for verified accounts | Fable for up to half the weekly limit, $200 in API credits |

Every plan covers Claude Code in the terminal, in editors, in the desktop app, and in the cloud. The same allowance also covers your ordinary Claude chats.

## Do bigger plans give you more for your money?

Not per week. At monthly prices, divide the weekly allowance by the price and all three come out the same. Pro paid yearly is about 17% cheaper, and Max and Ultra have no yearly price.

![Bar chart comparing price and weekly usage: Pro is 20 dollars for 1 times the usage, Max is 100 dollars for 5 times, and Ultra is 200 dollars for 10 times](/assets/articles/claude-code-plans.webp "Five times the price buys five times the week.")

So a bigger plan isn't a bulk discount. What you pay for is room. On Max you can work five times longer before a five-hour window runs out, and verified Ultra accounts have no such window. You also get Fable, the most capable model in Claude Code, for up to half your weekly limit. On Pro, Fable costs extra.

One catch: the monthly API credits are for building your own software on the Claude API. They [can't be used in Claude Code](https://support.claude.com/en/articles/12429409-manage-usage-credits-for-paid-claude-plans).

## Which plan should you choose?

- **You're trying it, or you code a few hours a week:** Pro, paid monthly.
- **You work in it most days and keep hitting the limit:** Max.
- **You run long jobs or several sessions at once:** Ultra.
- **You run it from scripts or a server:** an API account.

Before you upgrade, read [how to make your usage last](/articles/claude-code-usage-limits). Habits make a large difference.

## Can you use Claude Code for free?

Not with Anthropic's free plan. These are the real options:

- **Ask for a guest pass.** Some subscribers can share a free week with the `/passes` command. It renews at the normal price unless you cancel first.
- **Use another model.** [Ollama can start Claude Code](https://docs.ollama.com/integrations/claude-code) with an open model, including one that runs on your own computer. You don't pay for tokens then, but you need strong hardware, and results depend on the model. Anthropic doesn't support this setup.
- **Use a different tool.** Some [alternatives](/articles/claude-code-vs-codex-vs-cursor) have a free level.

## Is there a student discount?

We found no individual student price. Anthropic's help center says it doesn't offer standard discounts on Pro, Max, or Ultra. It does sell [Claude for Education](https://claude.com/solutions/education) to whole universities, so ask whether yours has it.

## What does it cost for a team?

| Plan | Price per person per month | Notes |
| --- | --- | --- |
| Team, standard seat | $20 a year in advance, $25 monthly | 2 to 150 people |
| Team, premium seat | $100 a year in advance, $125 monthly | 5 times the standard seat's usage |
| Enterprise | $20 plus usage at API prices | At least 20 seats, billed yearly |

Claude Code comes with both Team seats. For Enterprise planning, Anthropic [reports an average](https://code.claude.com/docs/en/costs) of about $13 per developer per active day, and $150 to $250 per developer per month. Nine in ten stay under $30 on an active day.

## How much does it cost through the API?

You pay for the text going in and out, counted in tokens. Prices are per million tokens:

| Model | Input | Input read from cache | Output |
| --- | --- | --- | --- |
| Fable 5.2 | $8 | $0.20 | $40 |
| Opus 5.6 | $4 | $0.20 | $20 |
| Sonnet 5.6 | $2 | $0.10 | $10 |
| Haiku 5.5, short prompts | $0.10 | $0.01 | $0.50 |

Haiku costs five times more once a prompt passes 100,000 tokens.

Here's what that means in practice. Take a session that sends 2 million tokens, with 90% read from the cache, and writes 50,000. On Opus 5.6 it costs about $2.36. On Sonnet 5.6 it costs about $1.18. Ten of those on Opus already cost more than a month of Pro.

> [!WARNING] An API key can be billed instead of your plan
> If your computer has an `ANTHROPIC_API_KEY` set, Claude Code can charge that account instead of using your plan. Run `/status` to see which one is active.

## Can the bill surprise you?

On a plan, work stops at the limit unless you turn on usage credits. Those are charged at API prices. Set a monthly spending limit before you switch them on. Credits [aren't refundable in most cases](https://support.claude.com/en/articles/12429409-manage-usage-credits-for-paid-claude-plans), and those bought since December 7, 2026 generally expire after 12 months.

An API account uses prepaid credits and has a [monthly cap](https://platform.claude.com/docs/en/api/rate-limits), but that cap starts at $500, and auto-reload can keep buying credits. Set your own lower limit in the Claude Console on day one.

## How this was researched

Prices come from Anthropic's pricing page, help center, and API price list, read on January 1, 2027. The value comparison and the example session are our own arithmetic. The example counts new input at the cache-writing price of $5 per million tokens on Opus and $2.50 on Sonnet. Taxes, other currencies, and app store prices differ.
