# Task: extend taskboard

Do the steps **in order, one at a time**. Each step needs tests (`npm test`) and a clean `npm run typecheck` before it counts as done.

1. `GET /tasks/:id` returns one task (`404` if unknown).
2. `POST /tasks` accepts an optional `priority`: `"low" | "normal" | "high"` (default `"normal"`, `400` for anything else). Tasks store and return it.
3. `GET /tasks?done=true` and `GET /tasks?done=false` filter the list. Any other value is `400`.
4. `DELETE /tasks/:id` removes a task (`204`, or `404` if unknown). The removal must survive a restart.
5. Create `docs/API.md` documenting every endpoint with status codes and a `curl` example.
