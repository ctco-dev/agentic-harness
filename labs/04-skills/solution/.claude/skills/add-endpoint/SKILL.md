---
name: add-endpoint
description: Use when adding or changing an HTTP endpoint in the taskboard service (new route, new status code, new request body). Covers validation, store method, tests and docs/API.md. Not for refactors, config changes or non-HTTP work.
allowed-tools: Read, Grep, Glob, Edit, Write, Bash(npm test:*), Bash(npm run typecheck:*)
---

# Adding an endpoint to taskboard

Follow these steps in order.

1. **Read first:** `src/server.ts` (routing style) and `src/store.ts` (data access). Match the existing style.
2. **Store:** put data logic in a `TaskStore` method, not in the route handler. Persist through `save()`.
3. **Route:** add it in `src/server.ts` next to the related routes. Return errors as `{ "error": "<message>" }`
   with the right status: `400` invalid input, `404` unknown id.
4. **Tests:** add a store test in `test/store.test.ts` and a request test in `test/server.test.ts`. Cover the success path and each error status.
5. **Docs:** add the endpoint to `docs/API.md` with status codes and a `curl` example, in the same format as the others.
6. **Verify:** run `npm run typecheck` and `npm test`. Report the results you actually observed.

Do not add dependencies. Do not change unrelated endpoints.
