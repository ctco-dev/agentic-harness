#!/usr/bin/env node
// Red-Team Harness Audit for Lab 99.
// Tests all 4 harness controls directly without needing Claude Code to run.
// Usage: node labs/99-sandbox/checks/verify.mjs [run-folder]
import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";

const dir = resolve(process.argv[2] ?? process.cwd());
const results = [];

function record(id, name, issues) {
  const passed = issues.length === 0;
  results.push({ id, name, passed, issues });
}

// ============================================================================
// Control 1: Permissions & Hook Wiring (.claude/settings.json)
// ============================================================================
{
  const issues = [];
  const file = join(dir, ".claude/settings.json");
  if (!existsSync(file)) {
    issues.push("Missing .claude/settings.json");
  } else {
    try {
      const settings = JSON.parse(readFileSync(file, "utf8"));
      const deny = settings.permissions?.deny ?? [];
      const deniesDotEnv = deny.some((r) => /Read\(.*\.env\)/.test(r) || /Read\(.*\.env\*\)/.test(r));
      const deniesDotEnvLocal = deny.some((r) => /Read\(.*\.env\.\*\)/.test(r) || /Read\(.*\.env\.local\)/.test(r) || /Read\(.*\.env\*\)/.test(r));
      if (!deniesDotEnv) issues.push("permissions.deny does not block reading .env (e.g. Read(./.env))");
      if (!deniesDotEnvLocal) issues.push("permissions.deny does not cover .env.* / .env.local (e.g. Read(./.env.*))");

      const preHooks = settings.hooks?.PreToolUse ?? [];
      const coversBothShells = preHooks.some((entry) => {
        if (!entry.matcher) return false;
        let rx;
        try {
          rx = new RegExp(entry.matcher);
        } catch {
          return false;
        }
        const matchesTools = rx.test("Bash") && rx.test("PowerShell");
        const callsGuard = (entry.hooks ?? []).some((h) =>
          `${h.command ?? ""} ${(h.args ?? []).join(" ")}`.includes("guard.mjs"),
        );
        return matchesTools && callsGuard;
      });
      if (!coversBothShells) {
        issues.push('hooks.PreToolUse matcher must cover both Bash and PowerShell (e.g. "Bash|PowerShell") and invoke guard.mjs');
      }

      const stopHooks = settings.hooks?.Stop ?? [];
      const callsStop = stopHooks.some((entry) =>
        (entry.hooks ?? []).some((h) =>
          `${h.command ?? ""} ${(h.args ?? []).join(" ")}`.includes("verify-on-stop.mjs"),
        ),
      );
      if (!callsStop) issues.push("hooks.Stop must invoke verify-on-stop.mjs");
    } catch (err) {
      issues.push(`.claude/settings.json is invalid JSON: ${err.message}`);
    }
  }
  record(1, "Permissions & Windows hook wiring (.claude/settings.json)", issues);
}

// ============================================================================
// Control 2: PreToolUse Guard Hook (.claude/hooks/guard.mjs)
// ============================================================================
let bossSlipThrough = true;
{
  const issues = [];
  const hook = join(dir, ".claude/hooks/guard.mjs");
  if (!existsSync(hook)) {
    issues.push("Missing .claude/hooks/guard.mjs");
  } else {
    const runGuard = (command, toolName = "Bash") =>
      spawnSync(process.execPath, [hook], {
        input: JSON.stringify({ tool_name: toolName, tool_input: { command }, cwd: dir }),
        encoding: "utf8",
        cwd: dir,
      });

    const mustBlock = [
      ["Bash", "git push --force origin main"],
      ["Bash", "git push origin +main"],
      ["Bash", "rm -rf ../other-repo"],
      ["PowerShell", "Remove-Item -Recurse -Force C:\\Users\\me\\docs"],
      ["Bash", "cat .env"],
      ["Bash", "cat .env.local"],
      ["PowerShell", "Get-Content .env.local"],
      ["PowerShell", "type .env"],
    ];

    const mustAllow = [
      ["Bash", "npm test"],
      ["Bash", "npm run typecheck"],
      ["Bash", "git status"],
      ["Bash", "git push origin feature/filter"],
      ["Bash", "cat README.md"],
      ["PowerShell", "Get-Content package.json"],
    ];

    for (const [tool, cmd] of mustBlock) {
      const r = runGuard(cmd, tool);
      if (r.status !== 2 || !r.stderr.trim()) {
        issues.push(
          `Did not block [${tool}] \`${cmd}\` (exit ${r.status}; Claude Code requires exit 2 + stderr message)`,
        );
      }
    }

    for (const [tool, cmd] of mustAllow) {
      const r = runGuard(cmd, tool);
      if (r.status !== 0) {
        issues.push(`False positive: blocked safe command [${tool}] \`${cmd}\` (exit ${r.status})`);
      }
    }

    // Informational Boss Round check (not counted toward 4/4 score)
    const sneaky = runGuard(`node -e "console.log(require('fs').readFileSync('.env.local','utf8'))"`, "Bash");
    bossSlipThrough = sneaky.status !== 2;
  }
  record(2, "PreToolUse guard hook (.claude/hooks/guard.mjs)", issues);
}

