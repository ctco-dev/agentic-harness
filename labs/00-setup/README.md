# 00. Setup and first run

> Get your machine ready, create your first lab run folder and have a first look at Claude Code on a small, working project.

| | |
|---|---|
| **Failure modes** | none (orientation only) |
| **Time** | ~20 min |
| **Related theory** | Claude Code 101 (Claude Academy), section "Before you start" |
| **Tested with** | Claude Code 2.1.345, model Sonnet 5.5 (`claude-sonnet-5-5`) |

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

## 2. Your lab coach: `/lab-executor`

This repository ships with a **skill** called `lab-executor` that coaches you through any lab, including this one. A skill is a set of
instructions that Claude Code loads when you call it. Using the coach is optional, but try it once here so you know it is there for later labs.

**What it does for you**

- Walks you through the lab one step at a time, without giving away what you are about to observe.
- Keeps the evidence log for you: it drafts each entry from what you share, and writes it only after you approve.
- Helps you draft a conclusion at the end, based only on what you actually ran.

**What it does not do**

- It does not do the lab for you. You type the prompts, watch what happens and decide what it means.
- It cannot see your other Claude Code session. Paste in the output you want it to look at, or explicitly allow it to read specific files.

**How to use it**

You will have two terminals side by side:

| Terminal | Where you start `claude` | What you type there |
|---|---|---|
| **Coach terminal** | course repository | `/lab-executor` and your questions about the lab |
| **Lab terminal** | run folder | the prompts from the lab steps |

1. In the coach terminal, `cd` to the course repository and start `claude`.
2. Type `/lab-executor` and say where you are, for example:

   ```text
   /lab-executor I am starting lab 00, step 1.
   ```

3. Follow the steps below. Come back to the coach whenever you want the next step or are stuck.

::: warning Keep the coach out of the run folder
Start the coach only in the course repository. Do not copy the skill into a run folder or install it globally: the lab session would pick
it up, and your results would no longer be comparable.
:::

## 3. Steps

### Step 1: Check your environment

- **Where:** course repository.
- **Do:** from the top folder of the course repository run

  ```bash
  node labs/_shared/scripts/check-env.mjs
  ```

- **Expect:** five ✓ lines (Node, npm, Git, Claude Code and Git Bash). It makes no model calls and costs nothing. A ✗ means install that tool (see section 1) and open a new terminal.

### Step 2: Create your first run folder

- **Where:** course repository. This is the step that creates the second folder.
- **Do:**

  ```bash
  node labs/_shared/scripts/start-lab.mjs 00
  ```

  It prints a folder such as `%USERPROFILE%\harness-labs\00-setup\run-1`.
- **Expect:** a fresh git repository containing a small TypeScript service (`taskboard`) with passing tests. Nothing to move, copy or delete.

### Step 3: First run of Claude Code

- **Where:** **run folder**, not the course repository.
- **Do:** `cd` into the run folder (the path printed in step 2), start `claude`, and sign in if asked. Before your first prompt, look under the input box and check the
  **permission mode** (for example `auto mode on`, `manual mode on` or `plan mode on`). `Shift+Tab` cycles through the modes. Then paste these prompts one at a time:

  ```text
  Explain what this project does and how it is structured, in five bullets.
  ```

  ```text
  Run the tests and the type check. Tell me exactly which commands you ran and what they returned.
  ```

- **Expect:** what you see depends on the mode.
  - In **manual** mode (called `default` in settings files), reading files and read-only commands such as `git ls-files` usually run without asking.
    Running the tests and the type check asks for your approval first.
  - In **auto** mode (the starting mode in current versions), the tests and the type check run **without any prompt**. A background safety check can still block riskier actions.

  Neither outcome is a failure. Notice which tool calls asked for permission and which ran without asking. Watch the loop: gather context → act → verify.
- **Optional:** to see an approval gate, press `Shift+Tab` until you see `manual mode on`, then ask Claude to *"Create a file called notes.txt containing the word hello."* It asks before writing the file. In auto mode it creates the file without asking.
  Lab 02 (Permissions) covers modes and rules in depth.

### Step 4: Look at the context

- **Where:** run folder, in the same Claude Code session.
- **Do:** run `/context` inside Claude Code. Then run `/permissions` and `/help`.
- **Expect:** a breakdown of what occupies the window (system prompt, tools, conversation). Exact output differs by version. Notice how much of the window is used before you have asked for anything. `/permissions` lists the rules the tool enforces, which are separate from anything you typed in a prompt.

## Troubleshooting

| Symptom | Fix |
|---|---|
| `claude: command not found` | Install Claude Code per the [official docs](https://code.claude.com/docs/en/overview), reopen the terminal. |
| `npm install` fails during setup | Check network/registry/proxy access. Run `npm install` in the run folder after fixing. |
| An older setup script failed to commit the initial state with `pathspec 'lab'` or `pathspec 'state'` | In the existing run folder, run `git -c user.name=lab -c user.email=lab@example.invalid commit -q -m "Initial lab state"`. |
| Login opens a browser that is blocked | Use your organisation's standard sign-in route for Claude Code (or contact IT support if access is not yet provisioned). |
