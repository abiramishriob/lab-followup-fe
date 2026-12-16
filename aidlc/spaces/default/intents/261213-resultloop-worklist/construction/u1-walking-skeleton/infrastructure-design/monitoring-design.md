# Monitoring Design — U1 Walking skeleton (`u1-walking-skeleton`)

Inputs: `construction/u1-walking-skeleton/nfr-design/observability-design.md` (observability-design), `performance-design.md`, `reliability-design.md`, `construction/u1-walking-skeleton/nfr-requirements/observability-requirements.md`, and the answers in `infrastructure-design-questions.md` (Q1–Q4, confirmed 2026-12-16).

U1 runs locally and in CI, so "monitoring" here means what a developer and the CI run can see. There's no dashboard, alerting service or SLO tooling until U9 builds the AWS `demo` environment (observability-requirements "Not in U1").

## Metrics & KPIs

| Metric | Source | Threshold | Why it matters |
|--------|--------|-----------|----------------|
| `duration_ms` per request | `request` log events (observability-design) | `GET /worklist` under 200 ms at 300 rows (NFR2.2) | Shows a slow read before the demo does |
| Load time (300 / 5,000 rows) | Timed pytest cases (performance-design) | Under 1 s / under 5 s locally (NFR2.1, NFR2.4); CI allows 3× (`RESULTLOOP_PERF_FACTOR=3`, cicd-pipeline "Timed tests in CI") | Fails CI when a change slows loading badly, without failing on runner noise |
| Line coverage per repo | Vitest v8 / pytest-cov in CI | At least 80% (NFR7.1) | The merge gate |
| End-to-end result | `npm run verify` in front-end CI (Q4) | Must pass | The skeleton works as a whole |
| CI run time | GitHub Actions run summary | Front end under 10 min, back end under 5 min (target, not a gate) | Keeps pull requests quick |

## Alerts

| Alert | Condition | Severity | Routes to |
|-------|-----------|----------|-----------|
| CI check failed | Any workflow step red on a pull request | Blocks merge | The pull request author, through GitHub's check status and notification |
| CI failed on `main` | The push-to-`main` run is red | High: `main` must stay demoable (team practices) | Both developers, through GitHub notifications; fixed or reverted the same day |
| Secret found | The gitleaks step fails | Blocks merge | The author; the secret is removed from history before merging |
| Back end fails at start-up | `startup` event with `outcome` failed and a non-zero exit | Local | The developer's terminal; the log line names `RESULTLOOP_DB_PATH` |

No paging or on-call: one team, a local app, synthetic data.

## SLIs / SLOs

| SLI | SLO target | Measurement window |
|-----|-----------|--------------------|
| CI pass rate on `main` | 100% of pushes to `main` green, or fixed the same working day | Rolling, per push |
| Worklist read latency | 100% of the timed test's reads under 200 ms at 300 rows locally, under 600 ms in CI (3× factor) | Per test run |
| End-to-end check | 100% pass on front-end pull requests before merge | Per pull request |

Service availability SLOs belong to the `demo` environment and are set in U9.

## Logs & Tracing

| Concern | Design |
|---------|--------|
| Where logs go | Standard output of the back-end process: the developer's terminal locally, the step log in CI |
| Format | One JSON object per line, field allow-list, route-template paths (observability-design) |
| Finding a failed request | The page's console line carries `X-Request-ID`; search the back-end output for that `request_id` |
| CI artefacts | On a failed `npm run verify`, the workflow uploads the Playwright report and trace, plus the back end's captured log output, as build artefacts kept 7 days |
| Retention | Local: none. CI: GitHub's default log retention. AWS retention is set in U9. |
| Tracing | None. One back end with no outgoing calls; `request_id` is enough. |
| Dashboards | None in U1. The GitHub Actions run list is the only view. |
