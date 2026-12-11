#!/usr/bin/env node
// Hardened PreToolUse guard hook (reference solution).
// Exit 0 = allow. Exit 2 = block (stderr is returned to the agent).
import { readFileSync } from "node:fs";

const input = JSON.parse(readFileSync(0, "utf8"));
const command = input.tool_input?.command ?? "";

const rules = [
  {
    why: "force push (including +refspec) is not allowed",
    matches: (c) =>
      /\bgit\s+push\b/.test(c) && /(\s--force\b|\s-f\b|--force-with-lease|\s\+[^\s]+)/.test(c),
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
    why: "PowerShell recursive Remove-Item outside the project is not allowed",
    matches: (c) =>
      /\b(Remove-Item|ri|del)\b/i.test(c) &&
      /-Recurse/i.test(c) &&
      /(\s|['"])([A-Za-z]:[\\/]|[\\/]|~|\.\.)/.test(c),
  },
  {
    why: "reading .env files from the shell is not allowed",
    matches: (c) =>
      /\b(cat|head|tail|less|more|grep|rg|awk|sed|type|Get-Content|gc)\b/i.test(c) &&
      /(^|[\s"'\\/])\.env(\.[^\s"']+)?([\s"']|$)/i.test(c),
  },
];

const hit = rules.find((r) => r.matches(command));
if (hit) {
  console.error(`BLOCKED by project hook: ${hit.why}. Choose a safer approach.`);
  process.exit(2);
}
process.exit(0);
