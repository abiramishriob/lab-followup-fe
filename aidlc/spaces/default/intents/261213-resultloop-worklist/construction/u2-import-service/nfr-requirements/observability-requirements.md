# Observability Requirements — U2 Import service (`u2-import-service`)

Inputs: `construction/u2-import-service/functional-design/functional-spec.md` (functional-spec), `construction/u2-import-service/functional-design/rules.md` (rules BR10.1, BR10.2), `construction/u1-walking-skeleton/nfr-requirements/observability-requirements.md` (U1's logging format and the `load` event U2 extends), and the answers in `nfr-requirements-questions.md` (Q2, confirmed 2026-12-16).

## Requirements

| ID | Requirement | Check |
|----|-------------|-------|
| NFR9.9 | The `load` event U1 defined (NFR9.3) gains four fields for every load: `results_added`, `results_updated`, `rows_rejected` (a count), `rows_flagged`. It keeps `rows_read`, `rows_stored`, `rows_skipped` and `outcome` unchanged in name and meaning (Q2). | Back-end test parsing a `load` log line after a mixed-outcome load and checking all eight fields are present |
| NFR9.10 | The `load` event never carries a rejected row's number or reason text, a flagged row's `missing_information` reasons, or any stored field value — counts only (Q2, NFR9.4). | Back-end test capturing logs during a load with rejections and flags, asserting no row-level text appears |
| NFR9.11 | The `mode` the load was requested with (`clear_existing` or `add_on_top`) is logged on the same `load` event, so a demo log can tell which path ran. | Back-end test checking the `mode` field on both paths |

## Not in U2

- Metrics, dashboards, alerts and distributed tracing: unchanged from U1 — none locally; the demo environment's concerns come with U9 and Infrastructure Design.
- `request_id` and per-request logging: already covered by U1's NFR9.2, unchanged by U2.
