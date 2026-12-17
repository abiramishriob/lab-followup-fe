# Observability Design — U2 Import service (`u2-import-service`)

Inputs: `construction/u2-import-service/nfr-requirements/observability-requirements.md` (observability-requirements), `security-requirements.md`, `tech-stack-decisions.md`, `construction/u2-import-service/functional-design/functional-spec.md` (functional-spec), `construction/u1-walking-skeleton/nfr-design/observability-design.md` (U1's structured logging and field allow-list, extended here), and the answers in `nfr-design-questions.md` (confirmed 2026-12-16; no open question in this stage changed the logging design beyond what nfr-requirements already settled).

## Extending the field allow-list (NFR9.9, NFR9.10)

U1's formatter allow-list was: `timestamp, level, event, request_id, method, path, status, duration_ms, rows_read, rows_stored, rows_skipped, outcome, message, error_type`.

U2 adds five fields to that same list, all on the `load` event only: `mode, results_added, results_updated, rows_rejected, rows_flagged`. Any other key passed to the logger is still dropped, unchanged from U1 — the five new names extend the one allow-list rather than opening a second path. `rows_rejected` on this event is always the **count** of rejected rows (an integer), never the list of `{row_number, reason}` objects the API response carries; the allow-list only ever accepts scalar values.

## The extended `load` event

| Event | Logged by | Fields | Level |
|-------|-----------|--------|-------|
| `load` | Loader service | `request_id, mode, rows_read, rows_stored, rows_skipped, results_added, results_updated, rows_rejected, rows_flagged, outcome` (`stored` / `refused` / `failed`), `message` when not stored | `info`, or `warning` for `failed` (unchanged from U1) |

`rows_stored` and `rows_skipped` are still logged exactly as U1 computed them (now as `results_added + results_updated` and the rejected count respectively, per rules.md BR10.2), so a log line from before U2 shipped and one from after it both parse with the same two fields present and consistent.

Every other event U1 defined (`request`, `error`, `startup`) is unchanged; U2 adds no new event.

## Correlation

Unchanged from U1: `request_id` generation, propagation and the `X-Request-ID` header. No new correlation need in U2 (still one back end, no outgoing calls).

## Metrics, tracing, alerts

Unchanged from U1: none locally.

## Tests

| Requirement | Test |
|-------------|------|
| NFR9.9 | Capture the `load` log line after a mixed-outcome `add_on_top` load (some added, some updated, some rejected, some flagged) and assert all ten named fields (`request_id, mode, rows_read, rows_stored, rows_skipped, results_added, results_updated, rows_rejected, rows_flagged, outcome`) are present with the right values |
| NFR9.10 | Load a file with distinctive values in rejected and flagged rows; assert the captured `load` line carries only counts, never a row number, reason text or field value |
| NFR9.11 | One test per mode asserts the `mode` field matches what was requested |
