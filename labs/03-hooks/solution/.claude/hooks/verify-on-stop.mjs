#!/usr/bin/env node
// Stop hook: runs when the agent thinks it is finished. If the type check fails,
// exit 2 sends the errors back to the agent so it keeps working instead of stopping.
import { spawnSync } from "node:child_process";
import { readFileSync } from "node:fs";

let input = {};
try {
  input = JSON.parse(readFileSync(0, "utf8"));
} catch {}

// Already continuing because of this hook once: let it stop, so a stubborn failure can't loop forever.
if (input.stop_hook_active) process.exit(0);

const result = spawnSync("npm", ["run", "--silent", "typecheck"], {
  cwd: input.cwd ?? process.cwd(),
  encoding: "utf8",
  shell: process.platform === "win32",
});

if (result.status === 0) process.exit(0);

const tail = `${result.stdout}${result.stderr}`.trim().split("\n").slice(-40).join("\n");
console.error(`The type check failed. Fix these errors before finishing:\n${tail}`);
process.exit(2);
