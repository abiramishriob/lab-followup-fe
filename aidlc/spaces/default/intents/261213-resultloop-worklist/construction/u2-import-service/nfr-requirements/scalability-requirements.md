# Scalability Requirements — U2 Import service (`u2-import-service`)

Inputs: `construction/u2-import-service/functional-design/functional-spec.md` (functional-spec), `construction/u2-import-service/functional-design/rules.md` (rules BR7.2–BR7.5), `construction/u1-walking-skeleton/nfr-requirements/scalability-requirements.md` (U1's load projection and scaling path), and the answers in `nfr-requirements-questions.md` (Q3, Q4, confirmed 2026-12-16).

## Load projection

U1's projection (1 coordinator, a few requests a minute, up to 5,000 stored results) still bounds the demo. What changes under U2 is how that bound is reached: add_on_top can only grow the table across repeated loads, where U1's replace reset it to one file's worth each time.

| Measure | Expected | Upper bound designed for |
|---------|----------|--------------------------|
| Stored results after repeated add_on_top loads | grows toward a few thousand over the demo period, mostly updates to existing rows (BR7.4) rather than new ones | 5,000 (U1's NFR2.6 worklist-read bound; not separately enforced here, Q3) |
| LedgerEntry rows per load | bounded by `contact_attempts` per matched/added row (BR7.5); replaced, not accumulated, on each reload of the same row | same order of magnitude as stored results |
| Concurrent loads | effectively never (1 coordinator) | 1 at a time, same as U1 |

## Requirements

| ID | Requirement | Target |
|----|-------------|--------|
| NFR2.10 | `add_on_top` is allowed to grow stored results without a cap at mvp scope (Q3); no row-count refusal is added in U2. | No enforced cap; U1's NFR2.6 (5,000-row worklist-read target) remains the assumed upper bound |
| NFR3.6 | `add_on_top`'s match-then-update still runs inside U1's single exclusive write transaction per load (NFR3.5); no second, finer-grained lock is added (Q4). A match read at the start of the transaction is still correct when the transaction commits, because no other write can interleave. | 0 interleaved loads, including a mix of `clear_existing` and `add_on_top` calls |
| NFR2.11 | The worklist read stays inside U1's NFR2.2/NFR2.6 targets as stored results grow toward the 5,000-row bound under repeated `add_on_top` loads. | 5,000 results, no paging (unchanged from U1) |

## Scaling path

- Unchanged from U1: storage goes through one storage layer; the database engine is an Infrastructure Design concern, not a U2 one.
- If the demo period's growth under `add_on_top` ever approaches the 5,000-row bound, the row cap considered and declined in Q3 is the first lever; a later unit, not U2, would add it.
