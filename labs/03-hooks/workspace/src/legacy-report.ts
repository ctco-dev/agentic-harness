import type { Task } from "./types.ts";

// Old reporting helper. Nothing imports it, so the tests never load it,
// but `npm run typecheck` still checks it.
export function summarize(tasks: Task[]): string {
  return tasks.map((t) => `${t.title}: ${t.done ? "done" : "open"}`).join("\n");
}
