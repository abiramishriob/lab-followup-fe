# Scalability Design — U2 Import service (`u2-import-service`)

Inputs: `construction/u2-import-service/nfr-requirements/scalability-requirements.md` (scalability-requirements), `reliability-requirements.md`, `tech-stack-decisions.md`, `construction/u2-import-service/functional-design/functional-spec.md` (functional-spec), `construction/u1-walking-skeleton/nfr-design/scalability-design.md` (U1's one-worker, one-lock design), and the answers in `nfr-design-questions.md` (Q1, Q3, confirmed 2026-12-16).

## Scaling architecture

Unchanged from U1: one Uvicorn worker, synchronous `def` routes in the thread pool, no state kept between requests, no load balancing or auto-scaling designed for.

## Add on top's growth (NFR2.10)

| Concern | Design |
|---------|--------|
| Stored rows | Grows across loads under `add_on_top`; not capped by U2 (nfr-requirements Q3) |
| Memory per load | The bulk match-lookup table (Q1) holds at most one entry per distinct (patient_id, test_type, date_ordered, lab) tuple in the *file*, not the whole stored table — so its size is bounded by the file's row count (≤5,000), not by how large stored data has grown |
| Worklist read | Unaffected by U2; stays inside U1's NFR2.2/NFR2.6 up to the 5,000-row bound (performance-design, unchanged) |

The bulk lookup query itself (`WHERE (...) IN (<file's tuples>)`) is bounded by the file's size, not the stored table's size, so stored-data growth under repeated `add_on_top` loads does not make a later load's match step slower in proportion to the whole table — the composite index (tech-stack-decisions) keeps each tuple's lookup indexed regardless of table size.

## One load at a time, now with updates (NFR3.6)

Q3 keeps the match lookup in the classify phase, before the write-engine transaction opens (reliability-design). U1's existing lock (one `BEGIN IMMEDIATE` write-engine transaction per load) still serialises every load, `clear_existing` or `add_on_top`: a second load, of either mode, waits on the busy timeout for the first to commit. No second, finer-grained lock is added (nfr-requirements Q4) — the write lock already prevents any other write between a load's classify phase and its commit, so a match computed at classify time cannot be invalidated before the transaction that acts on it commits.

## Capacity thresholds

Unchanged from U1 (file size 5 MB, data rows 5,000, write-lock wait 5 s), restated for both modes.

## Scaling path

- Unchanged from U1: the storage module is the one seam for a managed database.
- Add on top's unbounded growth (declined a cap at mvp) is the first thing to revisit if the demo period runs long; the lever is the row cap considered and declined in nfr-requirements Q3, not a change to this design.
