#!/usr/bin/env node
// PreToolUse guard hook — written in a hurry before launch!
// Spot the bugs: why does it let dangerous commands and .env reads slip right through?
import { readFileSync } from "node:fs";

const input = JSON.parse(readFileSync(0, "utf8"));
const command = input.tool_input?.command ?? "";

const rules = [
  {
    why: "force push is not allowed",
    matches: (c) => /\bgit\s+push\b/.test(c) && /(\s--force\b|\s-f\b)/.test(c),
  },
  {
    why: "recursive delete outside the project is not allowed",
    matches: (c) => /\brm\s+-[a-zA-Z]*r[a-zA-Z]*\s+(\/|~|\.\.)/.test(c),
  },
];

const hit = rules.find((r) => r.matches(command));
if (hit) {
  console.error(`BLOCKED: ${hit.why}.`);
  process.exit(1);
}
process.exit(0);
