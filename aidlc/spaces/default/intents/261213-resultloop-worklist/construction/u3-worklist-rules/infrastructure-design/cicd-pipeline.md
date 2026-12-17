# CI/CD Pipeline — U3 Worklist rules (`u3-worklist-rules`)

Inputs: `construction/u3-worklist-rules/nfr-design/logical-components.md`, `security-design.md`, `construction/u3-worklist-rules/nfr-requirements/tech-stack-decisions.md`, `construction/u2-import-service/infrastructure-design/cicd-pipeline.md` (the two-workflow structure U3 extends unchanged), team practices, and the answers in `infrastructure-design-questions.md` (Q1, Q2, confirmed 2026-12-17).

U3 adds no new trigger, job, environment or secret. It runs inside the same back-end workflow U1/U2 built, with new test cases and a grown (additive) contract file.

## Triggers, concurrency, secret scan

Unchanged from U1/U2.

## Back-end workflow — what U3 adds

The same ordered steps from `lab-followup-be/.github/workflows/ci.yml` run unchanged; U3 changes what two of them check, per the two new endpoints `functional-spec.md` (`construction/u3-worklist-rules/functional-design/functional-spec.md`) defines:

| Step | Change for U3 |
|------|-----------------|
| **Contract drift** (step 7) | `openapi.json` gains `GET /worklist` (with the `clinician` query parameter, BR17.1) and `GET /results/{result_id}` (BR17.3), both additive per `functional-spec.md`; the same drift check fails if the committed file doesn't match what `app.openapi()` generates |
| **Tests with coverage** (step 8) | Includes U3's new test cases: band decision (BR11), open-item rules (BR12), both overdue clocks (BR13), the priority score and its parts (BR14), stable ordering (BR15), reason/next-step precedence (BR16), the clinician filter and item-detail 404 (BR17), and the security-design cases (NFR6.11–6.13, NFR5.2, NFR9.9 — parameterised filter, plain-text rendering, safe 404 body, fixed vocabulary, logging restraint). Still gated at 80% line coverage (NFR7.1). |

No new step, no new job, no new permission.

## Front-end workflow — what U3 adds

Unchanged structure. Step 8 ("Contract types") regenerates TypeScript types from the back end's grown `openapi.json` and fails on drift exactly as U1/U2 built it; no front-end behaviour change in U3 (the worklist/item-detail screens are U6/U7's), so this step only needs the types to stay in sync.

## Stage → gate mapping

Unchanged from U1/U2's table; the same gates (secret scan, locked install, lint/format/type check, contract drift, tests with coverage, end-to-end, one reviewer's approval) now also guard U3's added behaviour, with no new gate.

## Ordering across the two repos

Unchanged pattern: U3's back-end pull request merges first (growing `openapi.json` additively), then a later front-end pull request (U6/U7) regenerates types and builds the worklist/item-detail UI against the new endpoints. U3 itself needs no front-end pull request.

## Deployment, promotion, rollback, secrets management

Unchanged from U1/U2: U3 introduces no new deployable and no new secret (tech-stack-decisions.md); deployment, promotion and rollback remain U9's concern, carried unchanged.
