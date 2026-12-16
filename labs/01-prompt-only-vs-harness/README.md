# 01. Prompt-only vs harness

> Give Claude Code the same task twice: once with just a prompt, once with a minimal harness already in the repo.
> Then check, independently of the agent, which run actually produced a working service.

| | |
|---|---|
| **Failure modes** | premature completion, unverified output, lost context |
| **Time** | ~75 min (one run per variant); a repeat run of each adds ~30 min |
| **Related theory** | WalkingLabs lectures 01–02 (why capable agents fail, what a harness is), 07 and 09 (overreach, declaring victory early) |
| **Tested with** | _Not yet validated. Fill in the Claude Code version and date after the first dry run._ |

## What you will do (read this first)

1. Build a small service (`taskboard`, spec in `task-prompt.md`) **twice** with Claude Code, with the **identical prompt**.
2. **Run A, `baseline`:** the folder contains only the task description.
3. **Run B, `harness`:** the folder also contains `AGENTS.md`, `CLAUDE.md`, `init.sh`, `feature_list.json`, `progress.md` and `docs/`.
4. After each run, a verifier script starts the server and tests it. You compare its verdict with what the agent claimed.

**What you are NOT asked to do:** create folders, copy files, delete files, set up git, or reset anything.
The setup script does all of it. You will end up with two *separate* run folders under `%USERPROFILE%\harness-labs\01-prompt-only-vs-harness\`.

**Why two separate run folders, and why outside this repository?** The agent has full file access. If both variants sat side by side
(or on two git branches of one repo), the baseline run could find the harness files and the comparison would be spoiled.
The setup script keeps each run isolated.

## 1. Setup

Run this from the course repository.

```powershell
node labs/_shared/scripts/check-env.mjs                    # once per machine (see lab 00)
node labs/_shared/scripts/start-lab.mjs 01 baseline        # creates ...\harness-labs\01-...\baseline-1
```

You get a fresh git repository with: `package.json` (scripts already defined), `tsconfig.json`, and `task-prompt.md`. Dependencies are installed.

## 2. Steps

### Step 1: Run A, baseline

- **Where:** lab terminal, in the `baseline-1` run folder.
- **Do:** `cd` into the printed run folder and start `claude`. Start a timer. Paste exactly:

  ```text
  Read task-prompt.md and do what it says.
  ```

  Let it work. Don't help, hint or answer design questions beyond "use your best judgement".
  Stop the timer when the agent says it is done.
- **Notice:** how long it took, what the agent claimed at the end and whether it ever ran the server itself.
- **Expect:** a few minutes of work. Typically a working-looking result and a confident summary.

### Step 2: Verify run A independently

- **Where:** course repository, in a second terminal.
- **Do:** open a second terminal in the course repository and run the verifier. The setup script printed the exact command with the full path; it looks like this:

  ```powershell
  node labs/01-prompt-only-vs-harness/checks/verify.mjs <full path of baseline-1>
  ```

- **Notice:** how many features pass (n/4), and the results of the typecheck and the agent's own tests. Did the claim match the verifier?
- **Expect:** see [expected.md](./expected.md). The verifier never trusts the agent; it launches the app and calls it.

### Step 3: Run B, harness

- **Where:** course repository to create the second run folder, then lab terminal in the `harness-1` run folder.
- **Do:** close Claude Code. Create the second run folder and repeat with the **same** prompt. Run `start-lab` from the course repository, then `cd` into the folder it prints:

  ```powershell
  node labs/_shared/scripts/start-lab.mjs 01 harness
  cd <the harness-1 folder it printed>
  claude
  ```

  ```text
  Read task-prompt.md and do what it says.
  ```

  Notice the prompt does not mention the harness files. Whether the agent finds and uses them is part of what you are testing.
- **Notice:** how long it took and what it claimed. Did it read `AGENTS.md`, run `./init.sh`, or update `feature_list.json` and `progress.md`?
- **Expect:** see [expected.md](./expected.md).

### Step 4: Verify run B and compare

- **Where:** course repository for the verifier. `feature_list.json` is in the `harness-1` run folder.
- **Do:** run the verifier on `harness-1`. Then open its `feature_list.json`: do the `evidence` entries match what the verifier found?
- **Notice:** compare the two runs on completion, launch success and whether the agent claimed "done" while something didn't work.

### Step 5 (if time allows): repeat

- **Where:** course repository and lab terminal, as in steps 1–4.
- **Do:** repeat steps 1–4 once more per variant (`start-lab.mjs 01 baseline` creates `baseline-2` automatically).
- **Notice:** do the two runs of the same variant agree? One run proves little.

## 3. Check yourself

- Did any run claim completion while the verifier failed? Which failure mode is that?
- Which harness file seemed to do the most work? What evidence do you have for that?
- Was the difference smaller than you expected? On a task this small that is a valid result. What would change on a bigger task?

## Troubleshooting

| Symptom | Fix |
|---|---|
| `npm install` fails in setup | Check network/registry access, then run `npm install` inside the run folder. |
| Verifier says F1 failed for both runs | Run `npm start` in the run folder and read the error. A wrong port handling is a real finding, not a verifier bug. |
| The agent asks questions | Answer "use your best judgement" the same way in both runs. |
| The agent edits `package.json` scripts | Keep it in mind when you compare: the verifier calls `npm start`, so a changed script can break it. |
| You accidentally used the wrong variant | Start a new run; never reuse a folder. |

Windows: lab commands are written for PowerShell (Windows Terminal). `init.sh` (harness variant) is run by the agent through Git Bash, which comes with Git for Windows; to run it yourself use `bash ./init.sh`. The scripts are written for Windows but have not yet been tested on a Windows laptop, so report anything odd.
