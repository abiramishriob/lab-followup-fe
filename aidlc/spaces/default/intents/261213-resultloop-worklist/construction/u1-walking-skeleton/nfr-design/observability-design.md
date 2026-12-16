# Observability Design — U1 Walking skeleton (`u1-walking-skeleton`)

Inputs: `construction/u1-walking-skeleton/nfr-requirements/observability-requirements.md` (observability-requirements), `security-requirements.md`, `tech-stack-decisions.md`, `construction/u1-walking-skeleton/functional-design/functional-spec.md` (functional-spec), and the answers in `nfr-design-questions.md` (Q6, confirmed 2026-12-16).

## Structured logging (NFR9.1, NFR9.7)

- Python's standard `logging`, with one small formatter that writes one JSON object per line to standard output.
- Every line carries `timestamp` (UTC, ISO 8601), `level` and `event`, plus the event's own fields.
- The level comes from `RESULTLOOP_LOG_LEVEL` (default `info`), set once by the app factory.
- Uvicorn's own logs: the back end's start command runs `uvicorn --workers 1 --no-access-log --log-config logging.json`. That file attaches the same JSON formatter to the `uvicorn` and `uvicorn.error` loggers, so start-up and server errors are JSON lines too, and each request logs once (from the middleware). The end-to-end check starts the back end with the same command.

### Field allow-list (NFR9.4, NFR4.2)

The formatter writes only these fields; any other key passed to the logger is dropped:

`timestamp, level, event, request_id, method, path, status, duration_ms, rows_read, rows_stored, rows_skipped, outcome, message, error_type`

No name, patient ID or file value can appear, because none of them is on the list.

`path` is the matched **route template**, not the raw URL: `/patients/{patient_id}/ledger`, never `/patients/SYN-0001/ledger`. The middleware reads it from the matched route. An unmatched path (404) logs as `unmatched`. So a patient ID in a URL never reaches a log line.

## Events

| Event | Logged by | Fields | Level |
|-------|-----------|--------|-------|
| `request` | Request middleware, after the response | `request_id, method, path` (route template), `status, duration_ms` | `info`; `debug` for `GET /health` (NFR9.5) |
| `load` | Loader service | `request_id, rows_read, rows_stored, rows_skipped, outcome` (`stored` / `refused` / `failed`), `message` when not stored | `info`, or `warning` for `failed` |
| `error` | The request middleware's catch-all and the `StorageError` handler (reliability-design) | `request_id, error_type, message` (the fixed sentence, not the exception text) | `error` |
| `startup` | App factory | `outcome`, and the database path only on failure | `info` / `error` |

## Correlation (NFR9.2, NFR9.6)

```mermaid
sequenceDiagram
  participant Page
  participant Client as API client
  participant MW as Request middleware
  participant Route
  Page->>Client: load or read
  Client->>MW: HTTP request
  MW->>MW: request_id = uuid4()
  MW->>Route: call (request_id in request state)
  Route-->>MW: response
  MW-->>Client: response + X-Request-ID
  MW->>MW: log "request" event
  Client-->>Page: data, or plain message
  Note over Client: on failure, console.error with X-Request-ID
```

Text fallback: the middleware makes a `request_id`, stores it on the request so the loader and exception handler can log it, returns it in `X-Request-ID`, and logs the `request` event. On a failure the API client writes the message and that header's value to the browser console, so a page error can be matched to its log line.

## Front end (NFR9.6)

The API client is the only place that logs: `console.error` with the endpoint, the status (or "timeout" / "unreachable") and the `request_id` when one came back. Pages show the plain message and keep the last list.

## Metrics, tracing, alerts

None in U1 (observability-requirements "Not in U1"). One back end with no outgoing calls, so `request_id` is the whole of tracing. The `duration_ms` field gives later units a latency measure without new code. Log shipping and retention on AWS come with Infrastructure Design; the demo smoke check comes with U9.

## Tests

| Requirement | Test |
|-------------|------|
| NFR9.1 | Capture log output during a request and parse every line as JSON with the three base fields |
| NFR9.2 | The `X-Request-ID` header equals the `request_id` in the `request` log line |
| NFR9.3 | One test per load outcome checks the `load` event's fields |
| NFR9.4 | Load a file with distinctive names and values, and call the ledger route with a distinctive patient ID; none appear in any captured line |
| NFR9.5 | `GET /health` answers 200 and logs at debug only |
| NFR9.6 | A component test checks the console call carries the request id |
| NFR9.7 | Setting the variable to `warning` suppresses `info` lines |
