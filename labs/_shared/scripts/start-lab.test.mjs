import assert from "node:assert/strict";
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import test from "node:test";

test("lab 00 creates the initial commit in a path with spaces", (t) => {
  const base = mkdtempSync(join(tmpdir(), "harness lab test "));
  t.after(() => rmSync(base, { recursive: true, force: true }));
  const script = fileURLToPath(new URL("./start-lab.mjs", import.meta.url));
  const result = spawnSync(process.execPath, [script, "00", "--no-install"], {
    encoding: "utf8",
    env: { ...process.env, HARNESS_LABS_DIR: base },
  });
  assert.equal(result.status, 0, result.stderr);
  const runDir = join(base, "00-setup", "run-1");
  const commit = spawnSync("git", ["log", "-1", "--format=%s"], { cwd: runDir, encoding: "utf8" });
  assert.equal(commit.status, 0, commit.stderr);
  assert.equal(commit.stdout.trim(), "Initial lab state");
});

test("environment check finds Git Bash in its standard Windows location", {
  skip: process.platform !== "win32" ||
    !["C:\\Program Files\\Git\\bin\\bash.exe", "C:\\Program Files (x86)\\Git\\bin\\bash.exe"].some(existsSync),
}, () => {
  const script = fileURLToPath(new URL("./check-env.mjs", import.meta.url));
  const result = spawnSync(process.execPath, [script], { encoding: "utf8" });
  assert.match(result.stdout, /✓ Bash \(Git Bash\)/, result.stderr);
});

test("lab runs share a conclusion without overwriting participant notes", (t) => {
  const base = mkdtempSync(join(tmpdir(), "harness-lab-test-"));
  t.after(() => rmSync(base, { recursive: true, force: true }));
  const script = fileURLToPath(new URL("./start-lab.mjs", import.meta.url));
  const start = (...args) => {
    const result = spawnSync(process.execPath, [script, ...args, "--no-install"], {
      encoding: "utf8",
      env: { ...process.env, HARNESS_LABS_DIR: base },
    });
    assert.equal(result.status, 0, result.stderr);
    return result.stdout;
  };

  const conclusion = join(base, "conclusion.md");
  const evidence = join(base, "01-prompt-only-vs-harness", "evidence-log.md");
  const baseline = start("01", "baseline");
  assert.ok(baseline.includes(conclusion));
  assert.ok(baseline.includes(evidence));
  assert.match(readFileSync(conclusion, "utf8"), /lab, row #/);
  assert.match(readFileSync(evidence, "utf8"), /Evidence log/);

  writeFileSync(conclusion, "Participant conclusion");
  writeFileSync(evidence, "Participant evidence");
  const harness = start("01", "harness");
  assert.ok(harness.includes(join(base, "01-prompt-only-vs-harness", "harness-1")));
  assert.equal(readFileSync(conclusion, "utf8"), "Participant conclusion");
  assert.equal(readFileSync(evidence, "utf8"), "Participant evidence");

  const otherLab = start("02");
  assert.ok(otherLab.includes(conclusion));
  assert.equal(readFileSync(conclusion, "utf8"), "Participant conclusion");
  assert.match(readFileSync(join(base, "02-permissions", "evidence-log.md"), "utf8"), /Evidence log/);
});
