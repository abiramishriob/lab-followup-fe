# Functional Design Questions — U2 Import service (`u2-import-service`)

Inputs: `inception/units-generation/unit-of-work.md` (unit-of-work, U2), `inception/units-generation/unit-of-work-story-map.md` (unit-of-work-story-map, US2.2–US2.4), `inception/user-stories/stories.md` (US2.2–US2.4), `inception/requirements-analysis/requirements.md` (FR2–FR5), `construction/u1-walking-skeleton/functional-design/` (entities.md, rules.md, functional-spec.md).

U2 owns the full behaviour of the load endpoint: Clear existing vs Add on top, duplicate matching, all-or-nothing storing, refusals and limits, rejected rows, the load summary, scan-format and unit parsing, and missing-information flags. U1 already decided field casing (snake_case), the contract's final shapes, and that a load replaces everything (U2 now replaces that with Clear existing / Add on top). These questions cover only what U1 left open for U2.

Write your choice after each `[Answer]:` tag (a letter, or your own words for X).

## Q1. [Back-end developer] How "Add on top" updates a matched duplicate

AC2.2.2 says a matched duplicate (same `patient_id`, `test_type`, `date_ordered`, `lab`) has its fields updated and keeps its mark and ledger entries, counted once as "updated" (FR2.3). The new row may carry a different `value`, `date_resulted`, or other fields than the stored one.

A. Full overwrite: every field from the new row replaces the stored row's fields (except the result's own id, mark and ledger links), even if the new row's field is blank
B. Overwrite only non-blank fields: a blank field in the new row leaves the stored value as it is; a non-blank field replaces it
C. Overwrite only the fields most likely to change after a load (value, date_resulted, date_reviewed, followup_action, followup_note, urgency_note), leaving identity fields (patient_name, ordering_clinician) as first stored
X. Other (please specify)

[Answer]: B

## Q2. [Back-end developer] Merging file-seeded contact attempts on repeat "Add on top"

AC2.2.3 says reloading the same file on top must not double-count contact attempts: 2 attempts in the file stay 2 file-seeded ledger entries, not 4, and in-app No response marks are untouched (FR13.2).

A. Replace this result's file-seeded ledger entries each time it is matched: delete the old file-seeded entries for that result and add new ones built from the new row's `contact_attempts`/`contact_outcome`, leaving in-app-marked entries alone
B. Never add file-seeded entries again once a result has been loaded once; only the first load seeds the ledger for a given result
C. Compare the new row's attempt count to what is already file-seeded for that result and add the difference only
X. Other (please specify)

[Answer]: A

## Q3. [Back-end developer] What "all-or-nothing" covers for a load

AC2.2.4 and BR4.2 (U1) say a failed load leaves nothing changed. U2 adds per-row outcomes (rejected, flagged, updated) inside one load.

A. The whole load — parsing every row, matching duplicates, and storing — happens in one storage transaction; any unexpected failure during storing rolls back everything from this file, but a row rejected by validation (FR2.4) is an expected per-row outcome, not a failure that aborts the load
B. Parsing and validation happen first and must all succeed before any row is stored; a single invalid row fails the whole load
C. Each row is stored as soon as it is parsed; a failure partway keeps the rows already stored and reports how many
X. Other (please specify)

[Answer]: A

## Q4. [Back-end developer] Clear existing sequencing

FR2.2 says Clear existing asks once more, then removes all results, marks and ledgers before loading. U1 already has a `POST /results/clear` endpoint declared as 501.

A. Clear existing is the `mode` parameter on the load endpoint itself (FR2.2's addition to `POST /results/load` from the functional-spec table): the same request that uploads the file also says whether to clear first, and the back end clears and loads in one call
B. The front end calls `POST /results/clear` first (which U2 now builds out), waits for it to succeed, then calls `POST /results/load` with the file
C. Either is acceptable; the API documents both and the front end picks one
X. Other (please specify)

[Answer]: A

## Q5. [Back-end developer] Mammogram and CT scan value formats (the full set)

AC2.4.3 and AC2.4.4 give examples: mammogram accepts `BI-RADS 4`, `Category 4`, or `4`; CT accepts `suspicious` (lower case). U1's `banding.py` already reads plain CT findings and 1–5 mammogram categories case-insensitively; U2 adds the richer scan text.

A. Mammogram: accept an integer 1–5 alone, or that integer prefixed (case-insensitively) with "BI-RADS " or "Category "; nothing else reads. CT: accept "No finding", "Indeterminate", or "Suspicious" case-insensitively, exactly as already parsed; no further prefixed forms
B. Mammogram and CT both accept their category word prefixed with an explanatory phrase (for example "Suspicious nodule"), matched by whether the recognized word appears anywhere in the text
C. Only the exact forms named in the acceptance criteria are recognized; any other text, including a differently worded prefix, is "Missing information: value"
X. Other (please specify)

[Answer]: A

## Q6. [Back-end developer] Unit check for numeric tests

AC2.4.5 says a glucose value with unit `mmol/L` (catalogue unit `mg/dL`) is "Missing information: value" with no band — the unit itself is wrong, so the value is not trusted even though it is numeric. BR2.2 (U1) already requires the unit to equal the catalogue unit, case/space-insensitively, for banding.

A. Unchanged from U1's BR2.2: a numeric test whose unit does not match the catalogue unit (ignoring case and surrounding spaces) is "Missing information: value" and unbanded; no unit conversion is attempted
B. The back end converts common equivalent units (mmol/L to mg/dL, etc.) before comparing, and only an unrecognized unit is flagged
C. A missing or blank unit is treated as "assume the catalogue unit"; only a present, different unit is flagged
X. Other (please specify)

[Answer]: A

## Q7. [Back-end developer] Order of checks for the load summary

FR2.4–FR2.5 and AC2.3.1 need the back end to classify each row (skipped for no patient_id, rejected, flagged, added, or updated) and total them in one summary.

A. Per row: first check for a blank patient_id (skip and count as rejected with reason "No patient ID"); otherwise check for a stored duplicate match (Q1) and classify as added or updated; independently of added/updated, run the missing-information checks (FR4.1) and add the row to `rows_flagged` if any apply
B. Rejected and flagged are mutually exclusive: a row that would be flagged for missing information is reported as rejected instead, with the missing field named as the rejection reason
C. Flag first, then only check for a duplicate match if the row is not flagged
X. Other (please specify)

[Answer]: A

## Q8. [Back-end developer] Date validation for `date_ordered`

AC2.4.6 flags a `date_ordered` that is not a real date or is after the as-of date, for missing information. U1's `_is_real_date` helper already validates `date_resulted` as a real ISO date for banding (BR2.2); FR4.1 extends the same real-date check to `date_ordered`, plus the as-of-date comparison.

A. Reuse U1's real-date check unchanged (ISO `YYYY-MM-DD`, must parse as a real calendar date) for `date_ordered`, and additionally flag it when the parsed date is strictly after today's date (server clock, UTC) — FR4.1 "a date that is not a real date or lies after the as-of date"
B. Accept a wider set of date formats for `date_ordered` than the strict ISO format U1 uses for `date_resulted`
C. Only check that `date_ordered` parses as a real date; do not compare it to today's date
X. Other (please specify)

[Answer]: A

## Consolidated Summary Confirmation

- Looks correct
- Request changes

[Answer]: Looks correct
