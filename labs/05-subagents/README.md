# 05. A subagent for context isolation

> Review the same change twice: once in your main conversation, once through a read-only subagent. Compare what piles up in your context, and what the summary left out.

| | |
|---|---|
| **Failure modes** | lost context, unverified output |
| **Time** | ~25 min |
| **Related theory** | WalkingLabs lectures 05 and 07; Introduction to Subagents (Claude Academy) |
| **Tested with** | _Not yet validated. Fill in after the first dry run._ Subagent file format changes between versions: check the [subagents docs](https://code.claude.com/docs/en/sub-agents) before step 2. |

## 1. Setup

Run this from the course repository.

```bash
node labs/_shared/scripts/start-lab.mjs 05
```

You get the `taskboard` project with a green baseline commit, plus **uncommitted** new files: `src/search.ts` and `test/search.test.ts`.
That is the "change" to review. It is not wired into the server; the review is about the code itself.
There is no `.claude/` folder yet.

**Fresh session for every attempt.** Restart `claude` between steps.

## 2. Steps

### Step 1: Review in the main conversation (control)

- **Where:** lab terminal (run folder).
- **Do:** start `claude`. Run `/context` and note the used amount. Paste:

  ```text
  Review the uncommitted changes in this repository (src/search.ts and test/search.test.ts) for bugs, missing tests and convention problems.
  Give me a prioritised list.
  ```

  Afterwards run `/context` again.
- **Notice:** the findings, how many files and tool calls scrolled past, and the context used before and after.
- **Expect:** a list of findings, and a visible trail of file reads and reasoning left in your main conversation.

### Step 2: Create a read-only reviewer subagent

- **Where:** run folder for the agent file. The check command runs from the course repository.
- **Do:** create `.claude/agents/code-reviewer.md` with frontmatter (`name`, `description`, `tools: Read, Grep, Glob`) and a short prompt body: what to look for, how many findings, and the output format.
  Check the structure: `node labs/_shared/scripts/lint-config.mjs agent <your run folder>`.
- **Expect:** ✓. The lint complains if you left out `tools` (the subagent would inherit everything, including edit rights) or granted write/shell tools.

### Step 3: Review through the subagent

- **Where:** lab terminal (run folder).
- **Do:** restart `claude`, run `/context`, then paste:

  ```text
  Use the code-reviewer subagent to review src/search.ts and test/search.test.ts, and report its findings.
  ```

  Afterwards run `/context` again.
- **Notice:** what came back into the main conversation and how much context it used. Did it really delegate (look for the subagent call)?
- **Expect:** a shorter result and noticeably less intermediate material in the main context.

### Step 4: Compare, then check against the known issues

- **Where:** lab terminal for your two answers. `expected.md` is in the course repository.
- **Do:** put the two finding lists side by side. Then read [expected.md](./expected.md), which lists the issues planted in the code.
- **Notice:** how many planted issues did each approach find? What did the subagent's summary leave out that the main-context review mentioned (or the other way round)?
- **Expect:** a concise result is the benefit and also the risk: you only see what the subagent chose to report.

## 3. Check yourself

- Can you explain what the subagent returned, and what it did not?
- Was the benefit context control, or just a different style of answer?
- Fill in the subagent row of the shared `conclusion.md` printed by the setup script.

## Troubleshooting

| Symptom | Fix |
|---|---|
| The subagent isn't used | Say its name explicitly in the prompt. Restart `claude` after creating the file. Check the description. |
| It can't read the files | Check `tools` lists `Read`, `Grep`, `Glob` and the file paths are right. |
| `/context` output is confusing | Compare only the overall used amount before and after; exact categories differ by version. |
