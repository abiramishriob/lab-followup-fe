# Security Design — U2 Import service (`u2-import-service`)

Inputs: `construction/u2-import-service/nfr-requirements/security-requirements.md` (security-requirements), `observability-requirements.md`, `tech-stack-decisions.md`, `construction/u2-import-service/functional-design/functional-spec.md` (functional-spec), `construction/u1-walking-skeleton/nfr-design/security-design.md` (U1's upload pipeline, output encoding, and error shape, all unchanged), and the answers in `nfr-design-questions.md` (Q2, confirmed 2026-12-16).

## Trust boundary

Unchanged from U1: the CSV file is the one untrusted input; everything the browser sends is checked again on the back end; no sign-in. U2 does not widen the boundary — it widens what happens to an already-validated row.

## Validating `mode` before any row is read (NFR6.8)

`mode` is read and checked against the two literals `clear_existing` / `add_on_top` as the first step after U1's existing upload-validation pipeline (empty file, not-CSV, no header, size/row limits) and before the Loader opens the match-lookup query or reads a single data row. A missing or unrecognised `mode` refuses with 400 and changes nothing, following the same `LoadRefused(status, message)` → `{message}` shape U1 established.

## Parameterised matching and merge (NFR6.9)

Q2 keeps matching inside the existing Loader service, which already goes through the storage module for every query (U1's `security-design.md` "One error shape everywhere"). The bulk match-lookup query (performance-design) and the bulk insert/update/delete statements all use SQLAlchemy Core's parameter binding, the same as U1's `replace_all` — no row value (patient_id, test_type, date_ordered, lab, or any other field) is ever interpolated into SQL text. A value containing `'`, `;` or `--` is bound as a literal parameter and matches or stores as plain text.

## Fixed reason text only (NFR6.10)

- A rejected row's reason (BR8.5: "No patient ID") and a flagged row's `missing_information` entries (BR9.1: "Unknown test type", "date_ordered", "value") are drawn from a fixed, finite set of strings defined in rules.md. The Loader never formats a raw field value into a reason string.
- The load response's `rows_rejected` list carries `row_number` (an integer the Loader already tracked) and the fixed reason text — never the row's own patient_id or any other field.
- This reuses U1's output-encoding discipline (React text children, no `dangerouslySetInnerHTML`) unchanged; U2 adds no new rendering path.

## Logging restraint (NFR9.8)

The `load` event's new fields (`results_added`, `results_updated`, `rows_rejected`, `rows_flagged`, `mode`) are all counts or the mode literal — never a row number, a reason string, or a field value. This extends U1's field allow-list mechanism (observability-design) rather than bypassing it: the formatter still drops any key not on the list, and the five new keys are added to that list, not logged through a side channel.

## Everything else

Unchanged from U1: the streaming upload cap, CSV validation pipeline, cross-origin allow-list, secrets/configuration, dependency pinning, synthetic-data-only fixtures, and the not-built-endpoint behaviour. See `construction/u1-walking-skeleton/nfr-design/security-design.md`.

## Threats considered (new in U2)

| Threat | Handling |
|--------|----------|
| SQL injection via a matched field feeding the new bulk lookup query | NFR6.9 — parameter binding, never string interpolation |
| A crafted value reflected back through a rejection or flag reason | NFR6.10 — fixed reason strings only |
| Row content or patient IDs leaking into the extended `load` log event | NFR9.8 — field allow-list, counts and mode only |
| An invalid or missing `mode` used to reach row-level logic without a valid storage action | Checked first, before any row is read |
