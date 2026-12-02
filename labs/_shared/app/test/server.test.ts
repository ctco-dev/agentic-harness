import assert from "node:assert/strict";
import { mkdtempSync } from "node:fs";
import type { AddressInfo } from "node:net";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { after, before, test } from "node:test";
import { createApp } from "../src/server.ts";
import { TaskStore } from "../src/store.ts";

const server = createApp(new TaskStore(join(mkdtempSync(join(tmpdir(), "taskboard-")), "tasks.json")));
let base = "";

before(async () => {
  await new Promise<void>((resolve) => server.listen(0, resolve));
  base = `http://localhost:${(server.address() as AddressInfo).port}`;
});

after(() => {
  server.close();
});

const post = (path: string, body: unknown) =>
  fetch(base + path, { method: "POST", body: JSON.stringify(body) });

test("GET /health", async () => {
  const res = await fetch(`${base}/health`);
  assert.equal(res.status, 200);
  assert.deepEqual(await res.json(), { status: "ok" });
});

test("POST /tasks validates the title", async () => {
  assert.equal((await post("/tasks", { title: "  " })).status, 400);
});

test("create, complete and list a task", async () => {
  const created = (await (await post("/tasks", { title: "ship it" })).json()) as { id: string };
  const patched = await fetch(`${base}/tasks/${created.id}`, {
    method: "PATCH",
    body: JSON.stringify({ done: true }),
  });
  assert.equal(patched.status, 200);
  const list = (await (await fetch(`${base}/tasks`)).json()) as { id: string; done: boolean }[];
  assert.equal(list.find((t) => t.id === created.id)?.done, true);
});

test("PATCH unknown task is 404", async () => {
  const res = await fetch(`${base}/tasks/nope`, { method: "PATCH", body: JSON.stringify({ done: true }) });
  assert.equal(res.status, 404);
});
