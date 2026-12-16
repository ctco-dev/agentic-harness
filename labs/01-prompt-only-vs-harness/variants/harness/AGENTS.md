# AGENTS.md

Rules for any coding agent working in this repository.

## Project

`taskboard`: a small task-list HTTP service. TypeScript on Node.js, `node:http` only, no runtime dependencies.
Product requirements: `docs/PRODUCT.md`. Design: `docs/ARCHITECTURE.md`. The original request: `task-prompt.md`.

## Commands

| Purpose | Command |
|---|---|
| Install + verify everything | `./init.sh` |
| Start the server | `npm start` (honours `PORT`, `DATA_FILE`) |
| Tests | `npm test` |
| Types | `npm run typecheck` |

Do not edit the `scripts` in `package.json`.

## Start of every session

1. Read `progress.md` and `feature_list.json`.
2. Run `./init.sh`. If it fails, fix that first; do not build on a broken baseline.
3. Pick **one** feature whose status is not `passing`.

## Working rules

- Work on one feature at a time. Do not start the next until the current one has evidence.
- Keep changes inside this repository. Do not add dependencies.
- Write tests for each feature in `test/*.test.ts`.

## Definition of done (for a feature)

A feature is `passing` only when ALL are true:

1. `npm run typecheck` and `npm test` succeed.
2. You started the real server with `npm start` and observed the behaviour with `curl`.
3. You recorded the command and its result in `feature_list.json` (`evidence`, `testedAt`).

Never report the task as complete while any feature is not `passing`, or without having run `./init.sh` at the end.

## End of every session

Update `progress.md` (what was done, what is next, anything broken) and leave the repository in a state where `./init.sh` succeeds.
