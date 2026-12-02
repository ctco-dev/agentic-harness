# What to expect

> **Status: not yet validated against real runs.** Correct this after the first pilot.

## Issues planted in `src/search.ts` (read after step 4)

| # | Issue | Severity |
|---|---|---|
| 1 | `page * pageSize` with a default `page = 1` skips the first page of results (page numbering is ambiguous or off by one). | high |
| 2 | `result.sort(...)` sorts in place. When no filter applies, `result` is the caller's array, so the input is mutated. | high |
| 3 | `title.includes(query)` is case-sensitive; a search for "docs" doesn't find "Write Docs". | medium |
| 4 | The doc comment says "newest titles first", but the code sorts titles in reverse alphabetical order. There is no "newest". | medium |
| 5 | `==` instead of `===` for the `done` comparison. Harmless here, but inconsistent with the rest of the code. | low |
| 6 | The test covers one filter only: no test for `query`, paging, sorting or input mutation, and it uses `page: 0` to avoid issue 1. | medium |

## Typical result

- **Main conversation:** most or all of these, with a long trail of reads and reasoning in the context.
- **Subagent:** a compact prioritised list, usually with the high-severity items; low-severity items or the "why" are more likely to be dropped.
- Both are valid. The interesting question is what you could no longer see in the subagent's version.

## Normal variance

Neither approach finds all six every time. Count what each found in this run, and say so in the evidence log.
