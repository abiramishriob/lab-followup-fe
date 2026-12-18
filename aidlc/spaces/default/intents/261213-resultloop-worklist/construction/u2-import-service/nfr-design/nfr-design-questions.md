# NFR Design Questions — U2 Import service (`u2-import-service`)

Inputs: `construction/u2-import-service/nfr-requirements/` (all seven documents), `construction/u2-import-service/functional-design/functional-spec.md` (functional-spec), `construction/u2-import-service/functional-design/rules.md` (rules BR7–BR10), `construction/u1-walking-skeleton/nfr-design/` (U1's design, which U2 extends: the Loader service, the two-engine storage module, the JSON-lines logging field allow-list), and `construction/u1-walking-skeleton/functional-design/entities.md`.

U1's design already fixed the shape this extends: one Loader service reading a whole file into memory before any write, one write-engine transaction per load (`BEGIN IMMEDIATE`), and a fixed field allow-list for the JSON log line. These questions cover only how U2's own behaviour — the duplicate-match lookup, row updates, and ledger-entry replacement — fits into that shape.

Write your choice after each `[Answer]:` tag (a letter, or your own words for X).

## Q1. [Back-end developer] How the duplicate-match lookup runs at scale

BR7.3's match (patient_id, test_type, date_ordered, lab) now runs for every row in `add_on_top`, backed by the composite index from nfr-requirements. At the 5,000-row upper bound, should the Loader look each row up one at a time, or load candidate matches in bulk first?

A. One indexed `SELECT` per row, inside the same read-then-classify phase U1 already uses before any write; the index keeps each lookup fast enough (nfr-requirements NFR2.9) without a bulk-fetch step adding its own memory cost
B. One bulk query that loads every stored Result whose (patient_id, test_type, date_ordered, lab) could possibly match the file's rows, held in memory as a lookup table, so the per-row match is an in-memory dictionary lookup instead of 5,000 separate queries
X. Other (please specify)

[Answer]: B

## Q2. [Back-end developer] Where matching and ledger-replacement logic lives

U1's Loader service reads, checks and bands every row, then hands the finished rows to the storage module in one call. U2 adds matching (BR7.3), field-level merge (BR7.4) and ledger-entry replacement (BR7.5) to that same per-row work.

A. Extend the existing Loader service with this logic; it is still one read-classify-write pipeline, now with three row outcomes (add, update, reject) instead of one path, and ledger-entry replacement decided alongside each row's classification
B. Add a new sibling service ("Import matcher") that the Loader calls per row, isolating the match/merge/ledger logic from U1's parsing and banding code
X. Other (please specify)

[Answer]: A

## Q3. [Back-end developer] Transaction structure for a load with updates

U1's load is two phases: classify everything in memory, then one write-engine transaction does the storage. BR8.6 keeps that shape for U2 ("parsing and classifying rows happen first, storing every row happens together").

A. Keep the same two-phase shape: Q1's match lookup (bulk or per-row) happens during the read/classify phase, before the write-engine transaction opens; the transaction itself only executes the already-decided inserts, updates and ledger changes
B. Move the match lookup inside the write-engine transaction itself, so matching sees a fully consistent snapshot at write time rather than at classify time
X. Other (please specify)

[Answer]: A

## Consolidated Summary Confirmation

- Match lookup: a bulk query loads every stored Result that could match the file's rows into an in-memory lookup table, so the per-row match is a dictionary lookup, not 5,000 separate queries.
- Logic placement: the existing Loader service is extended with matching, merge and ledger-replacement logic, still one read-classify-write pipeline.
- Transaction shape: unchanged from U1 — classify everything (including the match lookup) before the write-engine transaction opens; the transaction only executes the decided writes.

Does this all look correct before I generate the artifacts?

- Looks correct
- Request changes

[Answer]: Looks correct
