# Tech Stack Decisions — U2 Import service (`u2-import-service`)

Inputs: `construction/u2-import-service/functional-design/functional-spec.md` (functional-spec), `construction/u2-import-service/functional-design/rules.md` (rules), `construction/u1-walking-skeleton/nfr-requirements/tech-stack-decisions.md` (U1's stack, which holds for the whole project), and the answers in `nfr-requirements-questions.md` (Q1, confirmed 2026-12-16).

U2 makes no new language, framework or storage-engine decisions: U1 already fixed Python/FastAPI/Uvicorn, SQLAlchemy 2 Core over SQLite reached through one storage layer, uv, pytest/pytest-cov and Ruff, and these hold unchanged. The one addition U2 needs is an index to keep `add_on_top`'s duplicate-match lookup inside U1's existing speed budget (Q1).

## Addition — Back end (`lab-followup-be`)

| Concern | Choice | Source |
|---------|--------|--------|
| Duplicate-match lookup (BR7.3) | A composite index on `(patient_id, test_type, date_ordered, lab)` on the Result table, added through the storage layer's existing schema-setup step (same mechanism U1 used for the table itself) | Q1; keeps `add_on_top` inside U1's NFR2 targets without relaxing them |

## Carried forward unchanged from U1

Language/framework, storage engine and access layer, dependency tooling, request/response shapes, logging format, test tooling, lint/format, and every configuration environment variable: see `construction/u1-walking-skeleton/nfr-requirements/tech-stack-decisions.md`. U2 introduces no new environment variable.

## Not decided here

- AWS services, the deploy workflow and rollback: unchanged, owned by Infrastructure Design and U9.
- Any row-count cap for `add_on_top` growth: considered and declined at mvp scope (nfr-requirements-questions.md Q3); not a tech-stack decision.
