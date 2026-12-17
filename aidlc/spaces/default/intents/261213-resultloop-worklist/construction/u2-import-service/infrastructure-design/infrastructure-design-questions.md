# Infrastructure Design Questions — U2 Import service (`u2-import-service`)

Inputs: `construction/u2-import-service/nfr-design/` (all seven documents), `construction/u2-import-service/functional-design/functional-spec.md` (functional-spec), `construction/u1-walking-skeleton/infrastructure-design/` (U1's deployment shape, CI pipeline and monitoring, which U2 extends), team practices (Deployment).

U1 already built U2's whole deployment shape: two local processes, one SQLite file, GitHub Actions CI in both repos, no cloud resources until U9. U2 adds no new service, process or environment — the only infrastructure-relevant addition is the composite index (tech-stack-decisions) and the extra timed tests from nfr-design. These questions cover only that.

Write your choice after each `[Answer]:` tag (a letter, or your own words for X).

## Q1. [Back-end developer] How the new composite index is created

nfr-design's tech-stack-decisions adds a composite index on (patient_id, test_type, date_ordered, lab) for the match lookup. U1's tables are created idempotently at start-up from the SQLAlchemy definitions (no migration tool yet).

A. Add the index to the same SQLAlchemy table definitions U1 created; it is created idempotently at start-up alongside the tables, the same mechanism, no new migration step
B. Introduce Alembic now, specifically to add this one index as a tracked migration
X. Other (please specify)

[Answer]: A

## Q2. [Back-end developer] CI timing factor for the new match-lookup test

cicd-pipeline (U1) runs timed performance tests with `RESULTLOOP_PERF_FACTOR` (1 locally, 3 in CI) to absorb CI runner noise. NFR2.9's match-lookup-under-5ms-per-row test is new in U2.

A. Reuse the same `RESULTLOOP_PERF_FACTOR` mechanism for NFR2.9's test, so CI and local runs share one timing-tolerance knob
B. Give NFR2.9 its own, separate timing-tolerance environment variable
X. Other (please specify)

[Answer]: A

## Consolidated Summary Confirmation

- Index creation: the composite index is added to the existing SQLAlchemy table definitions, created idempotently at start-up alongside the tables — no new migration step.
- CI timing: the new match-lookup test (NFR2.9) reuses U1's existing `RESULTLOOP_PERF_FACTOR` mechanism rather than introducing a second one.

Does this all look correct before I generate the artifacts?

- Looks correct
- Request changes

[Answer]: Looks correct
