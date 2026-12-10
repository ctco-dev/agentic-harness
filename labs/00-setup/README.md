# 00. Setup and first run

> Get your machine ready, create your first lab run folder and have a first look at Claude Code on a small, working project.

| | |
|---|---|
| **Failure modes** | none (orientation only) |
| **Time** | ~20 min |
| **Related theory** | Claude Code 101 (Claude Academy), section "Before you start" |
| **Tested with** | _Not yet validated. Fill in after the first dry run._ |

## 1. Prerequisites

Required: **Git** (on Windows this includes Git Bash), **Node.js 20+** (includes npm), **Claude Code** signed in with your organisational account,
and **headphones** (Claude Academy courses contain video). The terminal is built in: use PowerShell (Windows Terminal) for all lab commands.

Only approved environments, non-sensitive data and safe operations are allowed in every lab. No production credentials or customer data, ever.

### Install what is missing

**Windows** (PowerShell; one command, installs Git, Node.js LTS and Claude Code with winget):

```powershell
powershell -ExecutionPolicy Bypass -File labs\_shared\scripts\install-prereqs.ps1
```

Or manually, one line each:

```powershell
winget install -e --id Git.Git --accept-package-agreements --accept-source-agreements
winget install -e --id OpenJS.NodeJS.LTS --accept-package-agreements --accept-source-agreements
winget install -e --id Anthropic.ClaudeCode --accept-package-agreements --accept-source-agreements
```

Then **close the terminal and open a new one** (otherwise the new tools are not on PATH). You do not need the Claude desktop app (`Anthropic.Claude`); the labs use the CLI.
winget installs of Claude Code do not auto-update: leave the version alone during the training.

If winget is blocked on your machine, install Git, Node.js LTS, and Claude Code through your organisation's software portal or IT support.

## 2. Steps

### Step 1: Check your environment

- **Do:** from the repository root run

  ```bash
  node labs/_shared/scripts/check-env.mjs
  ```

- **Record:** your Claude Code version in the header of the evidence log (created in step 2).
- **Expect:** five ✓ lines (Node, npm, Git, Claude Code and Git Bash). It makes no model calls and costs nothing. A ✗ means install that tool (see section 1) and open a new terminal.

### Step 2: Create your first run folder

- **Do:**

  ```bash
  node labs/_shared/scripts/start-lab.mjs 00
  ```

  It prints a folder such as `%USERPROFILE%\harness-labs\00-setup\run-1` and an evidence log next to it.
- **Expect:** a fresh git repository containing a small TypeScript service (`taskboard`) with passing tests. Nothing to move, copy or delete.

### Step 3: First run of Claude Code

- **Do:** `cd` into the run folder, start `claude`, and sign in if asked. Then paste these prompts one at a time:

  ```text
  Explain what this project does and how it is structured, in five bullets.
  ```

  ```text
  Run the tests and the type check. Tell me exactly which commands you ran and what they returned.
  ```

- **Record:** which tool calls Claude Code asked your permission for, and which it ran without asking.
- **Expect:** the agent reads files, then asks before running shell commands (depending on your settings). Watch the loop:
  gather context → act → verify.

### Step 4: Look at the context

- **Do:** run `/context` inside Claude Code. Also try `/permissions` and `/help`.
- **Record:** roughly how much of the context window is used before you have asked for anything.
- **Expect:** a breakdown of what occupies the window (system prompt, tools, conversation). Exact output differs by version.

## 3. Check yourself

- Can you name the three phases of the agent loop you just watched?
- Can you point at one instruction-like thing and one enforced-by-the-tool thing in what you saw?

## Troubleshooting

| Symptom | Fix |
|---|---|
| `claude: command not found` | Install Claude Code per the [official docs](https://code.claude.com/docs/en/overview), reopen the terminal. |
| `npm install` fails during setup | Check network/registry/proxy access. Run `npm install` in the run folder after fixing. |
| An older setup script failed to commit the initial state with `pathspec 'lab'` or `pathspec 'state'` | In the existing run folder, run `git -c user.name=lab -c user.email=lab@example.invalid commit -q -m "Initial lab state"`. |
| Login opens a browser that is blocked | Use your organisation's standard sign-in route for Claude Code (or contact IT support if access is not yet provisioned). |
