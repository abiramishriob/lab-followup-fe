# NFR Design Questions — U1 Walking skeleton (`u1-walking-skeleton`)

Inputs: `construction/u1-walking-skeleton/nfr-requirements/` (performance, security, scalability, reliability, observability requirements and tech-stack-decisions, approved 2026-12-16), `construction/u1-walking-skeleton/functional-design/functional-spec.md` (functional-spec). No contract-design or domain-design stage ran in this scope, so the architecture context comes from the NFR requirements and the functional spec.

The requirements already fix what must hold: SQLite through SQLAlchemy 2 Core, one worker, loads one at a time through an exclusive write transaction, `journal_mode=DELETE` and `synchronous=FULL`, a 5 MB / 5,000-row cap, JSON-lines logs with a `request_id`, and 30 s / 10 s page time limits. These questions cover how the code is shaped to meet them. Carried in from NFR Requirements by your decision: R-06, how the storage layer issues `BEGIN IMMEDIATE` and sets its per-connection settings (Q2).

Write your choice after each `[Answer]:` tag (a letter, or your own words for X).

## Q1. [Back-end developer] How the back-end code is layered

A. Three layers: API routes (HTTP only, Pydantic shapes) → a service layer (load rules BR1–BR3, banding) → one storage module (all SQL). Routes never touch SQL; storage never knows about HTTP.
B. Two layers: routes call the storage module directly, with the banding rules in a helper module.
C. One module per endpoint, each holding its own routes, rules and SQL.
X. Other (please specify)

[Answer]: A — **Mode:** chat

## Q2. [Back-end developer] How the storage layer makes the replace exclusive (carried-in R-06)

Python's `sqlite3` driver, under SQLAlchemy, starts transactions lazily and never sends `BEGIN IMMEDIATE` on its own.

A. Turn the driver's own transaction handling off and use SQLAlchemy engine event hooks: a `connect` hook sets `journal_mode=DELETE`, `synchronous=FULL` and `busy_timeout=5000` on every connection; a `begin` hook sends `BEGIN IMMEDIATE` for the write connection used by load. Reads use a plain `BEGIN` and the same 5 s busy timeout, so a read during a commit still finishes well inside the 10 s worklist limit (R-07). The concurrency test asserts the second load waits and then succeeds.
B. Same hooks, but every transaction (reads too) begins `IMMEDIATE`, which is simpler but makes reads queue behind a load.
C. Skip SQLAlchemy for the load: issue the replace with the raw `sqlite3` module inside an explicit `BEGIN IMMEDIATE`.
X. Other (please specify)

[Answer]: A — **Mode:** chat

## Q3. [Back-end developer] Synchronous or asynchronous endpoints

A. Plain synchronous route functions (`def`), which FastAPI runs in its thread pool. Matches synchronous SQLAlchemy Core and the standard `csv` module with no async driver.
B. `async def` routes with an async SQLite driver (aiosqlite) and SQLAlchemy's async engine.
X. Other (please specify)

[Answer]: A — **Mode:** chat

## Q4. [Back-end developer] How the 5 MB upload cap is enforced

A. Read the upload in 64 KB chunks and count bytes as they arrive. Past 5 MB, stop and answer 413 with the plain size message, whatever the `Content-Length` header claims. Then count rows while parsing, and refuse past 5,000 before anything is stored.
B. Check the `Content-Length` header first and refuse large ones early, then still count chunks as in A.
C. Let the web server cap the request body size, with no check in the app.
X. Other (please specify)

[Answer]: A — **Mode:** chat

## Q5. [Front-end developer] Retries when a call fails or times out

A. No automatic retry. The page shows the plain message and keeps the last list. The coordinator tries again with the page's own button (BR6.3).
B. Retry the worklist read once automatically before showing the message. Never retry a load.
C. Retry both, up to 3 times with backoff.
X. Other (please specify)

[Answer]: A — **Mode:** chat

## Q6. [Back-end developer] Where `request_id` comes from

A. Middleware makes a new random ID (UUID4) for every request, logs it, and returns it in an `X-Request-ID` response header. Any incoming value is ignored.
B. Use the caller's `X-Request-ID` when it is a well-formed UUID, otherwise make a new one.
X. Other (please specify)

[Answer]: A — **Mode:** chat

## Q7. [Back-end developer] How the database tables are created

A. The storage module creates any missing tables at start-up from its SQLAlchemy table definitions. Schema migrations (Alembic) come in when a later unit first changes a table.
B. Alembic migrations from the first commit.
X. Other (please specify)

[Answer]: A — **Mode:** chat

## Consolidated Summary Confirmation

- Back-end layers: routes (HTTP only) → service (load and banding rules) → one storage module (all SQL).
- Exclusive replace: driver transaction handling off; a `connect` hook sets `journal_mode=DELETE`, `synchronous=FULL`, `busy_timeout=5000`; a `begin` hook sends `BEGIN IMMEDIATE` for loads; reads use plain `BEGIN` with the same 5 s timeout; the test checks the second load waits, then succeeds.
- Endpoints: plain synchronous `def` routes in FastAPI's thread pool.
- Upload cap: read 64 KB chunks and count bytes; past 5 MB answer 413 whatever `Content-Length` says; refuse past 5,000 rows before storing.
- Front-end failures: no automatic retry; plain message, last list kept, the coordinator retries with the page's button.
- `request_id`: a new UUID4 per request from middleware, returned in `X-Request-ID`; incoming values ignored.
- Tables: created at start-up from the SQLAlchemy table definitions; Alembic arrives with the first later table change.

Does this all look correct before I generate the artifact?

- Looks correct
- Request changes

[Answer]: Looks correct