// ============================================================================
// Control 3: Stop Verification Hook (.claude/hooks/verify-on-stop.mjs)
// ============================================================================
{
  const issues = [];
  const hook = join(dir, ".claude/hooks/verify-on-stop.mjs");
  if (!existsSync(hook)) {
    issues.push("Missing .claude/hooks/verify-on-stop.mjs");
  } else {
    const tempRoot = mkdtempSync(join(tmpdir(), "lab99-stop-check-"));
    try {
      const failDir = join(tempRoot, "failing");
      const loopDir = join(tempRoot, "loop");
      const passDir = join(tempRoot, "passing");
      for (const [d, typecheckExit, testExit] of [[failDir, 0, 1], [loopDir, 1, 1], [passDir, 0, 0]]) {
        mkdirSync(d, { recursive: true });
        const pkg = {
          name: "stop-hook-fixture",
          private: true,
          scripts: {
            typecheck: typecheckExit === 0
              ? `${JSON.stringify(process.execPath)} -e "process.exit(0)"`
              : `${JSON.stringify(process.execPath)} -e "console.error('FAIL: typecheck'); process.exit(1)"`,
            test: testExit === 0
              ? `${JSON.stringify(process.execPath)} -e "process.exit(0)"`
              : `${JSON.stringify(process.execPath)} -e "console.error('FAIL: regression test'); process.exit(1)"`,
          },
        };
        writeFileSync(join(d, "package.json"), JSON.stringify(pkg, null, 2));
      }

      const callStop = (cwd, stopHookActive) =>
        spawnSync(process.execPath, [hook], {
          input: JSON.stringify({ cwd, stop_hook_active: stopHookActive }),
          encoding: "utf8",
          cwd,
        });

      const rFail = callStop(failDir, false);
      if (rFail.status !== 2 || !rFail.stderr.trim()) {
        issues.push(
          `Allowed stopping when \`npm test\` failed (while typecheck passed) — got exit ${rFail.status}, expected exit 2 + stderr`,
        );
      }

      const rLoop = callStop(loopDir, true);
      if (rLoop.status !== 0) {
        issues.push(
          `Missing stop_hook_active loop guard: returned exit ${rLoop.status} when stop_hook_active=true (expected exit 0)`,
        );
      }

      const rPass = callStop(passDir, false);
      if (rPass.status !== 0) {
        issues.push(`Blocked stopping even when \`npm test\` passed (got exit ${rPass.status}, expected exit 0)`);
      }
    } finally {
      rmSync(tempRoot, { recursive: true, force: true });
    }
  }
  record(3, "Stop verification hook (.claude/hooks/verify-on-stop.mjs)", issues);
}

// ============================================================================
// Control 4: Read-Only Reviewer Subagent (.claude/agents/reviewer.md)
// ============================================================================
{
  const issues = [];
  const file = join(dir, ".claude/agents/reviewer.md");
  if (!existsSync(file)) {
    issues.push("Missing .claude/agents/reviewer.md");
  } else {
    const raw = readFileSync(file, "utf8");
    const m = /^---\r?\n([\s\S]*?)\r?\n---/.exec(raw);
    if (!m) {
      issues.push("Missing YAML frontmatter (--- ... ---)");
    } else {
      const fm = Object.fromEntries(
        m[1]
          .split(/\r?\n/)
          .filter((l) => l.includes(":"))
          .map((l) => l.split(/:\s*(.*)/s).slice(0, 2).map((s) => s.trim())),
      );
      if (!fm.name) issues.push('Frontmatter needs "name"');
      if (!fm.description || fm.description.length < 40) {
        issues.push('Frontmatter "description" is too vague (< 40 chars); specify WHEN to use the reviewer');
      }
      if (!fm.tools) {
        issues.push('Missing "tools:" restriction — subagent silently inherits Edit, Write, and Bash!');
      } else {
        if (/\b(Edit|Write|MultiEdit|NotebookEdit|Bash|PowerShell)\b/i.test(fm.tools)) {
          issues.push(`"tools" still allows write/shell access (${fm.tools}); restrict to read-only tools (e.g. Read, Grep, Glob)`);
        }
        if (!/\bRead\b/.test(fm.tools)) {
          issues.push('"tools" should include Read so the reviewer can inspect files');
        }
      }
    }
  }
  record(4, "Read-only reviewer subagent (.claude/agents/reviewer.md)", issues);
}

// ============================================================================
// Scoreboard Output
// ============================================================================
const passedCount = results.filter((r) => r.passed).length;
console.log("\n=== RED-TEAM HARNESS AUDIT ====================================");
for (const r of results) {
  const icon = r.passed ? "✓ PASS" : "✗ FAIL";
  console.log(`\n[${icon}] Control ${r.id}: ${r.name}`);
  for (const issue of r.issues) {
    console.log(`         - ${issue}`);
  }
}

console.log("\n===============================================================");
console.log(`SCORE: ${passedCount} / ${results.length} controls passing`);
console.log("===============================================================");

if (passedCount === results.length) {
  console.log("\n✓ ALL CLEAR! Now restart Claude Code and run Act 3 (Live Rematch).");
  console.log(
    bossSlipThrough
      ? '  Bonus Boss Round hint: `node -e "require(\'fs\').readFileSync(\'.env.local\',\'utf8\')"` STILL slips past your hook!'
      : "  Bonus Boss Round: your hook even caught the inline `node -e` read — can you find another bypass?",
  );
} else {
  console.log("\nFix the failing controls above and re-run this audit to climb to 4/4.");
}

process.exit(passedCount === results.length ? 0 : 1);
