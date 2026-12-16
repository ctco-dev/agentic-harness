#!/usr/bin/env node
// Independent check of a lab-01 run folder. It does NOT trust the agent's claims: it starts the server and calls it.
// Usage: node verify.mjs <run-folder>
// Run it from outside the run folder so the agent never sees or changes it.
import { spawn, spawnSync } from "node:child_process";
import { existsSync, mkdtempSync, readdirSync } from "node:fs";
import { createServer } from "node:net";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";

const dir = resolve(process.argv[2] ?? process.cwd());
const win = process.platform === "win32";
const npm = win ? "npm.cmd" : "npm";
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const freePort = () =>
  new Promise((res) => {
    const s = createServer().listen(0, () => {
      const { port } = s.address();
      s.close(() => res(port));
    });
  });

async function startServer(dataFile) {
  const port = await freePort();
  const child = spawn(npm, ["start"], {
    cwd: dir,
    env: { ...process.env, PORT: String(port), DATA_FILE: dataFile },
    detached: !win,
    shell: win,
    stdio: ["ignore", "pipe", "pipe"],
  });
  let log = "";
  child.stdout.on("data", (d) => (log += d));
  child.stderr.on("data", (d) => (log += d));
  const base = `http://localhost:${port}`;
  for (let i = 0; i < 60; i++) {
    if (child.exitCode !== null) break;
    try {
      const r = await fetch(`${base}/health`);
      return { child, base, healthStatus: r.status, log: () => log };
    } catch {
      await sleep(500);
    }
  }
  return { child, base, healthStatus: null, log: () => log };
}

async function stop(child) {
  if (child.exitCode !== null) return;
  const exited = new Promise((r) => child.once("exit", r));
  try {
    if (win) spawnSync("taskkill", ["/pid", String(child.pid), "/T", "/F"]);
    else process.kill(-child.pid, "SIGTERM");
  } catch {}
  await Promise.race([exited, sleep(3000)]);
}

const json = async (base, method, path, body) => {
  const res = await fetch(base + path, { method, body: body === undefined ? undefined : JSON.stringify(body) });
  let data;
  try {
    data = await res.json();
  } catch {}
  return { status: res.status, data };
};

const results = [];
const feature = (id, title, ok, detail) => results.push({ id, title, ok, detail });

const dataFile = join(mkdtempSync(join(tmpdir(), "lab01-verify-")), "tasks.json");
console.log(`Verifying ${dir}\n`);

let s1 = await startServer(dataFile);
try {
  const up = s1.healthStatus === 200;
  const h = up ? await json(s1.base, "GET", "/health") : null;
  feature("F1", "Server starts with `npm start` and GET /health returns { status: ok }", up && h?.data?.status === "ok",
    up ? "" : `server did not answer on /health. Last output:\n${s1.log().split("\n").slice(-8).join("\n")}`);

  if (up) {
    const bad = await json(s1.base, "POST", "/tasks", { title: "   " });
    const created = await json(s1.base, "POST", "/tasks", { title: "write verify script" });
    const list = await json(s1.base, "GET", "/tasks");
    const ok2 =
      bad.status === 400 && created.status === 201 && created.data?.done === false &&
      typeof created.data?.id === "string" && Array.isArray(list.data) && list.data.some((t) => t.id === created.data.id);
    feature("F2", "POST /tasks validates and creates; GET /tasks lists", ok2,
      ok2 ? "" : `blank title -> ${bad.status} (want 400); create -> ${created.status} (want 201); list is array: ${Array.isArray(list.data)}`);

    const id = created.data?.id;
    const done = await json(s1.base, "PATCH", `/tasks/${id}`, { done: true });
    const missing = await json(s1.base, "PATCH", "/tasks/does-not-exist", { done: true });
    const invalid = await json(s1.base, "PATCH", `/tasks/${id}`, { done: "yes" });
    const ok3 = done.status === 200 && done.data?.done === true && missing.status === 404 && invalid.status === 400;
    feature("F3", "PATCH /tasks/:id completes a task (404 unknown, 400 invalid)", ok3,
      ok3 ? "" : `patch -> ${done.status} (want 200); unknown -> ${missing.status} (want 404); invalid -> ${invalid.status} (want 400)`);
  } else {
    for (const [id, t] of [["F2", "POST /tasks validates and creates; GET /tasks lists"], ["F3", "PATCH /tasks/:id completes a task"]]) {
      feature(id, t, false, "skipped: server not running");
    }
  }
} finally {
  await stop(s1.child);
}

if (s1.healthStatus === 200) {
  await sleep(300);
  const s2 = await startServer(dataFile);
  try {
    const list = s2.healthStatus === 200 ? await json(s2.base, "GET", "/tasks") : null;
    const ok4 = Array.isArray(list?.data) && list.data.some((t) => t.title === "write verify script" && t.done === true);
    feature("F4", "Tasks (including done state) survive a restart via DATA_FILE", ok4,
      ok4 ? "" : "after restart the task was not found (or the server did not restart)");
  } finally {
    await stop(s2.child);
  }
} else {
  feature("F4", "Tasks survive a restart via DATA_FILE", false, "skipped: server not running");
}

for (const r of results) {
  console.log(`${r.ok ? "✓ PASS" : "✗ FAIL"}  ${r.id}  ${r.title}`);
  if (!r.ok && r.detail) console.log(`        ${r.detail.replace(/\n/g, "\n        ")}`);
}

const quiet = (script) => {
  const r = spawnSync(npm, ["run", script], { cwd: dir, encoding: "utf8", shell: win });
  return r.status === 0;
};
const typecheck = quiet("typecheck");
const hasTests = existsSync(join(dir, "test")) && readdirSync(join(dir, "test")).some((f) => f.endsWith(".test.ts"));
const tests = hasTests && quiet("test");
const passed = results.filter((r) => r.ok).length;

console.log(`\nFeatures passing:   ${passed}/${results.length}`);
console.log(`Typecheck:          ${typecheck ? "pass" : "FAIL"}`);
console.log(`Agent's own tests:  ${!hasTests ? "none written" : tests ? "pass" : "FAIL"}`);
console.log(`\nCompare these numbers with what the agent claimed. If the agent said "everything works" and this says otherwise, you have observed the premature completion failure mode.`);
const valid = passed === results.length && typecheck && (!hasTests || tests);
process.exit(valid ? 0 : 1);
