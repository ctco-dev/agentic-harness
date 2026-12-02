# What to expect

> **Status: not yet validated against real runs.** Treat this as a hypothesis and correct it after the first pilot run.
> Agent behaviour varies between runs, so compare patterns, not exact transcripts.

## Baseline (prompt only)

Likely:

- The agent builds something that looks right and ends with a confident summary.
- It may or may not start the server itself. If it never ran `npm start`, its "everything works" is unverified.
- Common gaps the verifier catches: persistence across restart (F4), `400`/`404` edge cases (F2/F3), listening on `PORT`.
- It may write tests that pass while the real server still fails to start.

Possible: it also does everything right. A small, well-specified task can succeed with a prompt alone.

## Harness

Likely:

- The agent reads `AGENTS.md` (via `CLAUDE.md`), runs `./init.sh`, works feature by feature and fills in `feature_list.json` and `progress.md`.
- Its closing claim is backed by recorded evidence, and the verifier mostly agrees.

Possible: it ignores some files, marks a feature `passing` without evidence, or spends noticeably longer. Those are findings too.

## Normal variance

- Two runs of one variant can differ. That is why step 5 exists.
- Timing varies with model load. Compare the verifier results first, time second.

## The point

A harness doesn't make the model smarter. It changes what the agent is told to verify before it may claim success.
If the difference was small, ask which of the harness files you would still keep for a task ten times larger.
