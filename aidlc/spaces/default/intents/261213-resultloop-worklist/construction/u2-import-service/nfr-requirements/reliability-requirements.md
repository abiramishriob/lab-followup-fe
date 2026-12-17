# Reliability Requirements — U2 Import service (`u2-import-service`)

Inputs: `construction/u2-import-service/functional-design/functional-spec.md` (functional-spec), `construction/u2-import-service/functional-design/rules.md` (rules BR7.2, BR8.5–BR8.7), `construction/u1-walking-skeleton/nfr-requirements/reliability-requirements.md` (U1's durability and all-or-nothing requirements), and the answers in `nfr-requirements-questions.md` (Q4, confirmed 2026-12-16).

## Availability

Unchanged from U1: no availability target locally; the demo environment's target comes with U9.

## Requirements

| ID | Requirement | Target | Check |
|----|-------------|--------|-------|
| NFR3.7 | A load is one transaction whatever its mode (BR8.6): `clear_existing`'s deletions, every added/updated Result, and every created/deleted LedgerEntry commit together or not at all. An unexpected failure mid-transaction leaves the data exactly as it was before the load. | 0 half-applied loads, either mode | Back-end test that forces a storage failure mid-transaction for each mode |
| NFR3.8 | A row rejected for a blank patient_id (BR8.5) is a normal outcome, never a rollback trigger; the rest of the file's rows still store. | A file with some rejected rows still succeeds for the rest | Back-end test with a mixed file, some blank patient_id rows, confirming the load reports success with the correct rejected count |
| NFR3.9 | `add_on_top`'s stored-data growth survives a back-end restart the same way U1's results already do (U1's NFR3.1): a committed load's matches and updates are durable. | 0 accepted add_on_top loads lost across a restart | Back-end test: load twice (new, then matching), restart, read the worklist and ledger |
| NFR3.10 | Loads stay serialised one at a time under both modes (NFR3.5, extended by Q4); a match computed in `add_on_top` is never invalidated by another load committing in between, because none can. | 0 interleaved loads across any mix of modes | Back-end test firing a `clear_existing` and an `add_on_top` load at once |

## Recovery

Unchanged from U1: a back-end restart or a missing database file are handled exactly as U1's reliability-requirements.md describes. U2 adds no new recovery path; `add_on_top`'s growing table is recovered the same way U1's results are (NFR3.1).
