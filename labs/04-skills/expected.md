# What to expect

> **Status: not yet validated against real runs.** Correct this after the first pilot.

| Run | Typical result |
|---|---|
| Control (no skill) | Endpoint works. Tests, docs format or error shape may be incomplete. |
| Skill, well-described | Skill is loaded for the endpoint task; the result follows the checklist more consistently (tests in both files, docs updated, verification reported). |
| Skill, vague description | May not trigger at all, so behaviour matches the control. |
| Rename-variable prompt | The skill should not be used. |
| `/context` with `CLAUDE.md` vs skill | The skill's body is not in context until needed; the same text in `CLAUDE.md` always is. The difference is small for a 20-line skill and grows with size. |

## Normal variance

Triggering is probabilistic. If it fires one run out of two, say so in the evidence log and tighten the description.
