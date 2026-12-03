#!/usr/bin/env node
// Checks the tools the labs need. Makes no model calls and costs nothing.
import { spawnSync } from "node:child_process";
import { existsSync } from "node:fs";

const checks = [
  { name: "Node.js >= 20", cmd: "node", args: ["--version"], ok: (out) => Number(/v(\d+)/.exec(out)?.[1]) >= 20 },
  { name: "npm", cmd: "npm", args: ["--version"] },
  { name: "Git", cmd: "git", args: ["--version"] },
  { name: "Claude Code (claude)", cmd: "claude", args: ["--version"], note: "Record this version in your evidence log." },
];

if (process.platform === "win32") {
  // Lab 01's init.sh needs bash; Git for Windows provides Git Bash.
  const bashPaths = ["C:\\Program Files\\Git\\bin\\bash.exe", "C:\\Program Files (x86)\\Git\\bin\\bash.exe"];
  const bash = bashPaths.find((p) => existsSync(p));
  // cmd.exe needs the executable path quoted when it contains spaces.
  checks.push({ name: "Bash (Git Bash)", cmd: bash ? `"${bash}"` : "bash", args: ["--version"] });
}

let failed = 0;
for (const { name, cmd, args, ok, note } of checks) {
  const r = spawnSync(cmd, args, { encoding: "utf8", shell: process.platform === "win32" });
  const out = `${r.stdout ?? ""}${r.stderr ?? ""}`.trim().split("\n")[0];
  const pass = r.status === 0 && (ok ? ok(out) : true);
  if (!pass) failed++;
  console.log(`${pass ? "✓" : "✗"} ${name}${pass ? `  (${out})` : "  — missing or too old"}${pass && note ? `\n    ${note}` : ""}`);
}

console.log("\nAuthentication cannot be checked without a model call. Start `claude` once and confirm you are signed in with your organisational account.");
process.exit(failed ? 1 : 0);
