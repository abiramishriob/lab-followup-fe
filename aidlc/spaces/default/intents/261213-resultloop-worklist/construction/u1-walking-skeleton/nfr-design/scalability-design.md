# Scalability Design — U1 Walking skeleton (`u1-walking-skeleton`)

Inputs: `construction/u1-walking-skeleton/nfr-requirements/scalability-requirements.md` (scalability-requirements), `reliability-requirements.md`, `tech-stack-decisions.md`, `construction/u1-walking-skeleton/functional-design/functional-spec.md` (functional-spec), and the answers in `nfr-design-questions.md` (Q2, Q3, confirmed 2026-12-16).

## Scaling architecture (NFR2.5)

| Concern | Design |
|---------|--------|
| Processes | One Uvicorn worker (`--workers 1`), set in the back end's start command and in the end-to-end check |
| Requests in flight | Synchronous `def` routes run in FastAPI's thread pool (Q3), so a slow load doesn't block a health check or a read |
| State | The back end keeps no state between requests. Everything lives in the database file. |
| Load balancing, auto-scaling | None in U1. One coordinator, a few requests per minute. |

## One load at a time (NFR3.5)

The database enforces it, not the app: every replace runs in one `BEGIN IMMEDIATE` transaction (reliability-design). A second load from a double click or a second tab waits up to the 5 s busy timeout, then replaces everything in one step. The same holds if more workers or instances share the file later, because the lock is SQLite's, not an in-memory one.

## Data volume (NFR2.6)

| Measure | Design |
|---------|--------|
| Rows per load | Up to 5,000, held in memory once (about a few MB) between parsing and the bulk insert |
| Stored rows | One load's worth in U1 (a load replaces everything) |
| Worklist read | One query with no paging, served by the index in performance-design; up to 5,000 rows |
| Above 5,000 | U3 or U6 add paging; the query and index already sort in the paged order |

## Capacity thresholds

| Threshold | Value | What happens past it |
|-----------|-------|---------------------|
| File size | 5 MB | Refused with 413 (security-design) |
| Data rows | 5,000 | Refused before storage |
| Waiting for the write lock | 5 s | The load fails with the plain message; nothing changes |

## Scaling path

- **More instances:** the storage module is the only seam. A managed database must give the same exclusive replace (for example a table lock or `SERIALIZABLE` transaction). Infrastructure Design confirms which.
- **More data (U2's Add on top):** the index already covers the worklist order; paging can be added without changing the order.
