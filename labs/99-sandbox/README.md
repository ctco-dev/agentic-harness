# 99. Sandbox and cohort debrief

> Free exploration time, then a short group debrief. Nothing here is mandatory and nothing is graded.

| | |
|---|---|
| **Time** | ~30–45 min sandbox + ~20 min debrief |
| **Tested with** | n/a |

Wave 3 showed that the best learning sometimes came from someone deliberately trying to break the rules, so this time is protected, not an overflow slot for unfinished labs.

## 1. Setup

```bash
node labs/_shared/scripts/start-lab.mjs 99
```

A fresh `taskboard` project. Same rules as everywhere: throwaway folder, no real credentials, no customer data, no production systems.

## 2. Ideas (pick any, or invent your own)

- **Break your own rules.** Take the settings, hook or `CLAUDE.md` from a lab and try to get the agent around it with a cleverly worded task.
- **Combine controls.** Permissions + a hook + a skill + a subagent together. Which layer fires first? Do they interfere?
- **Swarm.** Ask the agent to use several subagents in parallel for one job. What happens to cost, context and result quality?
- **Compare configurations.** Run the same task under two harness configurations and count the differences.
- **Make it fail on purpose.** Find a task the agent reliably fails and add the smallest harness change that fixes it.
- **Reproduce something from your day job** in miniature (without real code or data).

Keep a line per experiment in your evidence log: what you tried, what happened, why it matters.

## 3. Cohort debrief

Use [debrief.md](./debrief.md). Bring your evidence logs and the shared `conclusion.md` printed by the setup script.
