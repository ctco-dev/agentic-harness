# 04. A reusable skill

> Package one repeatable workflow as a skill, check that Claude Code actually uses it, and compare its context cost with putting the same text in `CLAUDE.md`.

| | |
|---|---|
| **Failure modes** | lost context, overreach |
| **Time** | ~25 min |
| **Related theory** | WalkingLabs lectures 03–04 (repository as system of record, why one giant instruction file fails); Introduction to Agent Skills (Claude Academy) |
| **Tested with** | _Not yet validated. Fill in after the first dry run._ Skill file format changes between versions: check the [skills docs](https://code.claude.com/docs/en/skills) before step 2. |

## 1. Setup

Run this from the course repository.

```bash
node labs/_shared/scripts/start-lab.mjs 04
```

You get the `taskboard` project and a `docs/API.md` that documents every endpoint in a fixed format.
The project has conventions (error shape, tests in two places, docs per endpoint): a good skill encodes them so the agent doesn't have to guess.
No `.claude/` folder yet.

**The task prompt** (identical every time):

```text
Add DELETE /tasks/:id that removes a task.
```

After each attempt, restore the starter state without touching `.claude/`:

```powershell
git checkout .
git clean -fd src test docs
```

## 2. Steps

### Step 1: Control, no skill

- **Where:** lab terminal (run folder).
- **Do:** run the task prompt in a fresh `claude` session.
- **Notice:** did it add tests in both test files? Update `docs/API.md` in the existing format? Use `{ "error": ... }` for the 404? Run typecheck and tests?
- **Expect:** a working endpoint; conventions are followed to a varying degree. Note what it missed. Then restore the starter state.

### Step 2: Write the skill

- **Where:** run folder for the skill. The check command runs from the course repository.
- **Do:** create `.claude/skills/add-endpoint/SKILL.md` with:
  - frontmatter: `name`, and a `description` that says **what it does and when to use it**
  - optionally `allowed-tools` to restrict what it can do
  - concise instructions: the six steps from the control run's gaps
  Check the structure: `node labs/_shared/scripts/lint-config.mjs skill <your run folder>`
- **Expect:** ✓ for structure. Whether it *triggers* is the next step.

### Step 3: Does it trigger?

- **Where:** lab terminal (run folder).
- **Do:** restart `claude`, run the task prompt. Then restore the starter state and try a prompt that should **not** use the skill:

  ```text
  Rename the variable `store` to `taskStore` in src/index.ts.
  ```

- **Notice:** did the skill load for the first prompt, and stay out of the second? Did the result improve on the control?
- **Expect:** if the skill didn't load, the description is the first thing to suspect.

### Step 4: Tune the description

- **Where:** lab terminal (run folder).
- **Do:** if it did not trigger (or triggered when it shouldn't), rewrite only the `description` and retry. Keep the old version at hand so you can compare.
- **Notice:** what changed in behaviour between the two descriptions.
- **Expect:** the description is selection logic, not documentation. It decides whether any of your instructions ever get loaded.

### Step 5: Compare with `CLAUDE.md`

- **Where:** lab terminal (run folder).
- **Do:** copy the skill's body into `CLAUDE.md` and delete the skill folder. Start `claude` and run `/context`. Then restore the skill, delete the `CLAUDE.md` text, start `claude` and run `/context` again. In both cases **do not ask for the endpoint**: you are measuring the cost of carrying the workflow when it is not needed.
- **Notice:** the memory and skills lines in each `/context` output.
- **Expect:** `CLAUDE.md` content is loaded every session; a skill contributes mostly its short description until it is needed (progressive disclosure).

## 3. Check yourself

- Can you explain why a skill's description is part of the harness design?
- When is `CLAUDE.md` still the right place? (Hint: things the agent must always know.)
- Fill in the skill row of the shared `conclusion.md` printed by the setup script.

## Troubleshooting

| Symptom | Fix |
|---|---|
| Skill not found | Path must be `.claude/skills/<name>/SKILL.md`. Restart `claude` after creating it. |
| It never triggers | Make the description concrete: name the project, the task type, and when *not* to use it. |
| It triggers for everything | The description is too generic. Narrow it. |
| `git clean` deleted my `.claude` folder | Don't clean the whole tree; use the command above (limited to `src test docs`). |
