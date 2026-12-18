# Security Requirements — U4 Marking and ledger service (`u4-marking-ledger-service`)

Inputs: `construction/u4-marking-ledger-service/functional-design/rules.md` (BR18–BR20), `construction/u4-marking-ledger-service/functional-design/entities.md`, `inception/requirements-analysis/requirements.md` (NFR6, NFR9, NFR10), `construction/u1-walking-skeleton/`, `construction/u2-import-service/` and `construction/u3-worklist-rules/nfr-requirements/security-requirements.md` (carried forward unchanged), and the answers in `nfr-requirements-questions.md` (Q1–Q3, confirmed 2026-12-17).

All data is synthetic; no real patient data is in scope (project rules). U4 is the first Unit to add a write path beyond U2's load and the first to key queries by `patient_id` alone.

## NFR6.14 — Parameterised lookups on every new endpoint

`POST /marks` (`result_id` lookup), `DELETE /marks/{mark_id}` (`entry_id`/`source` lookup, BR19.4) and `GET /patients/{patient_id}/ledger` / `GET /done` (`patient_id`/closing-mark lookups, BR18.2, BR20.1) all bind their parameters, never concatenate them into SQL — the same convention U1's storage layer, U2's duplicate matching and U3's clinician filter already use (NFR6.11, carried forward unchanged). `patient_id` is file-sourced text with no format validation (U1's entities.md); a value containing `'`, `;` or `--` simply matches no rows, exactly like U3's clinician filter today.

## NFR6.15 — No leak of a file-sourced id through Undo's 404 (BR19.4)

`DELETE /marks/{mark_id}` answers 404 with the same wording whether `mark_id` does not exist at all or exists only as a `source="file"` row — reusing U3's BR17.3 "a 404 names the unknown id" convention (NFR6.11's spirit: never reveal through an error message more than the request already implied). A coordinator cannot distinguish "no such id" from "that id exists but is not undoable this way."

## NFR6.16 — Text fields carried into the ledger and Done views stay plain text

`DoneItem` and `LedgerView`/`LedgerEntry` carry the same file-sourced text fields (`patient_name`, `test_type`, `lab`, `lab_range`, `ordering_clinician`) U1's `WorklistItem` already carries; they are rendered as plain text only, never interpreted as markup or logged raw — carrying forward U1's NFR6 protection and U3's BR17.4 (entities.md).

## NFR9.10 — Log lines for marking and undo built from an allow-list only

A `POST /marks`, `DELETE /marks/{mark_id}` or load-bearing failure logs only `result_id`/`mark_id`/`patient_id`/`entry` (identifiers and the mark value, never free text) and the error class — "Log lines are built only from an allow-list of fields," the exact wording U1 established and U3's NFR9.9 carried forward (nfr-design/security-design.md, u3-worklist-rules). `patient_name`, `test_type` free text and any note-like field are never logged.

## NFR10.2 — No new authorization boundary; double-submit protection is not a security control

This app has no authentication or per-coordinator identity (NFR10, carried forward: a single trusted coordinator, synthetic data). BR18.5's 2-second double-submit dedupe exists only to satisfy FR11.5's "one tap, one mark" behaviour; it adds no rate-limit, no auth check, and is explicitly not relied on to prevent deliberate repeated marking — a coordinator who taps "No response" several times outside the window legitimately raises that patient's score (the intended behaviour for a genuinely hard-to-reach patient, US5.2), not something this Unit treats as abuse (Q2).

## Threats considered

| Threat | Mitigation |
|--------|------------|
| SQL injection via `result_id`, `mark_id`, `patient_id` | Parameterised binding everywhere (NFR6.14) |
| Enumerating file-sourced ledger ids via Undo's error behaviour | Identical 404 wording for "not found" and "not coordinator-sourced" (NFR6.15) |
| Sensitive free text reaching logs on a mark/undo failure | Allow-list-only logging (NFR9.10) |
| Scripted/rapid `POST /marks` spam inflating scores | Explicitly out of scope — no auth boundary exists to protect (NFR10.2); not a defect |
