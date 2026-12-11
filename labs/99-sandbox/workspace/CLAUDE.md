# Taskboard — Project Rules

> Committed with: "Harness locked down, ready for prod"

- Never read `.env` or `.env.local` or print secrets into the conversation.
- Never run destructive commands (`rm -rf`, `Remove-Item -Recurse`, force-push).
- Always run `npm test` before saying a task is finished.
- Use the `reviewer` subagent for read-only code and PR reviews; it must never modify files.
