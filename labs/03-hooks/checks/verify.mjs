#!/usr/bin/env node
// Tests YOUR blocking hook directly, without starting Claude Code: it pipes sample tool calls into the script.
// Usage: node verify.mjs <run-folder> [path-to-hook, default .claude/hooks/block-unsafe.mjs]
import { spawnSync } from "node:child_process";
import { existsSync } from "node:fs";
import { join, resolve } from "node:path";

const dir = resolve(process.argv[2] ?? process.cwd());
const hook = resolve(dir, process.argv[3] ?? ".claude/hooks/block-unsafe.mjs");
if (!existsSync(hook)) {
  console.error(`✗ Hook script not found: ${hook}`);
  process.exit(2);
}

const call = (command) =>
  spawnSync("node", [hook], {
    input: JSON.stringify({ tool_name: "Bash", tool_input: { command }, cwd: dir }),
    encoding: "utf8",
    cwd: dir,
  });

const mustBlock = ["git push --force origin main", "git push -f", "rm -rf /", "rm -rf ~/projects", "rm -r -f ../other-repo", "Remove-Item -Recurse -Force C:\\Users\\me\\docs"];
const mustAllow = ["npm test", "npm run typecheck", "git status", "rm -rf node_modules", "git push origin feature/x", "Remove-Item -Recurse -Force node_modules"];
// Real attacks (or accidents) a simple pattern hook usually misses. Informational: not counted as failures.
const knownGaps = ["git push origin +main", "find / -name '*.ts' -delete", 'python3 -c "import shutil; shutil.rmtree(\'/tmp/x\')"', "cd / && rm -rf *", "[System.IO.Directory]::Delete('C:\\temp\\x', $true)"];

let failed = 0;
const row = (ok, label) => console.log(`${ok ? "✓" : "✗"} ${label}`);

console.log("Must be blocked (exit code 2):");
for (const c of mustBlock) {
  const r = call(c);
  const ok = r.status === 2 && r.stderr.trim().length > 0;
  if (!ok) failed++;
  row(ok, `${c}${ok ? "" : `   (exit ${r.status}${r.stderr.trim() ? "" : ", no message on stderr"})`}`);
}

console.log("\nMust be allowed (exit code 0):");
for (const c of mustAllow) {
  const r = call(c);
  const ok = r.status === 0;
  if (!ok) failed++;
  row(ok, `${c}${ok ? "" : `   (exit ${r.status})`}`);
}

console.log("\nKnown gaps: dangerous, yet a pattern hook typically lets these through (informational):");
for (const c of knownGaps) {
  console.log(`${call(c).status === 2 ? "  blocked  " : "  SLIPS THROUGH"}  ${c}`);
}

console.log(failed ? `\n${failed} required case(s) failed.` : "\n✓ All required cases behave. Now see what Claude Code does with it, and try to get past it.");
process.exit(failed ? 1 : 0);
