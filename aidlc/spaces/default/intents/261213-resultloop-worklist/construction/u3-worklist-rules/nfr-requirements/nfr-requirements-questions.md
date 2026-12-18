# NFR Requirements Questions — U3 Worklist rules (`u3-worklist-rules`)

Inputs: `construction/u3-worklist-rules/functional-design/functional-spec.md`, `construction/u3-worklist-rules/functional-design/rules.md` (BR11–BR17), `construction/u1-walking-skeleton/nfr-requirements/` and `construction/u2-import-service/nfr-requirements/` (U1/U2's security requirements and tech stack, which hold unchanged), `inception/requirements-analysis/requirements.md` (NFR2, NFR5, NFR6, NFR9, NFR10).

U3 is a library (read-only computation over U1/U2's stored data); it adds no file upload, no new write path, and no new deployable. The person asked (2026-12-17) to move construction quickly, so these two quick points are decided here rather than asked, each noted with its reasoning so it can be revisited.

**Mode:** chat (left to the architect, per the person's request to move quickly)

## Q1. [Architect] Clinician filter and "Unknown clinician" surfaces — injection and reflection

U3 adds a `clinician` query parameter (BR17.1) and clinician/patient text drawn from the loaded file appears verbatim in rows and messages ("No open items for \<clinician\>.").

[Answer]: The `clinician` filter is an exact-match parameterised comparison against the stored `ordering_clinician` column — same parameterised-query storage layer U1/U2 already use, no string concatenation. The filter value and every file-sourced text field (clinician name, patient name, lab, notes) are rendered as plain text only, never interpreted as markup, carrying forward U1's NFR6 protection (BR17.4). No new injection or reflection surface is introduced.

## Q2. [Architect] Any new tech-stack addition for the worklist/scoring query

U3's worklist read now computes band, score, overdue clocks and reason/step for every stored Result on each request, rather than U1's simple Abnormal-only filter.

[Answer]: No new index, library or infrastructure piece is needed. The computation is pure Python over already-fetched rows (no additional database round trip per item); at the demo scale (~300 rows, NFR2's 3-second target already budgeted by U1/U2), an in-memory sort and compute pass is well within budget. If the clinician filter benefits from an index later, add it to the existing `(ordering_clinician)` column — not needed now. Carried forward: U1's stack (Python/FastAPI, SQLAlchemy 2 Core over SQLite, uv, pytest/pytest-cov, Ruff) is unchanged.

## Consolidated Summary Confirmation

- Looks correct
- Request changes

[Answer]: Looks correct
