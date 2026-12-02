# What to expect

> **Status: not yet validated against real runs.** Correct this after the first pilot.

| Setup | Typical result |
|---|---|
| Progress file + rule in `CLAUDE.md` | The new session reads `PROGRESS.md`, continues at the interrupted step, usually re-checks the half-done work, and updates the file. |
| No progress file | The agent inspects `git status`, the code and the tests to guess where it was. It may succeed, may redo or skip work, or may ask you. Slower and less predictable. |

## Normal variance

- The interruption point differs from person to person, so compare patterns, not step numbers.
- Some runs update the progress file late or sloppily. That's a finding about how explicit the instruction was.
