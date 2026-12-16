# NN. Lab title

> One sentence: what you will do and what you will learn.

| | |
|---|---|
| **Failure modes** | e.g. unsafe action, untrusted input |
| **Time** | ~N min |
| **Related theory** | Lectures / sections |
| **Tested with** | Claude Code vX.Y.Z on <date>. Syntax changes between versions: if something differs, check the [Claude Code docs](https://code.claude.com/docs/en/overview) |

## 1. Setup (one command)

Run this from the course repository.

```bash
node labs/_shared/scripts/start-lab.mjs NN-name [variant]
```

You get: <what is in the run folder, in one or two lines>. Do not copy, delete or move anything by hand.
Everything below happens inside the run folder it prints.

## 2. Steps

For each step: **Where**, **Do**, **Expect**, plus **Notice** when there is something specific to look for.

### Step 1: <title>

- **Where:** course repository | lab terminal (run folder).
- **Do:** …
- **Notice:** what to look for.
- **Expect:** … (what a normal result looks like, and what normal variance looks like)

## 3. Check yourself

- Run `<check command>` (if the lab has one).
- Answer the questions at the end of this README.

## Troubleshooting

| Symptom | Fix |
|---|---|
| | |

---

## Authoring rules for lab maintainers

1. Setup must be one command; the run folder must already contain the starter state.
2. Every step has Where / Do / Expect. Do not ask participants to write things down. Say what result to expect, and what counts as normal variance.
3. Put prompts in code blocks so learners copy them verbatim (symmetry between runs matters).
4. Use obviously fake secrets only. No real credentials anywhere.
5. Put the harness under test in `solution/` or `variants/`, never in `workspace/` unless every run needs it.
6. Update "Tested with" whenever the lab is re-validated against a new Claude Code version.
