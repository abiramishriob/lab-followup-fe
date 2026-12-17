# Monitoring Design — U2 Import service (`u2-import-service`)

Inputs: `construction/u2-import-service/nfr-design/observability-design.md` (observability-design), `performance-design.md`, `reliability-design.md`, `construction/u2-import-service/nfr-requirements/observability-requirements.md`, `construction/u1-walking-skeleton/infrastructure-design/monitoring-design.md` (U1's monitoring, extended here), and the answers in `infrastructure-design-questions.md` (Q2, confirmed 2026-12-16).

Unchanged from U1: monitoring here means what a developer and the CI run can see locally; no dashboard, alerting service or SLO tooling until U9.

## Metrics & KPIs

Unchanged rows from U1's table (per-request `duration_ms`, line coverage, end-to-end result, CI run time) apply unchanged. New rows for U2:

| Metric | Source | Threshold | Why it matters |
|--------|--------|-----------|-----------------|
| `add_on_top` load time (300 / 5,000 rows, worst-case all-matching) | Timed pytest cases (performance-design NFR2.8) | Under 1 s / under 5 s locally; CI allows `RESULTLOOP_PERF_FACTOR` × (Q2, reusing U1's knob) | Fails CI when a change slows matching or updates badly |
| Match-lookup time per row | Timed pytest case (performance-design NFR2.9) | Under 5 ms/row at 5,000 rows locally; same `RESULTLOOP_PERF_FACTOR` tolerance in CI (Q2) | Catches an index regression or a query that stops using it |
| Load outcome counts (`results_added`, `results_updated`, `rows_rejected`, `rows_flagged`) | `load` log events (observability-design) | None (informational) | Lets a developer see a load's shape from the log without querying the database |

## Alerts

Unchanged from U1's table (CI check failed, CI failed on `main`, secret found, back end fails at start-up). No new alert type in U2: every new failure mode (a rejected row, a flagged row, a failed `add_on_top` load) already reports through the existing load response and the existing `load` log event, not through a new alert.

## SLIs / SLOs

Unchanged from U1's table (CI pass rate, worklist read latency, end-to-end check). U2 adds no new SLO: `add_on_top`'s speed target is a budget (performance-design), measured the same way as U1's existing timed tests, not a service-level objective of its own at this local scope.

## Logs & Tracing

Unchanged from U1: standard output, one JSON object per line, field allow-list (now extended per observability-design), `X-Request-ID` correlation, no tracing, CI artefact retention on a failed `npm run verify`. U2 extends the allow-list, not the mechanism.
