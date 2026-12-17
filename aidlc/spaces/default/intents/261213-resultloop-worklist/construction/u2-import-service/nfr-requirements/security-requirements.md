# Security Requirements — U2 Import service (`u2-import-service`)

Inputs: `construction/u2-import-service/functional-design/functional-spec.md` (functional-spec), `construction/u2-import-service/functional-design/rules.md` (rules BR7–BR10), `construction/u1-walking-skeleton/nfr-requirements/security-requirements.md` (U1's threat model and security requirements, which hold unchanged), `inception/requirements-analysis/requirements.md` (requirements NFR4, NFR6), and the answers in `nfr-requirements-questions.md` (Q2, confirmed 2026-12-16).

## Deployment shape

Unchanged from U1: one user, synthetic data only, no sign-in, HTTPS and the AWS boundary owned by U9 and Infrastructure Design. U2 widens the load endpoint's behaviour (modes, matching, rejections, flags) but does not widen the attack surface U1 already covers — same upload path, same size/row limits, same CSV reader.

## Requirements

| ID | Requirement | Applies to | Check |
|----|-------------|-----------|-------|
| NFR6.8 | The `mode` request field is validated against the two allowed literals (BR7.1) before any row is read; an unrecognised or missing value refuses the request and changes nothing. | Load endpoint | Back-end test with a missing, blank, and unrecognised `mode` value |
| NFR6.9 | The duplicate-match lookup (BR7.3) and the field-merge on an update (BR7.4) use the same parameterised-query storage layer U1 established; no row value is interpolated into a query string. | Load endpoint | Back-end test with a patient_id, test_type or lab value containing a SQL metacharacter (`'`, `;`, `--`) that stores and matches as plain text |
| NFR6.10 | A rejected row's reason (BR8.5) and a flagged row's `missing_information` text (BR9.1) are both drawn from the fixed reason strings in rules.md, never built from the row's own raw value; the raw value is never echoed back in a message. | Load response | Back-end test with a row holding `<script>` or other markup in a non-patient_id field, confirming the summary carries only the fixed reason string |
| NFR9.8 | The load event's new counts (`results_added`, `results_updated`, `rows_rejected`, `rows_flagged`) are logged as counts only; no rejected row's number, reason text, or any field value is written to the log (Q2). | Back end | Back-end test capturing logs during a load with rejected and flagged rows, confirming only counts appear |
| NFR4.3 | Add on top's duplicate-match fields (patient_id, test_type, date_ordered, lab) and ledger-entry replacement (BR7.5) operate only on the project's synthetic fixtures; no real patient data is introduced by a repeated or matching load. | Back end | Review; fixtures stay synthetic per NFR4.1 |

## Threats considered

| Threat | Handling |
|--------|----------|
| SQL injection via a matched field's value (new in U2: values now feed a lookup, not just a stored row) | NFR6.9 |
| A crafted value or rejection reason reflected back to the client as markup | NFR6.10 |
| An invalid `mode` used to bypass the all-or-nothing/refusal behaviour | NFR6.8 |
| Row content or patient IDs leaking into logs through the new summary counts | NFR9.8 |
| Everything already covered by U1 (oversized/endless upload, malformed CSV, secrets, CORS, dependency pinning, no sign-in) | Unchanged; see U1's security-requirements.md |
