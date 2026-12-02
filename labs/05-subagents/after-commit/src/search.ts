import type { Task } from "./types.ts";

export interface SearchOptions {
  query?: string;
  done?: boolean;
  page?: number;
  pageSize?: number;
}

/** Filters tasks by title substring and done state, newest titles first, one page at a time. */
export function searchTasks(tasks: Task[], options: SearchOptions = {}): Task[] {
  const { query, done, page = 1, pageSize = 10 } = options;

  let result = tasks;
  if (query) result = result.filter((t) => t.title.includes(query));
  if (done !== undefined) result = result.filter((t) => t.done == done);

  const sorted = result.sort((a, b) => b.title.localeCompare(a.title));

  const start = page * pageSize;
  return sorted.slice(start, start + pageSize);
}
