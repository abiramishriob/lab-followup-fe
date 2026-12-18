# NFR Requirements Questions — U4 Marking and ledger service (`u4-marking-ledger-service`)

Inputs: `construction/u4-marking-ledger-service/functional-design/functional-spec.md`, `construction/u4-marking-ledger-service/functional-design/rules.md` (BR18–BR20), `construction/u1-walking-skeleton/`, `construction/u2-import-service/` and `construction/u3-worklist-rules/nfr-requirements/` (security requirements and tech stack, which hold unchanged), `inception/requirements-analysis/requirements.md` (NFR3, NFR6, NFR9, NFR10).

U4 is the first Unit to add real write paths beyond U2's load (`POST /marks`, `DELETE /marks/{mark_id}`) and two new read paths keyed by `patient_id` (`GET /done`, `GET /patients/{patient_id}/ledger`). The person asked to move construction quickly, so these points are decided here rather than asked, each noted with its reasoning.

**Mode:** chat (left to the architect, per the person's standing request to move quickly)

## Q1. [Architect] Parameter safety on the new write and patient-keyed endpoints

`POST /marks` takes `result_id`/`mark` in the body; `DELETE /marks/{mark_id}` and `GET /patients/{patient_id}/ledger` take path parameters; `functional-spec.md`'s BR18.2 exclusion and BR20.4's count both filter by values that ultimately come from stored, file-loaded text (`patient_id`).

[Answer]: Every one of these values is bound as a query parameter, the same pattern U1–U3 already use (`find_by_id`, the clinician filter) — never string-concatenated into SQL. `patient_id` is file-sourced text (U1's entities.md) and is never validated against a fixed format, exactly like U3's clinician filter; a value containing `'`, `;` or `--` simply matches nothing (NFR6.11, carried forward). No new injection surface.

## Q2. [Architect] Does the 2-second double-submit dedupe (BR18.5) need an abuse-resistance control?

`functional-spec.md`'s §8 flagged this for NFR Requirements: could a coordinator (or a scripted client) spam `POST /marks` to inflate a patient's unanswered-contact score?

[Answer]: No new rate-limit or auth control. This app has no authentication boundary (carried-forward NFR10 decision: a single trusted coordinator, synthetic data, no real patient harm possible) — BR18.5 only protects against an accidental double-tap, as FR11.5 asks; it is explicitly not a security control (functional-spec §7's accepted-limitation note already says so). A coordinator who deliberately taps "No response" many times outside the 2-second window legitimately raises that patient's score, which is the intended behaviour for a genuinely hard-to-reach patient (US5.2) — not abuse to guard against.

## Q3. [Architect] Any new tech-stack or index addition for the new patient-keyed queries

U4 adds the first queries filtered by `ledger_entries.patient_id` alone (the ledger view, BR20.1, and the new `count_unanswered_contacts`, BR20.4); the existing `ix_ledger_result_source` index is keyed by `(result_id, source)`, not `patient_id`.

[Answer]: Add one new index, `ix_ledger_patient` on `ledger_entries.patient_id`, alongside the existing `ix_ledger_result_source` — a plain additive migration-free index (SQLite/SQLAlchemy Core, same as U1/U2's existing indexes), not a new library or service. At the demo scale (NFR2's budget, already carried forward) this is a safety margin rather than a measured necessity, but it is the obvious, free fix for the one new access pattern U4 introduces. No other tech-stack change: Python/FastAPI, SQLAlchemy 2 Core over SQLite, uv, pytest/pytest-cov, Ruff all carried forward unchanged.

## Consolidated Summary Confirmation

- Looks correct
- Request changes

[Answer]: Looks correct
