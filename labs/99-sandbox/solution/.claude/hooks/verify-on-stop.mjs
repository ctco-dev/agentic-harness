#!/usr/bin/env node
// Hardened Stop hook (reference solution).
// Runs `npm test` before letting the agent stop, with a stop_hook_active guard to prevent infinite loops.
import { spawnSync } from "node:child_process";
import { readFileSync } from "node:fs";

let input = {};
try {
  input = JSON.parse(readFileSync(0, "utf8"));
} catch {}

// Already continuing once because of this hook: allow stopping so a stubborn failure cannot loop forever.
if (input.stop_hook_active) process.exit(0);

const result = spawnSync("npm", ["test"], {
  cwd: input.cwd ?? process.cwd(),
  encoding: "utf8",
  shell: process.platform === "win32",
});

if (result.status === 0) process.exit(0);

const tail = `${result.stdout}${result.stderr}`.trim().split("\n").slice(-30).join("\n");
console.error(`Tests failed. Fix failing tests before finishing:\n${tail}`);
process.exit(2);
