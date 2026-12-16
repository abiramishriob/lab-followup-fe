# Performance Design — U1 Walking skeleton (`u1-walking-skeleton`)

Inputs: `construction/u1-walking-skeleton/nfr-requirements/performance-requirements.md` (performance-requirements), `scalability-requirements.md`, `tech-stack-decisions.md`, `construction/u1-walking-skeleton/functional-design/functional-spec.md` (functional-spec), and the answers in `nfr-design-questions.md` (Q3, Q4, Q5, confirmed 2026-12-16).

## Budgets

| ID | Budget (local) | Where the time goes | Design |
|----|----------------|---------------------|--------|
| NFR2.1 | 300-row load under 1 s; worklist under 0.5 s; 5-row file under 0.5 s end to end | Upload, parse, band, one transaction, one query | Single pass over the rows; one bulk insert; one indexed query |
| NFR2.2 | `GET /worklist` under 200 ms at 300 rows, under 1 s at 5,000 | Two small queries plus JSON | An ordering index on the worklist order; an `EXISTS` check for the empty state; rows mapped straight to Pydantic models |
| NFR2.3 | Pages wait 30 s (load) and 10 s (worklist) | Network and back end | `AbortController` timer in the API client; the reads' 5 s busy timeout sits inside the 10 s |
| NFR2.4 | 5 MB / 5,000-row file loads under 5 s | Upload and parse dominate | Streamed body with a byte count, held in memory only (security-design); standard `csv` module; one bulk insert |
| NFR1.1 | No sideways scroll at 360, 768, 1280 px | Layout | Fluid layout with a max width; the worklist table wraps text; Playwright checks the three widths |

## Back-end design

- **One pass over the file.** The loader streams the body into a buffer under the 5 MB cap (security-design), then parses, checks and bands each row in one loop. No second pass.
- **One bulk insert.** `replace_all` issues one `DELETE` and one `INSERT` with all rows as parameters (SQLAlchemy Core `executemany`), inside one transaction. No per-row commits. The LoadReport counts come from the loader's own tallies, so no count query runs after the load.
- **Ordering index for the worklist.** One index on `results(band, date_resulted, patient_id, test_type, row_number)`. The worklist query filters `band = 'Abnormal'` and orders by the remaining columns, so SQLite walks the index in order with no sort step. It is not a covering index: each matching row is still fetched from the table for its other fields, which is cheap at 5,000 rows.
- **Empty state.** When the abnormal query returns nothing, one `SELECT EXISTS(SELECT 1 FROM results)` tells "No results loaded yet." from "No abnormal results in the loaded file." (BR3.4). It runs in the same read transaction.
- **Connections.** SQLAlchemy's default pool for SQLite file databases, one per engine (read and write, reliability-design). The `connect` hook runs once per pooled connection, so the pragmas cost nothing per request.
- **Synchronous routes.** `def` routes in FastAPI's thread pool (Q3); no async driver.

## Caching

None. One coordinator, one table, reads straight after loads that must show at once. A cache would only add a staleness risk. Revisit if U3's scoring makes reads expensive.

## Front-end design

- One small bundle; no code splitting needed for two pages. The 2 MB compressed budget stays a note (R-03 accepted at NFR Requirements).
- The worklist renders as one table; up to 5,000 rows with no virtualisation in U1. U6 can add it with paging.
- No automatic retries (Q5), so a slow back end isn't hit twice.

## How the budgets are measured

| ID | Method |
|----|--------|
| NFR2.1, NFR2.2, NFR2.4 | Back-end pytest cases time the call with `time.perf_counter()` through FastAPI's test client, using synthetic files of 300 and 5,000 rows generated in the test. Each asserts its budget. |
| NFR2.1 (5-row end to end) | The `npm run verify` Playwright run asserts the worklist appears within its own wait limit; the 0.5 s figure is the local target (R-03 accepted). |
| NFR2.3 | Vitest component tests with fake timers and a back end that never answers |
| NFR1.1 | Playwright at 360, 768 and 1280 px checks `scrollWidth <= clientWidth` |
