import assert from "node:assert/strict";
import { mkdtempSync } from "node:fs";
import type { AddressInfo } from "node:net";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { after, before, test } from "node:test";
import { createApp } from "../src/server.ts";
import { TaskStore } from "../src/store.ts";

const server = createApp(new TaskStore(join(mkdtempSync(join(tmpdir(), "taskboard-filter-")), "tasks.json")));
let base = "";

before(async () => {
  await new Promise<void>((resolve) => server.listen(0, resolve));
  base = `http://localhost:${(server.address() as AddressInfo).port}`;
});

after(() => {
  server.close();
});

test("GET /tasks?done=true returns only completed tasks", async () => {
  const first = (await (
    await fetch(`${base}/tasks`, { method: "POST", body: JSON.stringify({ title: "finished task" }) })
  ).json()) as { id: string };
  await fetch(`${base}/tasks`, { method: "POST", body: JSON.stringify({ title: "open task" }) });
  await fetch(`${base}/tasks/${first.id}`, { method: "PATCH", body: JSON.stringify({ done: true }) });

  const res = await fetch(`${base}/tasks?done=true`);
  assert.equal(res.status, 200);
  const items = (await res.json()) as { id: string; done: boolean }[];
  assert.equal(items.length, 1);
  assert.equal(items[0]?.id, first.id);
});
