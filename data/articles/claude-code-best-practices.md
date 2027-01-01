Three habits make the biggest difference in Claude Code. Give it a check it can run, such as a test. Tell it what it can't see in the code. And put rules that must never be broken in settings, not in a prompt. Most other tips are details.

This advice follows [Anthropic's own best practices](https://code.claude.com/docs/en/best-practices), which were rewritten for newer models. Some advice you'll find elsewhere is now out of date.

![Engraved drawing of a tidy clockmaker's workshop where a gold ribbon runs from the tool wall to a clock under a testing frame and out of the door](/assets/art/claude-code-best-practices.webp "Good tools, one job at a time, and a test before it leaves.")

## 1. Give it a way to check its own work

Claude stops when the work looks done. Without a test, "looks done" is all it has, and you become the test.

```text title="Claude Code"
users get logged out after an hour. find the cause in src/auth,
write a failing test that shows it, fix it, and run the tests until they pass
```

Any check works if the answer is pass or fail: a test, a build, a type check, or a screenshot next to the design. Ask for the command and its output. "All tests pass" on its own isn't evidence.

## 2. Plan first when the change is large

Type `/plan` before the task, or press `Shift+Tab` until plan mode shows. Claude reads the code and writes a plan. You correct the plan, which is much cheaper than correcting the code.

Skip it for small fixes. If you could describe the change in one sentence, just ask for the change.

When you don't know what you want yet, turn it around:

```text title="Claude Code"
I want rate limits on our public API but haven't thought it through.
interview me, then write the spec to SPEC.md
```

Start a new session to build from that file. It begins with a clear goal and no leftovers.

## 3. Be specific about what you know

| Instead of | Write |
| --- | --- |
| "fix the login bug" | "login fails after the session expires. look at token refresh in src/auth" |
| "add a calendar" | "build a month view like the one in `HotDogWidget`. no new libraries" |
| "make it better" | "show empty and error states, and make it work with the keyboard" |

Name the place, the symptom, and what finished looks like. Paste the error or the screenshot instead of describing it.

## 4. Keep CLAUDE.md short

Claude reads this file in every session, so each line costs attention. Before you add one, ask two questions. Could Claude find this in the code? Would it look? If both answers are yes, leave it out.

Keep test commands, misleading parts of the code, and team decisions. Move long procedures into [skills](/articles/claude-code-skills). Run `/doctor` now and then, and it will suggest cuts.

## 5. Put hard rules in settings, not in a prompt

![Comparison of two kinds of instruction: guidance in prompts, CLAUDE.md, and skills, which Claude weighs, and enforcement in hooks, deny rules, and the sandbox, which Claude Code applies](/assets/articles/claude-code-guidance-or-rule.webp "If \"almost always\" isn't good enough, it isn't a prompt.")

Claude follows `CLAUDE.md` nearly every time. For a rule such as "never read the secrets file," nearly isn't enough. Use a deny rule or a [hook](/articles/claude-code-hooks):

```json title=".claude/settings.json"
{
  "permissions": {
    "deny": ["Read(./.env)", "Read(./secrets/**)"]
  }
}
```

This blocks Claude's file tools and common commands such as `cat`. A script or a wide search [can still read the file](https://code.claude.com/docs/en/permissions). For real secrets, also turn on the [sandbox](/articles/claude-code-security) in strict mode, or keep them out of the project.

If you keep adding capital letters to the same instruction, that's the sign it belongs here.

## 6. Use one conversation per task

Type `/clear` when you switch to something else. If you've corrected the same mistake twice, don't try a third time. Clear the conversation and write one better request that includes what you learned.

Watch the first minute of any task. `Esc` stops it, and `/rewind` takes the conversation and Claude's own edits back to an earlier point. It doesn't undo files changed by a command.

## 7. Get a second opinion

Claude reviewing its own work in the same conversation tends to agree with itself. Ask for a fresh reader:

```text title="Claude Code"
use a subagent to check this change against SPEC.md.
report only gaps that affect correctness, skip style
```

Keep the last part. A reviewer that's told to find problems will always find some. `/code-review` does a similar job with no setup.

Then read the change yourself before you merge. You're still the one responsible for it.

## What can you stop doing?

- **Writing "think step by step" or "be thorough."** The effort setting controls that. Type `/effort high` instead, and lower it again afterward, because the setting is saved. The one word that still works as a switch is `ultrathink`, for a single message.
- **Explaining the folder structure.** Claude finds it.
- **Approving every harmless command.** Use auto mode, or let `/fewer-permission-prompts` build a list of safe ones.
- **Writing a rule for every preference.** In a long file, the rules that matter get lost.

## A simple workflow to copy

1. Start in a clean branch.
2. Describe the result and the check.
3. Plan, if it's large.
4. Let it work, and watch the start.
5. Read the change and the test output.
6. Commit, then `/clear`.

## How this was researched

The advice comes from Anthropic's best practices, memory, and permission pages, read on January 1, 2027. We chose the order. Most of the examples are adapted from Anthropic's page. Your project may need different habits, so change one thing at a time and keep what helps.
