# Reliability Design — U1 Walking skeleton (`u1-walking-skeleton`)

Inputs: `construction/u1-walking-skeleton/nfr-requirements/reliability-requirements.md` (reliability-requirements), `scalability-requirements.md`, `performance-requirements.md`, `tech-stack-decisions.md`, `construction/u1-walking-skeleton/functional-design/functional-spec.md` (functional-spec), and the answers in `nfr-design-questions.md` (Q2, Q3, Q5, Q7, confirmed 2026-12-16).

## Storage connections (NFR3.1, NFR3.5; carried-in R-06)

Python's `sqlite3` driver starts transactions lazily and never sends `BEGIN IMMEDIATE` itself. So the storage module takes over transaction control (Q2).

It builds **two SQLAlchemy engines on the same database file**: a write engine, used only by `replace_all`, and a read engine, used by everything else. A pooled connection never moves between them, so whether a transaction is IMMEDIATE is fixed by which engine it came from. No per-connection flag can leak across pool check-ins.

| Hook | Engines | What it does |
|------|---------|--------------|
| `connect` (every new connection) | both | Turns the driver's own transaction handling off. Then sets `PRAGMA journal_mode=DELETE`, `PRAGMA synchronous=FULL`, `PRAGMA busy_timeout=<ms>` (5000 by default) and `PRAGMA foreign_keys=ON`. |
| `begin` (every transaction) | write engine | Sends `BEGIN IMMEDIATE` |
| `begin` (every transaction) | read engine | Sends `BEGIN` (deferred) |

```python
def make_engine(url, begin_sql, busy_ms):
    engine = create_engine(url)

    @event.listens_for(engine, "connect")
    def on_connect(dbapi_conn, _):
        dbapi_conn.isolation_level = None   # driver stops issuing BEGIN
        for p in ("journal_mode=DELETE", "synchronous=FULL",
                  f"busy_timeout={busy_ms}", "foreign_keys=ON"):
            dbapi_conn.execute(f"PRAGMA {p}")

    @event.listens_for(engine, "begin")
    def on_begin(conn):
        conn.exec_driver_sql(begin_sql)
    return engine
```

The storage module builds `write = make_engine(url, "BEGIN IMMEDIATE", busy_ms)` and `read = make_engine(url, "BEGIN", busy_ms)`. The busy timeout is a storage setting with a 5000 ms default; tests pass a shorter one. Routes and services never open connections themselves.

## The load transaction (NFR3.2, NFR3.5)

1. The loader has already read, checked and banded every row in memory (at most 5,000). Nothing touches the database until the whole file passes its checks.
2. `replace_all(rows)` takes a write-engine connection. `BEGIN IMMEDIATE` takes the database's write lock, and a second load waits on the busy timeout until the first commits.
3. It deletes every stored result and inserts the new rows in one bulk insert.
4. It commits. With `synchronous=FULL`, the commit returns only after the data is on disk. Only then does the route answer 200 with the LoadReport (NFR3.1).

Any exception inside the block rolls the transaction back, leaving the earlier results exactly as they were. The storage module turns every SQLAlchemy or `sqlite3` error, including "database is locked" after the busy timeout, into a typed `StorageError`.

Reads use a plain `BEGIN` and the same 5 s busy timeout. In rollback-journal mode, a read can wait while a load commits. 5 s keeps it well inside the worklist's 10 s limit (NFR2.3), and readers never see a half-replaced list (R-07).

## Unexpected failures (NFR3.3, BR5.6)

A handler registered for plain `Exception` runs in Starlette's outermost error middleware, outside CORS and outside the request middleware. Its answer would carry no `Access-Control-Allow-Origin` and no `X-Request-ID`, and the cross-origin page would only see "cannot reach". So failures are caught inside:

