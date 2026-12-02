# Architecture: taskboard

Keep it small. Suggested layout (adjust only with a reason, and record the reason in `progress.md`):

```
src/
  types.ts    Task interface
  store.ts    TaskStore: in-memory list + load/save to DATA_FILE (synchronous fs is fine)
  server.ts   createApp(store): node:http server, routing, JSON parsing, status codes
  index.ts    reads PORT / DATA_FILE, wires store + server, calls listen
test/
  store.test.ts, server.test.ts   (node:test; the server test listens on port 0)
```

## Decisions

- **No frameworks.** `node:http` is enough for four routes.
- **Persistence on every write.** Simple and restart-safe; this is not a performance exercise.
- **Server factory.** `createApp(store)` returns a server without listening, so tests can bind port 0.
- **Config from the environment only** (`PORT`, `DATA_FILE`), with the defaults in `docs/PRODUCT.md`.

## Pitfalls

- Create the parent directory of `DATA_FILE` before writing.
- `PATCH` for an unknown id is `404`, and a non-boolean `done` is `400`: check both.
- `npm start` runs through `tsx`; the server must listen on `PORT`, or health checks will fail even though "it compiles".
