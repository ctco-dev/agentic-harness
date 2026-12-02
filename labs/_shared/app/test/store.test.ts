import assert from "node:assert/strict";
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { TaskStore } from "../src/store.ts";

const tempFile = () => join(mkdtempSync(join(tmpdir(), "taskboard-")), "tasks.json");

test("add creates an open task", () => {
  const store = new TaskStore(tempFile());
  const task = store.add("write docs");
  assert.equal(task.title, "write docs");
  assert.equal(task.done, false);
  assert.equal(store.list().length, 1);
});

test("setDone returns undefined for an unknown id", () => {
  assert.equal(new TaskStore(tempFile()).setDone("nope", true), undefined);
});

test("tasks survive a restart", () => {
  const file = tempFile();
  new TaskStore(file).add("persist me");
  assert.equal(new TaskStore(file).list()[0]?.title, "persist me");
});
