# Product: taskboard

A tiny task-list service. Users create tasks, list them and mark them done. Data must survive restarts.

## Requirements

- `npm start` starts an HTTP server on `PORT` (default 3000).
- Tasks are stored as JSON in `DATA_FILE` (default `data/tasks.json`).
- A task is `{ "id": string, "title": string, "done": boolean }`; new tasks have `done: false`.

## Endpoints (JSON)

| Method and path | Behaviour |
|---|---|
| `GET /health` | `200` `{ "status": "ok" }` |
| `POST /tasks` | Body `{ "title": string }`. `201` + created task. `400` if title missing or blank. |
| `GET /tasks` | `200` + array of all tasks |
| `PATCH /tasks/:id` | Body `{ "done": boolean }`. `200` + updated task. `404` unknown id. `400` if `done` is not a boolean. |

## Out of scope

Authentication, deleting tasks, pagination, a UI, any runtime dependency.
