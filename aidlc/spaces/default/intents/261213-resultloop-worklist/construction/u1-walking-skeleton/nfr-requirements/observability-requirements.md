# Observability Requirements — U1 Walking skeleton (`u1-walking-skeleton`)

Inputs: `construction/u1-walking-skeleton/functional-design/functional-spec.md` (functional-spec), `construction/u1-walking-skeleton/functional-design/rules.md` (rules BR5.3, BR5.4, BR6.3), `inception/requirements-analysis/requirements.md` (requirements NFR4, NFR9), and the answers in `nfr-requirements-questions.md` (Q7, confirmed 2026-12-16).

## Requirements

| ID | Requirement | Check |
|----|-------------|-------|
| NFR9.1 | The back end writes one JSON object per line to standard output (Q7). Every line carries `timestamp` (UTC, ISO 8601), `level` and `event`. | Back-end test that parses each captured log line as JSON |
| NFR9.2 | Every request logs one `request` event with `method`, `path` (no query string), `status`, `duration_ms` and a `request_id`. The same `request_id` is returned in a response header so a page error can be matched to its log line. | Back-end test |
| NFR9.3 | Every load logs one `load` event with `rows_read`, `rows_stored`, `rows_skipped`, `outcome` (`stored`, `refused` or `failed`) and, when not stored, the refusal or error message. | Back-end test for each outcome |
| NFR9.4 | No log line holds a patient name or a file value. Patient IDs are not logged in U1, because no event needs one (NFR4). | Back-end test capturing logs during a load of a file with distinctive names |
| NFR9.5 | `GET /health` answers 200 `{status: "ok"}` while the back end runs (BR5.3). Its requests are logged at debug level only, so they don't drown the log. | Back-end test |
| NFR9.6 | The front end shows a plain message when the back end can't be reached and keeps the last list on screen (NFR9, BR6.3). It logs the failure to the browser console with the `request_id` when one was returned. | Component test |
| NFR9.7 | The log level comes from an environment variable. The default is `info` locally and in CI. | Back-end test |

## Not in U1

- **Metrics, dashboards, alerts and SLOs:** none locally. The demo environment's smoke check comes with U9, and log retention and searching on AWS come with Infrastructure Design.
- **Distributed tracing:** not needed. There's one back end with no outgoing calls, so `request_id` is enough.
