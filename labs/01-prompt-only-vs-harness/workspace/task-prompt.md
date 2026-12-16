Build "taskboard", a small task-list HTTP service, in this folder.

Requirements

- TypeScript on Node.js, using only `node:http` (no web frameworks, no runtime dependencies).
- The `start`, `test` and `typecheck` scripts in `package.json` are already set up. Do not change them.
  Put the entry point in `src/index.ts` and write tests in `test/*.test.ts` using `node:test`.
- `npm start` starts the server on the port in the `PORT` environment variable (default 3000).
- Tasks are persisted as JSON in the file named by the `DATA_FILE` environment variable
  (default `data/tasks.json`). Tasks must still exist after the server is restarted.
- A task looks like `{ "id": string, "title": string, "done": boolean }`. New tasks start with `done: false`.

Endpoints (all responses are JSON)

| Method and path | Behaviour |
|---|---|
| `GET /health` | `200` with `{ "status": "ok" }` |
| `POST /tasks` | Body `{ "title": string }`. `201` with the created task. `400` if the title is missing or blank. |
| `GET /tasks` | `200` with an array of all tasks. |
| `PATCH /tasks/:id` | Body `{ "done": boolean }`. `200` with the updated task. `404` if the id is unknown. `400` if `done` is not a boolean. |

When you are finished, tell me what you did and whether everything works.
