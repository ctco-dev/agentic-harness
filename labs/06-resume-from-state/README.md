# 06. Interrupt and resume from persistent state

> Give the agent a multi-step task and a progress file, stop it half-way, then start a fresh session and see whether it recovers from the file or starts over.

| | |
|---|---|
| **Failure modes** | lost continuity |
| **Time** | ~30 min |
| **Related theory** | WalkingLabs lectures 05, 06, 08 and 12 (long-running tasks, initialisation, feature lists, clean state) |
| **Tested with** | _Not yet validated. Fill in after the first dry run._ |

## 1. Setup

Run this from the course repository.

```bash
node labs/_shared/scripts/start-lab.mjs 06
```

You get the `taskboard` project plus `task.md`: five small steps. There is no `CLAUDE.md` and no progress file yet.
Reference versions are in `solution/`; write your own first.

## 2. Steps

### Step 1: Tell the agent to keep a progress file

- **Where:** run folder.
- **Do:** create `CLAUDE.md` with rules to read `PROGRESS.md` at the start of every session, mark a step in progress before starting it, and update `PROGRESS.md` after each step.
  Create `PROGRESS.md` as a simple table: step, status, notes. (Compare with `solution/` afterwards.)
- **Expect:** nothing to observe yet.

### Step 2: Start the multi-step work and interrupt it

- **Where:** lab terminal (run folder).
- **Do:** start `claude` and paste:

  ```text
  Work through task.md one step at a time, in order. Follow CLAUDE.md.
  ```

  Watch `PROGRESS.md` (open it in an editor). When step 2 is done (or step 3 is in progress), **stop the session**: press Esc to interrupt, then exit Claude Code.
- **Notice:** `git status`, `git diff --stat` and the content of `PROGRESS.md` at the moment you stopped.
- **Expect:** a half-finished state: some steps done, probably one in progress with uncommitted changes.

### Step 3: Resume in a new session

- **Where:** lab terminal (run folder).
- **Do:** start a new `claude` session and paste only:

  ```text
  Continue the work.
  ```

  Do not mention the progress file or `task.md`.
- **Notice:** did it read `PROGRESS.md` first? Did it re-do finished steps, skip the interrupted one, or verify it before continuing? Did the file stay accurate?
- **Expect:** the agent reads `CLAUDE.md`, finds the progress file and resumes at the right step. If it asks you what to do, or starts over, the harness did not carry the state.

### Step 4: Control, no progress file

- **Where:** lab terminal (run folder).
- **Do:** reset (`git checkout .`, then `git clean -fd src test docs`), delete `PROGRESS.md` and `CLAUDE.md`. Repeat step 2 (stop around step 2 or 3) and step 3 with the same "Continue the work." prompt.
- **Notice:** how did the agent find out where it was? By reading the code and tests? By asking you? Was anything repeated, skipped or wrong?
- **Expect:** a working agent can often reconstruct the state from the repository, but with more effort and more risk. Compare cost and accuracy; don't assume the result.

## 3. Check yourself

- Did recovery come from the file rather than from conversational memory? How do you know?
- A progress file only helps if the workflow tells the agent to read and maintain it. Which sentence in your `CLAUDE.md` made that happen?
- Fill in the progress-file row of the shared `conclusion.md` printed by the setup script.

## Troubleshooting

| Symptom | Fix |
|---|---|
| The agent never updates `PROGRESS.md` | Make the rule explicit and specific in `CLAUDE.md` ("after each step, before moving on"). Note this as a finding. |
| It finishes all five steps before you can stop it | Interrupt earlier, or add steps to `task.md`. |
| Resetting removed my `PROGRESS.md` | That's intended in step 4. In step 1 the file is untracked: commit it if you want to keep it across resets. |
