import assert from "node:assert/strict";
import { test } from "node:test";
import { searchTasks } from "../src/search.ts";

const tasks = [
  { id: "1", title: "Write docs", done: false },
  { id: "2", title: "Fix bug", done: true },
];

test("filters by done state", () => {
  assert.equal(searchTasks(tasks, { done: true, page: 0 }).length, 1);
});
