# Scalability Requirements — U1 Walking skeleton (`u1-walking-skeleton`)

Inputs: `construction/u1-walking-skeleton/functional-design/functional-spec.md` (functional-spec), `construction/u1-walking-skeleton/functional-design/rules.md` (rules), `inception/requirements-analysis/requirements.md` (requirements), and the answers in `nfr-requirements-questions.md` (Q1, Q2, confirmed 2026-12-16).

## Load projection

| Measure | Expected | Upper bound designed for |
|---------|----------|--------------------------|
| Users | 1 care coordinator | 1 user, possibly in 2 browser tabs |
| Results per load | about 300 (demo file, FR15.1) | 5,000 rows (BR1.6) |
| Stored results | one load's worth, because a load replaces everything in U1 (BR1.2) | 5,000. U2's Add on top may grow this to a few tens of thousands over the demo period. |
| Requests | a few per minute | a few per second (a double click, a reload) |

## Requirements

| ID | Requirement | Target |
|----|-------------|--------|
| NFR2.5 | One back-end instance, running as a single Uvicorn worker process, and one database file serve the whole demo. No scaling out is designed for in U1. | 1 instance, 1 worker process |
| NFR3.5 | Loads run one at a time (Q2). The database itself enforces this: each replace runs in one exclusive SQLite write transaction (`BEGIN IMMEDIATE`), so a second load waits for the first to commit, then replaces everything in one step. A busy timeout of 5 s applies inside the 30 s load limit; past it the load fails with the plain error message and nothing changes. Reads never see a half-replaced list. The guarantee does not depend on any in-memory lock, so it holds with more than one worker. | 0 interleaved loads under a double click, two tabs, or two worker processes |
| NFR2.6 | Worklist reads stay inside NFR2.2 up to the 5,000-result upper bound. There's no paging in U1. Above that bound, U3 or U6 add paging. | 5,000 results, no paging |

## Scaling path

- All storage goes through one storage layer in the back end (Q1). Moving from the local database file to a managed database on AWS is an Infrastructure Design change behind that layer. It doesn't change the rules or the contract.
- Nothing in U1 keeps state in memory between requests. Loads are kept one at a time by the database's exclusive write transaction, not by an in-memory lock, so more workers or instances on the same database need no change to that rule. U1 still runs one worker (NFR2.5) to keep the demo simple. A managed database on AWS must give the same exclusive replace; Infrastructure Design confirms that.
