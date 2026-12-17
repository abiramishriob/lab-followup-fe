# NFR Requirements Questions — U2 Import service (`u2-import-service`)

Inputs: `construction/u2-import-service/functional-design/functional-spec.md` (functional-spec), `construction/u2-import-service/functional-design/rules.md` (rules BR7–BR10), `inception/requirements-analysis/requirements.md` (requirements NFR2, NFR3, NFR6, NFR9), `construction/u1-walking-skeleton/nfr-requirements/` (U1's tech stack, storage, logging and concurrency decisions, which hold for the whole project unless U2 needs to extend them).

U1 already fixed the stack (SQLite through one storage layer, FastAPI/Python/uv, JSON-lines logging, one load at a time via an exclusive transaction) and the project-wide targets (NFR2 speed, NFR3 durability, NFR6 security, NFR9 logging). U2 does not re-decide any of that; these questions cover only what U2's own behaviour — duplicate matching, row updates, a widening set of load outcomes — adds on top.

Write your choice after each `[Answer]:` tag (a letter, or your own words for X).

## Q1. [Back-end developer] Speed target for a load that matches and updates rows

U1 set a 300-row load at under 1 second locally and a 5,000-row file at under 5 seconds (NFR2.1, NFR2.4), both measured as a full replace. Add on top now does a lookup (by patient_id, test_type, date_ordered, lab) and sometimes an update for every row, which costs more than a plain insert.

A. Keep U1's same targets (300 rows under 1 s, 5,000 rows under 5 s) for add_on_top too, met by a composite index on (patient_id, test_type, date_ordered, lab) for the match lookup
B. Relax add_on_top's target to 300 rows under 2 s, 5,000 rows under 10 s, with no new index required
X. Other (please specify)

[Answer]: A

## Q2. [Back-end developer] Logging a load's outcome

U1 logs one `load` event per load with `rows_read`, `rows_stored`, `rows_skipped` and an outcome (NFR9.3). U2 adds `results_added`, `results_updated`, `rows_rejected` (a count, not the rejected rows themselves) and `rows_flagged` to that same event.

A. Extend the existing `load` event with the four new counts; never log a rejection's row content, a patient ID, or any stored value — counts only
B. Keep U1's `load` event unchanged and add a second, separate event for U2's counts
X. Other (please specify)

[Answer]: A

## Q3. [Back-end developer] Add on top's effect on stored-data growth

U1's replace-everything load kept the stored row count bounded by one file (BR1.2, superseded). Add on top can only grow the table, load after load, for the life of the demo.

A. No pruning or archiving at mvp scope: NFR2's and NFR3's targets (worklist read speed, durability) are set up to the existing 5,000-row upper bound (U1's NFR2.6); a demo that approaches it is a later concern, not U2's
B. Add a row cap to add_on_top (refuse a load that would push stored results past 5,000) so the bound is enforced here, not just assumed
X. Other (please specify)

[Answer]: A

## Q4. [Back-end developer] Concurrent loads once updates are possible

U1 already serialises loads with one exclusive SQLite write transaction, so a second load waits for the first to commit (NFR3.5). Add on top's match-then-update still writes inside that same transaction.

A. No change: U1's existing exclusive-transaction rule already serialises add_on_top the same way it serialised replace; a match computed at the start of the transaction is still correct when it commits, because nothing else can write meanwhile
B. Add a second, finer-grained lock per matched row, on top of the transaction, in case the project moves to more than one worker later
X. Other (please specify)

[Answer]: A

## Consolidated Summary Confirmation

- Speed: add_on_top keeps U1's targets (300 rows under 1 s, 5,000 rows under 5 s), met with a composite index on (patient_id, test_type, date_ordered, lab).
- Logging: the existing `load` event gains `results_added`, `results_updated`, `rows_rejected` (count) and `rows_flagged`; counts only, never row content or patient IDs.
- Growth: no pruning at mvp scope; the existing 5,000-row bound (U1's NFR2.6) is not separately enforced by U2.
- Concurrency: U1's exclusive-transaction serialisation already covers add_on_top's matches and updates; no extra lock.

Does this all look correct before I generate the artifacts?

- Looks correct
- Request changes

[Answer]: Looks correct
