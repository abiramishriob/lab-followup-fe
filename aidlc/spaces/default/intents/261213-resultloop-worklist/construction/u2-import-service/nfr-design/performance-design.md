# Performance Design — U2 Import service (`u2-import-service`)

Inputs: `construction/u2-import-service/nfr-requirements/performance-requirements.md` (performance-requirements), `scalability-requirements.md`, `tech-stack-decisions.md`, `construction/u2-import-service/functional-design/functional-spec.md` (functional-spec), `construction/u1-walking-skeleton/nfr-design/performance-design.md` (U1's one-pass loader and ordering index), and the answers in `nfr-design-questions.md` (Q1, confirmed 2026-12-16).

## Budgets

| ID | Budget (local) | Where the time goes | Design |
|----|----------------|---------------------|--------|
| NFR2.7 | `clear_existing` load: 300 rows under 1 s, 5,000 rows under 5 s | Same as U1's replace path | Unchanged from U1: one pass, one bulk delete, one bulk insert |
| NFR2.8 | `add_on_top` load: 300 rows under 1 s, 5,000 rows under 5 s, worst case every row matches | Upload, parse, bulk match-lookup, classify, one bulk write | One extra pass over stored data for the bulk match query (Q1), then the same one-pass classify-and-write shape as U1 |
| NFR2.9 | Match lookup under 5 ms per row at 5,000 rows | One bulk `SELECT` plus in-memory dictionary lookups | Q1's bulk fetch, keyed by the composite index |

## Back-end design

- **Bulk match lookup (Q1).** Before classifying rows, the Loader runs one `SELECT patient_id, test_type, date_ordered, lab, result_id FROM results WHERE (patient_id, test_type, date_ordered, lab) IN (<the file's distinct tuples>)` against the composite index from tech-stack-decisions, and builds an in-memory `dict[(patient_id, test_type, date_ordered, lab), result_id]`. This keeps the match a dictionary lookup per row (O(1) after the one query) instead of 5,000 separate round trips, while staying inside U1's "read everything before writing" shape.
  - The `IN` tuple list is built from the file's own rows (at most 5,000 tuples), so the query itself stays inside memory and time budgets; SQLite's parameter limit (999 by default) is handled by chunking the `IN` clause into batches of 200 tuples (4 bound parameters per tuple × 200 = 800, safely under 999), unioned in Python.
- **One pass, now with a lookup step.** The Loader still makes one pass over the file's rows: for each row, trim/validate (BR8.5), look up the match dictionary (BR7.3), compute the missing-information flags (BR9.1–BR9.4), and decide the row's outcome (add / update / reject). No second pass over the file.
- **One bulk write.** Storage still executes one bulk operation per outcome type inside the single write transaction (reliability-design): one bulk `INSERT` for added rows, one bulk `UPDATE` (or per-row `UPDATE ... WHERE result_id = ?` executed as one `executemany`) for matched rows, one bulk `DELETE ... WHERE source = 'file' AND result_id IN (...)` followed by one bulk `INSERT` for the replaced ledger entries (BR7.5). No per-row commits.
- **clear_existing is unchanged from U1's replace**: one bulk `DELETE` across Result, Mark and LedgerEntry, then one bulk `INSERT`, inside the same transaction shape.
- **Connections, routes.** Unchanged from U1: the same two-engine storage module (reliability-design) and synchronous `def` routes in FastAPI's thread pool.

## Caching

None, unchanged from U1. The bulk match-lookup table is built fresh per load from the file's own distinct tuples — it is not a cache across requests, so there is no staleness to manage.

## Front-end design

Unchanged from U1: no front-end change in U2 (the Load page's mode selector and confirmation dialog belong to U5).

## How the budgets are measured

| ID | Method |
|----|--------|
| NFR2.7 | Back-end pytest timing a 300-row and a 5,000-row `clear_existing` load (reusing U1's test shape) |
| NFR2.8 | Back-end pytest timing a 300-row and a 5,000-row `add_on_top` load against a table pre-populated so every row matches (the worst case) |
| NFR2.9 | Back-end pytest measuring the bulk match query's wall time at 5,000 tuples, divided by row count, asserting under 5 ms/row; a second run with the index dropped documents the regression it prevents |