| Layer (outer → inner) | Role on failure |
|-----------------------|-----------------|
| CORS middleware (added last, outermost user middleware) | Adds the allow header to every answer below it |
| Request middleware | Wraps `call_next` in `try/except Exception`. On anything that escaped, it answers 500 with the route's sentence (below), sets `X-Request-ID`, and logs an `error` event. This is the catch-all. |
| Exception handlers for `StorageError`, `LoadRefused`, Starlette `HTTPException` and validation errors | Run inside the middleware, so their answers get both headers |

The 500 sentence per route comes from functional-spec's Errors table:

| Route | 500 `message` |
|-------|---------------|
| `POST /results/load` | "The file could not be loaded. Nothing was changed." |
| Every other route | "The server could not complete the request." |

The `StorageError` handler and the catch-all both choose the sentence by the matched route. A busy-timeout failure on a load gets the load sentence, and stored data is unchanged.

## Concurrency and failure tests (NFR3.5, NFR3.3)

| Test | How |
|------|-----|
| Second load waits | Two threads, each loading through its own write-engine connection to one database file. A test hook in `replace_all` blocks the first load on a `threading.Event` after `BEGIN IMMEDIATE`. The test checks the second thread is still alive after 1 s, has raised nothing, and has not returned. It then sets the event. Both threads finish with 200, the stored rows are exactly the second file's, and no response was "database is locked". |
| Busy timeout gives the plain 500 | A storage built with `busy_ms=200`. The test holds `BEGIN IMMEDIATE` on a separate raw connection and sends a load. It expects 500 with the load sentence, checks the earlier results are unchanged, then releases the lock. |
| Read after a load is deferred | A `before_cursor_execute` listener records statements on the read engine. After a load, a worklist read must have issued `BEGIN`, never `BEGIN IMMEDIATE`. |
| 500 reaches a cross-origin page | A forced `StorageError` on a load, sent with `Origin: http://localhost:5173`. The answer must be 500 `{message}` carrying `Access-Control-Allow-Origin` and `X-Request-ID`. The same check runs for an unexpected exception raised in a route. |

Two worker processes are not exercised in U1. The one-load-at-a-time guarantee rests on SQLite's own lock (R-05, accepted at NFR Requirements).

## Start-up check and recovery

| Situation | Behaviour |
|-----------|-----------|
| Database folder missing (for example `./data/` on a fresh clone, where the folder is git-ignored) | The storage module creates it, parents included, before opening the file |
| Database file missing | Created empty. Tables are created from the SQLAlchemy definitions (Q7), and the worklist says "No results loaded yet." |
| Folder can't be created, or the file can't be written | Start-up opens a write transaction as a probe. On failure, the process exits with a `startup` log line naming `RESULTLOOP_DB_PATH`. It never starts in a state where loads fail silently. |
| Back end restarts | It opens the same file, and committed loads are there (NFR3.1). The restart test loads a file, disposes both engines, builds a new app on the same file and reads the worklist. |

Table creation is idempotent (create if missing). Alembic arrives with the first later unit that changes a table (Q7).

## Front-end failure handling (NFR3.3, NFR3.4)

| Situation | What the page does |
|-----------|-------------------|
| Back end answers 4xx or 5xx with `{message}` | Shows that message and keeps the last list. A refused load is never shown as saved. |
| Network failure, or an answer with no readable `{message}` | Shows "Cannot reach the server. Try again." (functional-spec Worklist states) and keeps the last list |
| No answer within 30 s (load) or 10 s (worklist) | The abort timer fires. Shows "The server did not answer in time. Try again." and keeps the last list. |

There's no automatic retry (Q5). The coordinator retries with the page's own button, so a load is never sent twice by accident.

## Stable order (NFR10.1)

The worklist query orders by `date_resulted, patient_id, test_type, row_number`. `row_number` is unique within a load, so the order is total and repeated reads give the same list. Dates are ISO text (functional-spec assumption), so text order is date order.

## Health

`GET /health` is a shallow check. It answers 200 `{status: "ok"}` while the process runs and doesn't touch the database. The start-up check above covers the database.
