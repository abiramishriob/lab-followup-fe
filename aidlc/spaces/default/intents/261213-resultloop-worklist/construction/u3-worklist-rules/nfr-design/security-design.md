# Security Design — U3 Worklist rules (`u3-worklist-rules`)

Inputs: `construction/u3-worklist-rules/nfr-requirements/security-requirements.md` (NFR6.11–NFR6.13, NFR5.2, NFR9.9, NFR4.4), `tech-stack-decisions.md`, `construction/u3-worklist-rules/functional-design/functional-spec.md` and `rules.md` (BR17.1–BR17.4), `construction/u1-walking-skeleton/nfr-design/security-design.md` and `construction/u2-import-service/nfr-design/security-design.md` (the parameterised-query and output-encoding pattern this unit reuses, unchanged), and the answers in `nfr-design-questions.md` (Q1, Q2, confirmed 2026-12-17).

## Trust boundary

Unchanged: single-user demo, synthetic data only, no sign-in. U3 widens no boundary — it is a read-only computation over data U1/U2 already validated and stored.

## One response-building function (Q1 design)

Per Q1, the worklist and item-detail endpoints both call a single function — `build_worklist_item(result_row, as_of) -> WorklistItemResponse` — that is the only place in U3 that: (a) reads the file-sourced text fields `WorklistItem` actually declares (entities.md: `patient_name` from U1's base shape, plus U3's added `lab`, `lab_range`, `ordering_clinician`) off the stored row; (b) renders them as plain string fields on the response model (FastAPI/Pydantic serializes them as JSON string values, never as markup, same discipline as U1/U2's "output as text" rule); and (c) builds the computed fields (band, score, score_parts, reason, next_step, days_overdue) from the fixed enums and lists in entities.md/rules.md, never from free text. `WorklistItem` declares no raw note field — `Result.followup_note` and `Result.urgency_note` are not among its attributes (entities.md), so `build_worklist_item` never reads or returns them; U3's endpoints carry no note text at all. Centralising the declared-field rendering in one function is what makes NFR6.12 and NFR5.2 checkable in one place instead of per-endpoint.

```
def build_worklist_item(row, as_of) -> WorklistItemResponse:
    # one function; both GET /worklist and GET /results/{id} call it
    score, parts, reason, step = score_item(row, as_of)       # BR14, BR16 — fixed vocab only
    return WorklistItemResponse(
        patient_name=row.patient_name,      # plain string field, not interpolated into markup
        ordering_clinician=row.ordering_clinician,
        lab=row.lab, lab_range=row.lab_range,   # same: plain string fields, as entities.md declares
        band=band_of(row), score=score, score_parts=parts,
        reason=reason, next_step=step, days_overdue=days_overdue(row, as_of),
    )
```

## Parameterised clinician filter (NFR6.11)

The `clinician` query parameter (BR17.1) is compared to the stored `ordering_clinician` column through the existing SQLAlchemy Core parameter binding U1/U2 already use for every query — never string-concatenated into SQL text. A value containing `'`, `;` or `--` is bound as a literal and matches nothing rather than altering the query.

## Plain-text rendering (NFR6.12)

Every file-sourced text field `WorklistItem` declares (`patient_name`, `lab`, `lab_range`, `ordering_clinician` — entities.md) is what `build_worklist_item` reads and returns on the response model as a plain string field; FastAPI/Pydantic serializes it as a JSON string value. The front end (owned by U6/U7) renders it as React text children, the same discipline U1 established — no field is ever passed through `dangerouslySetInnerHTML` or interpolated into a template string. A value containing `<script>` or other markup round-trips as literal text. `Result.followup_note` and `Result.urgency_note` are not declared on `WorklistItem` and are never read by `build_worklist_item`, so U3's endpoints carry no raw note text to protect or leak.

## Safe 404 body (NFR6.13)

BR17.3's 404 for an unknown `result_id` names only the id the client itself supplied (not a secret, and useful for the client to confirm what it asked for); `build_worklist_item` is never called for the 404 path, so no other record's stored field can leak into the error body. The 404 handler's only inputs are the path parameter and a fixed message template.

## Fixed, non-clinical vocabulary (NFR5.2)

`score_item`'s `reason` and `next_step` are drawn only from the fixed FR9 list (BR16.1–BR16.3); `score_parts[].part` is drawn only from the fixed enum in `entities.md`. Neither is ever built by string formatting a row value into a template — this is enforced by `score_item` returning only members of those two fixed sets, never a constructed string.

## Logging restraint (NFR9.9)

The worklist and item-detail requests are logged through the existing path/status/duration logger (unchanged from U1/U2): the `path` field holds the route template, never the raw path with its `clinician` value or `result_id` interpolated, and no patient name, clinician name, lab/lab-range text, or score breakdown is added to the log line. This extends U1's field allow-list mechanism (U1's security-design.md: "Log lines are built only from an allow-list of fields") rather than bypassing it — the allow-list for these two new endpoints carries only `path`, `status` and `duration`, with no patient ID or other row field added to it.

## Synthetic data only (NFR4.4)

The `unanswered_contacts(patient_ids)` stub this unit calls out to (U4's eventual interface) is exercised only against the project's synthetic fixtures in tests; no real patient data path exists for U3 to carry.

## Everything else

Unchanged: HTTPS boundary, no sign-in, secrets/configuration, dependency pinning — see `construction/u1-walking-skeleton/nfr-design/security-design.md`.

## Threats considered (new in U3)

| Threat | Handling |
|--------|----------|
| SQL injection via the new `clinician` filter | NFR6.11 — parameter binding |
| A crafted patient name, lab, lab range, or clinician value reflected as markup anywhere `build_worklist_item` is used | NFR6.12 — plain string fields, one chokepoint, no note field in scope |
| Information disclosure through the item-detail 404 body | NFR6.13 — 404 path never calls `build_worklist_item` |
| A reason/step/score-part string drifting from the fixed, non-clinical wording the project requires | NFR5.2 — `score_item` returns only fixed-set members |
| Patient-identifying text leaking into logs through the new read endpoints | NFR9.9 — unchanged allow-list logger |
