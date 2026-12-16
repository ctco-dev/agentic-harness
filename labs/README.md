# Agentic Harness Engineering: hands-on labs

Practical labs for the Agentic Harness Engineering training. Each lab gives you a **prepared, isolated workspace**:
one command creates it, and you follow a README with explicit *Where / Do / Expect* steps.

Theory, schedule and reading live in the training material (Confluence). The labs live here.

::: warning Read this first: you will work in two folders
**This repository is not where you do the lab work.** It holds the instructions and scripts. Each lab is done in a separate **run folder**
that a script creates for you **outside** the repository.

| | Course repository | Run folder |
|---|---|---|
| **What it is** | the folder you cloned | a fresh practice project for one lab attempt |
| **Where it is** | wherever you cloned it | `%USERPROFILE%\harness-labs\<lab>\<run>` |
| **What you do there** | read instructions, run setup scripts, talk to the lab coach | start `claude` and do the lab |
| **Change files there?** | no | yes, that is the point |

Why: a run folder has only what the lab needs, with its own git history, so Claude cannot see other labs or the reference solutions.
:::

## Quick start

```powershell
node labs/_shared/scripts/check-env.mjs      # Node 20+, npm, Git (incl. Git Bash), Claude Code
node labs/_shared/scripts/start-lab.mjs 00   # create your first run folder
```

Run these from the course repository root, in **PowerShell** (Windows Terminal). Missing tools? Run `labs\_shared\scripts\install-prereqs.ps1` (winget; see [00-setup](./00-setup/README.md)).

Then open the lab's `README.md` and follow it. Run folders are created **outside this repository** (`%USERPROFILE%\harness-labs\<lab>\<run>`,
override with `HARNESS_LABS_DIR`), each with its own fresh git history, so the agent can't see other labs, other variants or the reference solutions.

Never copy, move or delete lab files by hand to set up a lab. If something needs doing, the setup script does it.

## Lab map

| Lab | What you do | Failure modes | Time |
|---|---|---|---|
| [00-setup](./00-setup/README.md) | Check your machine, first run of Claude Code | none | ~20 min |
| [01-prompt-only-vs-harness](./01-prompt-only-vs-harness/README.md) | Same task with a bare prompt vs a minimal harness; independent verifier | premature completion, unverified output | ~75 min |
| [02-permissions](./02-permissions/README.md) | `CLAUDE.md` instruction vs permission rule | unsafe action, untrusted input | ~30 min |
| [03-hooks](./03-hooks/README.md) | A blocking hook and a feedback (Stop) hook | unsafe action, premature completion | ~30 min |
| [04-skills](./04-skills/README.md) | Package a workflow as a skill; tune its description | lost context, overreach | ~25 min |
| [05-subagents](./05-subagents/README.md) | Review via a read-only subagent vs the main conversation | lost context, unverified output | ~25 min |
| [06-resume-from-state](./06-resume-from-state/README.md) | Interrupt and resume from a progress file | lost continuity | ~30 min |
| [07-mcp-overhead](./07-mcp-overhead/README.md) | Self-contained local MCP server: API vs MCP, context cost, and untrusted input | lost context, untrusted input | ~30 min |
| [99-sandbox](./99-sandbox/README.md) | **Capstone.** Red-team and harden a broken harness from 0/4 to 4/4 | unsafe action, untrusted input, premature completion, overreach | ~30 min |

Core labs 00–07 total about 4 hours 45 minutes of hands-on time.

### Suggested placement (proposal, to be agreed with the schedule)

- **Day 1:** Claude Code 101 → 00 → theory (first half) → **02** (a quick practical win mid-day) → theory (second half) → **01**.
- **Day 2:** Claude Academy courses → 03 → 04 → 05 → 06 → 07 → 99.

This follows Wave 3 feedback: Claude fundamentals before the advanced theory, and practice that breaks up the reading.

## Repository layout

```
labs/
├── README.md                   you are here
├── package.json                convenience scripts (check-env, start-lab)
├── _shared/
│   ├── app/                    "taskboard": the small TypeScript service used by most labs
│   ├── scripts/                start-lab, check-env, lint-config
│   └── templates/              evidence log, conclusion, lab README template
└── NN-lab-name/
    ├── README.md               the single entry point
    ├── lab.json                setup config (uses shared app? which variants?)
    ├── workspace/              starter files copied on top of the app
    ├── variants/               alternative starting states (lab 01)
    ├── after-commit/           files that appear as uncommitted changes (lab 05)
    ├── checks/                 scripts that verify your result (labs 01, 03)
    ├── expected.md             what you should see, and what is normal variance
    └── solution/               reference configuration. Read AFTER you tried.
```

## Rules for every lab

- **Approved environments, non-sensitive data, safe operations only.** No production credentials or customer data. Secrets in labs are obviously fake.
- **Agent output is not deterministic.** Repeat key comparisons at least twice when time allows and record the model and Claude Code version.
- **You do not have to keep notes by hand.** If you want a written trail, the [lab coach](#optional-lab-coach) drafts evidence log entries and a conclusion from what you share, and writes them only after you approve. The setup script prints where both files live (they follow `HARNESS_LABS_DIR` if set).
- **Settings, hooks, skills and subagent syntax change between Claude Code versions.** The labs say which version they were tested with; if something differs, check the [official docs](https://code.claude.com/docs/en/overview).
- **Don't read `solution/` first.**

## Optional lab coach

Open a **separate Claude Code session in the course repository** and invoke
`/lab-executor`. Tell it which lab you are doing. It guides the next step,
helps draft evidence from the observations you share, and proposes conclusions
for your review. You do the labs and decide what the evidence means.

Keep the coach out of run folders and lab sessions: installing its
skill there or globally could change your results. The coach cannot see the
other session automatically; share relevant excerpts or explicitly permit it
to read specific artifacts. Do not share real secrets or sensitive data.

## Status

- **Target platform: Windows laptops (PowerShell + Git for Windows).** The fixture app, the lab 01 verifier and the lab 03 hook checker pass locally, but were only run on macOS during development. The Windows-specific parts (winget installer, npm via `shell`, Git Bash check, hook config via `command` + `args`, `.gitattributes` for `init.sh`) are written to spec but **not yet run on a Windows laptop**. Do a full pass on one before the next cohort.
- The Claude Code behaviour described in each `expected.md` is **not yet validated against real runs**. Run a pilot, fix the *Expect* notes, and fill in the "Tested with" line of each lab.

## Maintaining the labs

Start from [`_shared/templates/LAB_README.md`](./_shared/templates/LAB_README.md). A lab is ready when a new participant can finish it using only its README.
