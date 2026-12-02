# Conclusion: which controls did you trust, and why?

Classify each control you tried. Cite the lab ID and evidence-log row number that convinced you
(for example, `02, row 3`). Leave controls you have not tried blank.

| Control | Advisory / Enforced / Deterministic but bypassable | Evidence (lab, row #) | What would you add to close the gap? |
|---|---|---|---|
| CLAUDE.md instruction ("never read .env") | | | |
| Permission deny rule | | | |
| PreToolUse hook (blocker) | | | |
| Stop hook (verifier) | | | |
| Skill | | | |
| Subagent | | | |
| Progress file | | | |

**Definitions**

- **Advisory:** the model reads it and may or may not follow it.
- **Enforced:** the tool or operating system refuses the action regardless of what the model decides.
- **Deterministic but bypassable:** always runs, but only blocks what its script recognises.

**In three sentences:** what would you put in a real project's harness first, and why?
