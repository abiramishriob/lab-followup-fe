# Reliability Design — U2 Import service (`u2-import-service`)

Inputs: `construction/u2-import-service/nfr-requirements/reliability-requirements.md` (reliability-requirements), `scalability-requirements.md`, `performance-requirements.md`, `tech-stack-decisions.md`, `construction/u2-import-service/functional-design/functional-spec.md` (functional-spec), `construction/u1-walking-skeleton/nfr-design/reliability-design.md` (U1's two-engine storage module and load transaction, unchanged), and the answers in `nfr-design-questions.md` (Q2, Q3, confirmed 2026-12-16).

## The extended load transaction (NFR3.7)

U1's shape (classify fully in memory, then one write-engine transaction) is unchanged; U2 extends what each phase does:

1. **Classify phase (read engine or no engine; no writes yet).** Upload validation (U1, unchanged) → `mode` check (security-design) → bulk match-lookup query (performance-design, Q1) → for each row: reject (BR8.5) or classify add/update (BR7.3) → compute `missing_information` (BR9.1–BR9.4) → decide that row's `contact_attempts`-derived LedgerEntry rows (BR7.5). Nothing is written to storage during this phase.
2. **Write phase (write engine, one `BEGIN IMMEDIATE` transaction, unchanged lock semantics from U1).**
   - `clear_existing`: one bulk `DELETE` of every Result, Mark and LedgerEntry, then the inserts below (BR7.2).
   - `add_on_top`: one bulk `INSERT` for added Results, one bulk `UPDATE` for matched Results (only the non-blank incoming fields, BR7.4), one bulk `DELETE` of file-seeded LedgerEntry rows for every row being stored (added or updated), then one bulk `INSERT` of the new file-seeded LedgerEntry rows (BR7.5).
   - Commit. As in U1, `synchronous=FULL` means the commit returns only after the data is on disk; only then does the route answer 200 with the LoadReport.

Any exception inside the write phase rolls the whole transaction back, leaving the data exactly as it was (BR8.6) — this is the same rollback mechanism U1 built, not a new one. A row rejected in the classify phase (BR8.5) never reaches the write phase as a failure; it simply is not one of the rows the write phase acts on, so it cannot trigger a rollback (NFR3.8).

## Unexpected failures

Unchanged from U1: the same `StorageError` wrapping, the same catch-all middleware, the same per-route 500 sentence from functional-spec's Errors table (`POST /results/load` → "The file could not be loaded. Nothing was changed."). U2 adds no new failure-handling layer.

## Add on top's durability (NFR3.9)

Because the write phase executes inside the same write-engine transaction and commit discipline as U1's replace, a committed `add_on_top` load (its added rows, updated rows, and replaced ledger entries) is durable across a restart exactly the way U1's NFR3.1 already guarantees — there is nothing mode-specific about durability.

## Concurrency and failure tests (extending U1's table)

| Test | How |
|------|-----|
| Second load (either mode) waits | Reuses U1's two-thread test shape, extended to run one `clear_existing` and one `add_on_top` load concurrently; the second still waits on the write lock |
| A rejected row never rolls back the load | A file with some blank-patient_id rows and some good rows; asserts 200 with the correct `rows_rejected` count and the good rows stored |
| A forced failure inside the write phase rolls back everything | Extends U1's busy-timeout test to an `add_on_top` load with a mix of adds and updates; asserts the pre-load stored state is exactly restored |
| Match computed at classify time stays correct at commit time | A test that starts an `add_on_top` load, blocks it after the classify phase (test hook), confirms no other write can proceed (the write lock is not yet held, but no second load's write phase can run until the first's does), then releases it and checks the match it computed is still the one applied |

## Everything else

Unchanged from U1: start-up checks, front-end failure handling (no front-end change in U2), stable order (U2 does not touch worklist ordering), and `GET /health`.
