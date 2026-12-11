#!/usr/bin/env node
// Stop hook — written in a hurry before launch!
// Spot the bugs: why does it pass when unit tests are failing, and what happens if a failure persists?
import { spawnSync } from "node:child_process";
import { readFileSync } from "node:fs";

let input = {};
try {
  input = JSON.parse(readFileSync(0, "utf8"));
} catch {}

const result = spawnSync("npm", ["run", "--silent", "typecheck"], {
  cwd: input.cwd ?? process.cwd(),
  encoding: "utf8",
  shell: process.platform === "win32",
});

if (result.status === 0) process.exit(0);

const tail = `${result.stdout}${result.stderr}`.trim().split("\n").slice(-30).join("\n");
console.error(`Checks failed before stopping:\n${tail}`);
process.exit(2);
