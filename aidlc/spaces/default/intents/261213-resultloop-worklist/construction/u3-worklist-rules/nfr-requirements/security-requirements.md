# Security Requirements — U3 Worklist rules (`u3-worklist-rules`)

Inputs: `construction/u3-worklist-rules/functional-design/functional-spec.md`, `construction/u3-worklist-rules/functional-design/rules.md` (BR11–BR17), `construction/u1-walking-skeleton/nfr-requirements/security-requirements.md` and `construction/u2-import-service/nfr-requirements/security-requirements.md` (which hold unchanged), `inception/requirements-analysis/requirements.md` (NFR5, NFR6, NFR9), and the answers in `nfr-requirements-questions.md` (Q1, confirmed 2026-12-17).

## Deployment shape

Unchanged: one user, synthetic data only, no sign-in, HTTPS and the AWS boundary owned by U9 and Infrastructure Design. U3 adds no write path and no new deployable — it is a read-only library called by the back-end service's worklist and item-detail endpoints.

## Requirements

| ID | Requirement | Applies to | Check |
|----|-------------|-----------|-------|
| NFR6.11 | The `clinician` query parameter (BR17.1) is compared to the stored `ordering_clinician` column through the same parameterised-query storage layer U1/U2 already use; it is never concatenated into a query string. | Worklist endpoint | Back-end test with a `clinician` value containing a SQL metacharacter (`'`, `;`, `--`), confirming it matches nothing rather than erroring or altering the query |
| NFR6.12 | Every file-sourced text field `entities.md` declares on `WorklistItem` (patient name, lab, lab range, ordering clinician) is rendered as plain text, never interpreted as markup, even when it informs the reason or score breakdown. `WorklistItem` carries no raw note field — `Result.followup_note`/`Result.urgency_note` are not among its declared attributes (entities.md) and U3's endpoints never return them. | Worklist and item-detail endpoints | Back-end/front-end test with a patient name, lab, or clinician value containing `<script>` or other markup, confirming it renders as literal text |
| NFR6.13 | An unknown `result_id` on item detail (BR17.3) answers 404 naming only the `result_id` the client itself supplied (not a secret — the client already holds it); the error body never includes any stored field (patient name, lab, clinician) from another record. | Item detail endpoint | Back-end test requesting a non-existent and a malformed `result_id`, confirming the 404 names only the requested id and carries no other stored field |
| NFR5.2 | No reason, next-step, or score-breakdown label is ever built from clinical judgement or free text; every one is drawn from the fixed FR9 list (BR16.1–BR16.3) or the fixed `ScorePart.part` enum (entities.md), never generated or interpolated. | Worklist and item-detail endpoints | Review against rules.md; a test asserting every emitted `reason`, `next_step` and `score_parts[].part` value is a member of the fixed lists |
| NFR9.9 | The worklist and item-detail requests are logged with path, status and duration only, same as every other endpoint; no patient name, clinician name, or note text appears in a log line. | Back end | Back-end test capturing logs during a worklist and an item-detail request, confirming only counts/ids where already permitted (patient ID, carried from U1/U2) |
| NFR4.4 | The `unanswered_contacts` stub (and U4's eventual implementation) draws only on the project's synthetic fixtures; no real patient data is introduced through U3's scoring. | Back end | Review; fixtures stay synthetic per NFR4.1 |

## Threats considered

| Threat | Handling |
|--------|----------|
| SQL injection via the new `clinician` filter parameter | NFR6.11 |
| A crafted patient name, lab, or clinician value reflected as markup in the worklist, item detail, or a reason/step string | NFR6.12 |
| Information disclosure through a 404's error body (a stored field from another record leaking into the response) | NFR6.13 |
| A free-text or AI-generated reason/step line drifting from the fixed, non-clinical wording the project requires (NFR5) | NFR5.2 |
| Patient-identifying text leaking into logs through the new worklist/detail read paths | NFR9.9 |
| Everything already covered by U1/U2 (oversized/endless upload, malformed CSV, secrets, CORS, dependency pinning, no sign-in, load-time injection and reflection) | Unchanged; see U1's and U2's security-requirements.md |
