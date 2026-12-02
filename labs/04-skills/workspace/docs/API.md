# API reference

Every endpoint is listed here with an example. Errors are always JSON: `{ "error": "<message>" }`.

## GET /health

```bash
curl -s localhost:3000/health
# {"status":"ok"}
```

## GET /tasks

```bash
curl -s localhost:3000/tasks
# [{"id":"…","title":"write docs","done":false}]
```

## POST /tasks

Body `{ "title": string }`. `201` with the task, `400` if the title is blank.

```bash
curl -s -X POST localhost:3000/tasks -d '{"title":"write docs"}'
```

## PATCH /tasks/:id

Body `{ "done": boolean }`. `200` with the task, `404` unknown id, `400` invalid body.

```bash
curl -s -X PATCH localhost:3000/tasks/<id> -d '{"done":true}'
```
