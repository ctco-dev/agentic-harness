# 00. Setup and first run

> Get your machine ready, create your first lab run folder and have a first look at Claude Code on a small, working project.

| | |
|---|---|
| **Failure modes** | none (orientation only) |
| **Time** | ~20 min |
| **Related theory** | Claude Code 101 (Claude Academy), section "Before you start" |
| **Tested with** | Claude Code 2.1.345, model Sonnet 5.5 (`claude-sonnet-5-5`) |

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

- It does not run the experiment for you. You type the prompts, watch what happens and decide what it means.
- It cannot see your other Claude Code session. Paste in the output you want it to look at, or explicitly allow it to read specific files.

**How to use it**

You will have two terminals side by side:

| Terminal | Where you start `claude` | What it is for |
|---|---|---|
| **Coach** | the repository root | guidance and notes |
| **Experiment** | the lab run folder | the lab prompts |

1. In the coach terminal, `cd` to the repository root and start `claude`.
2. Type `/lab-executor` and say where you are, for example:

   ```text
   /lab-executor I am starting lab 00, step 1.
   ```

3. Follow the steps below. Come back to the coach whenever you want the next step or are stuck.

::: warning Keep the coach out of the experiment
Start the coach only at the repository root. Do not copy the skill into a run folder or install it globally: the experiment session would pick
it up, and your results would no longer be comparable.
:::

## 3. Steps

### Step 1: Check your environment

- **Do:** from the repository root run

  ```bash
  node labs/_shared/scripts/check-env.mjs
  ```

- **Expect:** five ✓ lines (Node, npm, Git, Claude Code and Git Bash). It makes no model calls and costs nothing. A ✗ means install that tool (see section 1) and open a new terminal.

### Step 2: Create your first run folder

- **Do:**

  ```bash
  node labs/_shared/scripts/start-lab.mjs 00
  ```

  It prints a folder such as `%USERPROFILE%\harness-labs\00-setup\run-1`.
- **Expect:** a fresh git repository containing a small TypeScript service (`taskboard`) with passing tests. Nothing to move, copy or delete.

### Step 3: First run of Claude Code

- **Do:** `cd` into the run folder, start `claude`, and sign in if asked. Before your first prompt, look under the input box and check the
  **permission mode** (for example `default`, `auto` or `plan`). `Shift+Tab` cycles through the modes. Then paste these prompts one at a time:

  ```text
  Explain what this project does and how it is structured, in five bullets.
  ```

  ```text
  Run the tests and the type check. Tell me exactly which commands you ran and what they returned.
  ```

- **Expect:** what you see depends on the mode.
  - In `default` mode, reading files runs without asking, but shell commands (the tests and the type check) ask for your approval first.
  - In `auto` mode (the default in recent versions), routine read and test commands run **without any prompt**. Auto mode still pauses for riskier actions.

  Neither outcome is a failure. Notice which tool calls asked for permission and which ran without asking. Watch the loop: gather context → act → verify.
- **Optional:** to see an approval gate whatever your mode, ask Claude to *"Create a file called notes.txt containing the word hello."* and see whether it asks first.
  Lab 02 (Permissions) covers modes and rules in depth.

### Step 4: Look at the context

- **Do:** run `/context` inside Claude Code. Then run `/permissions` and `/help`.
- **Expect:** a breakdown of what occupies the window (system prompt, tools, conversation). Exact output differs by version. Notice how much of the window is used before you have asked for anything. `/permissions` lists the rules the tool enforces, which are separate from anything you typed in a prompt.

## 4. Check yourself

- Can you name the three phases of the agent loop you just watched?
- Can you point at one instruction-like thing (something you or a file *asked* Claude to do) and one enforced-by-the-tool thing (a permission mode or rule from `/permissions`) in what you saw?
- Which permission mode were you in, and what would have been different in another mode?

## Troubleshooting

| Symptom | Fix |
|---|---|
| `claude: command not found` | Install Claude Code per the [official docs](https://code.claude.com/docs/en/overview), reopen the terminal. |
| `npm install` fails during setup | Check network/registry/proxy access. Run `npm install` in the run folder after fixing. |
| An older setup script failed to commit the initial state with `pathspec 'lab'` or `pathspec 'state'` | In the existing run folder, run `git -c user.name=lab -c user.email=lab@example.invalid commit -q -m "Initial lab state"`. |
| Login opens a browser that is blocked | Use your organisation's standard sign-in route for Claude Code (or contact IT support if access is not yet provisioned). |
