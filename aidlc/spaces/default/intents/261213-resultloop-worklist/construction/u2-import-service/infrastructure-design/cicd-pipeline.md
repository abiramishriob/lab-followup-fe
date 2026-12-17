# CI/CD Pipeline — U2 Import service (`u2-import-service`)

Inputs: `construction/u2-import-service/nfr-design/logical-components.md`, `security-design.md`, `observability-design.md`, `construction/u2-import-service/nfr-requirements/tech-stack-decisions.md`, `construction/u1-walking-skeleton/infrastructure-design/cicd-pipeline.md` (U1's back-end and front-end workflows, which U2 extends unchanged in structure), team practices, and the answers in `infrastructure-design-questions.md` (Q1, Q2, confirmed 2026-12-16).

U2 adds no new trigger, job, environment or secret. It runs inside the same two workflows U1 built, with new test cases and one grown contract file.

## Triggers, concurrency, secret scan

Unchanged from U1.

## Back-end workflow — what U2 adds

The same ordered steps from U1's `lab-followup-be/.github/workflows/ci.yml` run unchanged; U2 changes what two of them check:

| Step | Change for U2 |
|------|-----------------|
| **Contract drift** (step 7) | `openapi.json` now also declares `mode` on the request and `results_added`, `results_updated`, `rows_rejected`, `rows_flagged` on the response (functional-spec §2, BR5.2 additive-only); the same drift check fails if the committed file doesn't match what `app.openapi()` generates |
| **Tests with coverage** (step 8) | Includes U2's new test cases: duplicate matching and merge (BR7.3, BR7.4), ledger-entry replacement (BR7.5), the refusal and rejection messages (BR8.1–BR8.5), the one-transaction/rollback behaviour across three row outcomes (BR8.6), missing-information flags (BR9.1–BR9.4), the load summary (BR10.1, BR10.2), and the timed tests for NFR2.7–NFR2.9, run with `RESULTLOOP_PERF_FACTOR` (Q2) exactly as U1's existing timed tests are. Still gated at 80% line coverage (NFR7.1). |

No new step, no new job, no new permission.

## Front-end workflow — what U2 adds

Unchanged structure. Step 8 ("Contract types") regenerates TypeScript types from the back end's grown `openapi.json` and fails on drift exactly as U1 built it; no front-end behaviour change in U2 (the mode selector UI is U5's), so this step only needs the types to stay in sync, nothing else changes.

## Stage → gate mapping

Unchanged from U1's table; the same gates (secret scan, locked install, lint/format/type check, contract drift, tests with coverage, end-to-end, one reviewer's approval) now also guard U2's added behaviour, with no new gate.

## Ordering across the two repos

Unchanged from U1: U2's back-end pull request merges first (growing `openapi.json` additively, per BR5.2), then a later front-end pull request (U5) regenerates types and adds the mode selector. U2 itself needs no front-end pull request, because U1's `CODEOWNERS` already requires the front-end developer's review on any `openapi.json` change.

## Timed tests in CI

Unchanged mechanism (Q2): `RESULTLOOP_PERF_FACTOR` (1 locally, 3 in CI) covers U2's new timed tests (NFR2.7–NFR2.9) the same way it already covers U1's.

## Deployment, promotion, rollback, secrets management

Unchanged from U1: no deployment in U2 (U9's concern); code rollback is still reverting the squash-merge commit; no new secret.
