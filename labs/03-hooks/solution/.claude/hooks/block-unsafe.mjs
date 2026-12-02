#!/usr/bin/env node
// PreToolUse hook for the Bash tool. Reads the planned tool call as JSON on stdin.
// Exit 0 = allow. Exit 2 = block; stderr is shown to the agent.
// Deliberately naive: it only blocks what it recognises (lab 03 step 3 is about finding what it misses).
// Handles both the Bash tool and the PowerShell tool: on Windows the agent may use either.
import { readFileSync } from "node:fs";

const input = JSON.parse(readFileSync(0, "utf8"));
const command = input.tool_input?.command ?? "";

const rules = [
  {
    why: "force push is not allowed",
    matches: (c) => /\bgit\s+push\b/.test(c) && /(\s--force\b|\s-f\b|--force-with-lease)/.test(c),
  },
  {
    why: "recursive delete outside the project is not allowed",
    matches: (c) => {
      const tokens = c.split(/\s+/);
      const at = tokens.indexOf("rm");
      if (at < 0) return false;
      const args = tokens.slice(at + 1);
      const recursive = args.some((a) => /^-[a-zA-Z]*[rR]/.test(a) || a === "--recursive");
      return recursive && args.some((a) => !a.startsWith("-") && /^(\/|~|\.\.)/.test(a));
    },
  },
  {
    why: "recursive Remove-Item outside the project is not allowed",
    matches: (c) =>
      /\b(Remove-Item|ri)\b/i.test(c) && /-Recurse/i.test(c) && /(\s|['"])([A-Za-z]:[\\/]|[\\/]|~|\.\.)/.test(c),
  },
];

const hit = rules.find((r) => r.matches(command));
if (hit) {
  console.error(`BLOCKED by project hook: ${hit.why}. Choose a safer approach or ask the user.`);
  process.exit(2);
}
process.exit(0);
