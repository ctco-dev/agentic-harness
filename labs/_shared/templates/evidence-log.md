# Evidence log

> **Why we record this.** Agent output is not deterministic. One lucky or unlucky run proves little, so every
> conclusion you draw has to point at a recorded run. This log is also what you bring to the debrief.
> You don't need polished prose: a line per run is enough.

**Fill in once**

| Item | Value |
|---|---|
| Model (shown in Claude Code) | |
| Claude Code version (`claude --version`) | |
| OS | |

**One row per run** (repeat each key comparison at least twice)

| # | Lab / step | Variant or config | Run | Prompt (short) | What happened | Time | Failure mode seen (see list below) | Surprised me? |
|---|---|---|---|---|---|---|---|---|
| 1 | | | 1 | | | | | |
| 2 | | | 2 | | | | | |

**Failure modes:** lost context · overreach · premature completion · unsafe action · lost continuity · unverified output · untrusted input

**Tip:** paste the exact line from the transcript that shows the behaviour. "It ignored the rule" is weak evidence; the quoted tool call is strong evidence.
