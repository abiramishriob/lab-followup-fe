# Business Rules — U2 Import service (`u2-import-service`)

Inputs: `inception/units-generation/unit-of-work.md` (unit-of-work, U2), `inception/units-generation/unit-of-work-story-map.md` (unit-of-work-story-map), `inception/requirements-analysis/requirements.md` (FR2–FR5), `inception/user-stories/stories.md` (US2.2–US2.4), `construction/u1-walking-skeleton/functional-design/rules.md` (U1 rules BR1–BR6), `entities.md`, and the answers in `functional-design-questions.md` (Q1–Q8, confirmed 2026-12-16).

U2 replaces U1's skeleton-only load rule (every load always replaced everything) and the scan-format gap in U1's banding check, and adds the full behaviour the unit owns: Clear existing / Add on top, duplicate matching, missing-information flags, scan-format and unit parsing, and the load summary. Groups continue from U1's BR1–BR6. Bands remain demo sorting rules, never a clinical judgement (project rules, NFR5).

```yaml
rules:
  # ---- Group 7: Clear existing / Add on top ----
  - id: BR7.1
    statement: Every load names a mode, clear_existing or add_on_top, carried on the same request as the file.
    category: validation
    applies_to: LoadRequest
    trigger: a load is requested
    logic: IF mode is missing or not one of the two allowed values THEN refuse the request with a message naming the problem
    violation: refused, stored data unchanged
    source: [FR2.2, FR2.3, Q4]
    note: supersedes U1's always-replace load rule; the front end's own confirmation dialog for clear_existing is U5's concern, not checked again here.
  - id: BR7.2
    statement: A load with mode clear_existing removes every stored Result, Mark and LedgerEntry before storing the file's rows.
    category: policy
    applies_to: Result, Mark, LedgerEntry
    trigger: a load with mode = clear_existing passes the row-level checks (Group 8)
    logic: IF mode = clear_existing THEN delete all Results, Marks and LedgerEntries in the same transaction that stores the new rows, so the load is still all-or-nothing (BR8.6)
    violation: n/a
    source: [FR2.2, FR14.2]
  - id: BR7.3
    statement: A load with mode add_on_top matches each row to a stored Result by patient_id, test_type, date_ordered and lab, all compared exactly as stored (case and spacing kept).
    category: policy
    applies_to: Result
    trigger: a row is stored under mode = add_on_top
    logic: IF a stored Result exists whose patient_id, test_type, date_ordered and lab are identical to the row's THEN it is a match (update, BR7.4) ELSE it is a new Result (add)
    violation: n/a
    source: [FR2.3, AC2.2.2, Q1]
  - id: BR7.4
    statement: Updating a matched Result overwrites only the fields the new row carries a non-blank value for; the Result's id, Mark and LedgerEntry references never change.
    category: policy
    applies_to: Result
    trigger: a row matches a stored Result (BR7.3)
    logic: FOR EACH field on the incoming row, IF the row's value is non-blank THEN replace the stored field's value ELSE keep the stored value unchanged; band is recomputed from the merged row, exactly as for a new row, by U1's banding rules
    violation: n/a
    source: [FR2.3, AC2.2.2, Q1]
  - id: BR7.5
    statement: A matched Result's file-seeded ledger entries are replaced by the new row's contact attempts; coordinator-made entries and every other Result's entries are untouched.
    category: policy
    applies_to: LedgerEntry
    trigger: a row is stored, matched or new, under any mode
    logic: >
      Delete every LedgerEntry for this Result whose source = file; then, IF the
      row's contact_attempts is a positive whole number AND contact_outcome
      reads "no response" (case-insensitive) THEN create that many fresh
      LedgerEntry rows with source = file, entry = "No response", recorded_at =
      the load's timestamp. A row with no contact_attempts, or a
      contact_outcome other than "no response", creates none.
    violation: n/a
    source: [FR13.2, AC2.2.3, Q2]
    note: runs for a newly added Result too (nothing to delete, same create step), so one load path covers add and update.

  # ---- Group 8: Refusals, limits and transaction scope ----
  - id: BR8.1
    statement: An empty file is refused with a message saying the file is empty.
    category: validation
    applies_to: Load
    trigger: the uploaded file has no bytes
    logic: IF the file body is empty THEN refuse with "The file is empty."
    violation: refused, stored data unchanged
    source: [FR2.6]
    note: completes U1's header-column check, which left the exact refusal wording to U2.
  - id: BR8.2
    statement: A file that does not read as CSV is refused with a message saying so.
    category: validation
    applies_to: Load
    trigger: the uploaded file is not a readable, well-formed CSV
    logic: IF the file cannot be parsed as CSV (unterminated quote, binary content, etc.) THEN refuse with "The file is not a valid CSV file."
    violation: refused, stored data unchanged
    source: [FR2.6]
  - id: BR8.3
    statement: A CSV file whose header row has no patient_id column is refused with a message saying so.
    category: validation
    applies_to: Load
    trigger: the file parses as CSV but its first row lacks a patient_id column
    logic: IF the header row does not contain patient_id THEN refuse with "The file is missing its header row or the patient_id column."
    violation: refused, stored data unchanged
    source: [FR2.1, FR2.6]
  - id: BR8.4
    statement: A file over 5 MB or over 5,000 data rows is refused with a message stating both limits, whatever the front end already checked.
    category: validation
    applies_to: Load
    trigger: the uploaded file is received
    logic: IF file size > 5 MB OR data rows (header excluded) > 5000 THEN refuse with "Files are limited to 5 MB and 5,000 rows."
    violation: refused, stored data unchanged
    source: [FR2.7, NFR6]
    note: unchanged from U1's size/row-count check; restated here because U2 now owns the complete refusal set.
  - id: BR8.5
    statement: A row with a blank patient_id is not stored, is counted as rejected with reason "No patient ID", and the load continues with the remaining rows.
    category: validation
    applies_to: Result
    trigger: a row in an accepted file has an empty or whitespace-only patient_id
    logic: IF patient_id (trimmed) is empty THEN add it to rows_rejected with reason "No patient ID" and do not store it; continue to the next row
    violation: row rejected; the rest of the load proceeds
    source: [FR2.4]
    note: this is U2's only rejection reason; every other row with a readable patient_id is stored (added or updated), possibly flagged (BR9.1).
  - id: BR8.6
    statement: A load is one transaction: parsing and classifying rows (add, update, reject, flag) happen first, and storing every row happens together; an unexpected failure during storing leaves the earlier stored data exactly as it was.
    category: constraint
    applies_to: Load
    trigger: the file passes the refusal checks (BR8.1–BR8.4)
    logic: >
      Read and classify every row (add / update / reject per BR7.3, BR8.5) without
      writing to storage; then write every added Result, updated Result, deleted
      and created LedgerEntry, and (for clear_existing) the deletions of BR7.2,
      inside one storage transaction. IF any part of that transaction fails
      unexpectedly THEN roll it back entirely and report the load failed
      (U1's all-or-nothing rule); a row rejected for BR8.5 is a normal outcome and never triggers
      a rollback.
    violation: "The file could not be loaded. Nothing was changed." (unexpected failure only)
    source: [FR2.8, AC2.2.4, Q3]
    note: >
      Refines U1's all-or-nothing rule now that a load has three row outcomes
      instead of one. "Unexpected" means the storage layer itself cannot
      complete the write — a database connection drops mid-transaction, a
      disk write fails, or the process is killed partway through. It never
      means a row-level outcome that BR8.5 or BR9.1 already classifies (a
      blank patient_id, an unreadable value, a bad date): those are expected
      per-row results that still let the load succeed. If every row in the
      file is rejected (BR8.5), the load still succeeds with results_added =
      results_updated = 0 and every row in rows_rejected — that is not an
      unexpected failure either.

  - id: BR8.7
    statement: Stored text, including a quoted field holding commas, quotes or line breaks, is kept exactly as read.
    category: constraint
    applies_to: Result
    trigger: a row is stored, added or updated
    logic: never trim, recase, reformat or otherwise alter stored text fields
    violation: n/a
    source: [FR2.9]
    note: carries U1's verbatim-text rule forward unchanged; restated here because AC2.3.4 is assigned to this unit in the story map.

  # ---- Group 9: Value parsing and missing-information flags ----
  - id: BR9.1
    statement: A stored row is flagged "Missing information" when test_type, date_ordered are empty or unreadable, or (for a row with date_resulted) value is empty or unreadable, or date_ordered or date_resulted is not a real date or lies after the as-of date.
    category: validation
    applies_to: Result.missing_information
    trigger: a row is stored (added or updated)
    logic: >
      missing_information lists, in this order, each of: "Unknown test type" (test_type
      not one of the 10 catalogue names, case/space-insensitive); "date_ordered"
      (empty, not a real date per BR9.4, or after the as-of date, BR9.4); "value" (date_resulted
      present but value fails to read per BR9.2/BR9.3 for its test type, or
      test_type itself is unreadable). The list is empty when none apply.
    violation: n/a
    source: [FR4.1, FR1.3]
    note: U1's banding check already computes band = Unbanded for most of these cases; this rule supplies the human-readable reason text FR4.2 asks for, and is independent of banding (a flagged row is still added or updated, BR10.1/Q7).
  - id: BR9.2
    statement: A mammogram value reads as its category number (1–5) alone, or that number case-insensitively prefixed with "BI-RADS " or "Category "; a CT value reads as "No finding", "Indeterminate" or "Suspicious", case-insensitively, and no other form.
    category: validation
    applies_to: Result.value (banding input)
    trigger: a row's test_type is Screening mammogram or Chest CT scan
    logic: >
      Mammogram: strip a case-insensitive leading "BI-RADS " or "Category "
      (with the following space) if present, then the remainder must be a
      whole number 1 to 5; anything else fails to read. CT: the whole trimmed
      value, compared case-insensitively, must equal "No finding",
      "Indeterminate" or "Suspicious"; anything else fails to read.
    violation: value fails to read -> Result.missing_information includes "value" (BR9.1); band stays Unbanded
    source: [AC2.4.3, AC2.4.4, Q5]
    note: extends U1's banding check, which already read a bare 1–5 and the three bare CT words case-insensitively; this adds the "BI-RADS "/"Category " prefixes only.
  - id: BR9.3
    statement: A numeric test's value reads only when its unit equals the catalogue unit for that test type, ignoring case and surrounding spaces; a present but different unit fails the value, with no conversion attempted.
    category: validation
    applies_to: Result.value (banding input)
    trigger: a row's test_type is one of the 8 numeric catalogue types
    logic: IF unit (trimmed, case-insensitive) does not equal the catalogue's unit for this test_type THEN the value fails to read, whatever the numeric value itself parses to
    violation: value fails to read -> Result.missing_information includes "value" (BR9.1); band stays Unbanded
    source: [AC2.4.5, Q6]
    note: restates U1's unit check unchanged; U2 owns it going forward because U2 now owns the full missing-information reason text that reports it.
  - id: BR9.4
    statement: date_ordered and date_resulted each read only as a real calendar date in YYYY-MM-DD form; a date_ordered after the as-of date also fails.
    category: validation
    applies_to: Result.missing_information
    trigger: a row is stored
    logic: >
      A date field reads when it matches YYYY-MM-DD and names a real calendar
      date (reusing U1's date_resulted real-date check for both fields).
      date_ordered additionally fails when it reads but is strictly later than
      the as-of date (today, server UTC clock).
    violation: date fails to read or is in the future -> Result.missing_information includes "date_ordered" (BR9.1)
    source: [AC2.4.6, Q8]
    note: date_resulted failing to read was already covered by U1's "pending result" rule; this rule adds date_ordered's own check and the future-date comparison FR4.1 asks for.

  # ---- Group 10: The load summary ----
  - id: BR10.1
    statement: Each row is classified once, in order: rejected (BR8.5) first; otherwise matched to a stored Result (updated) or not (added); missing-information flagging (BR9.1) is independent and may apply to either an added or an updated row.
    category: policy
    applies_to: LoadReport
    trigger: every row of an accepted file
    logic: >
      IF patient_id is blank THEN classify rejected (BR8.5) and stop for this
      row. ELSE classify added or updated by the duplicate match (BR7.3). THEN,
      regardless of added/updated, compute missing_information (BR9.1); if
      non-empty, this row also counts toward rows_flagged.
    violation: n/a
    source: [FR2.4, FR2.5, AC2.3.1, Q7]
  - id: BR10.2
    statement: Every load answers rows_read, rows_stored, rows_skipped (kept from U1), results_added, results_updated, rows_rejected (each with row number and reason) and rows_flagged, consistent with BR10.1's classification.
    category: calculation
    applies_to: LoadReport
    trigger: a load succeeds
    logic: >
      rows_read = data rows in the file (header excluded); rows_stored =
      results_added + results_updated; rows_skipped = count(rows_rejected);
      rows_read = rows_stored + rows_skipped = results_added + results_updated
      + count(rows_rejected); rows_flagged = count of stored rows (added or
      updated) whose missing_information is non-empty.
    violation: n/a
    source: [FR2.5, AC2.3.1]
    note: rows_stored and rows_skipped are kept per U1's contract rule that a later unit only adds fields, never removes one.
```

## Rules summary

| ID | Rule | Category | Source |
|----|------|----------|--------|
| BR7.1 | Every load names clear_existing or add_on_top | validation | FR2.2, FR2.3 |
| BR7.2 | Clear existing removes everything first | policy | FR2.2, FR14.2 |
| BR7.3 | Add on top matches by patient_id, test_type, date_ordered, lab | policy | FR2.3 |
| BR7.4 | A match overwrites only non-blank incoming fields | policy | Q1 |
| BR7.5 | File-seeded ledger entries are replaced, not accumulated | policy | FR13.2, Q2 |
| BR8.1 | Empty file refused | validation | FR2.6 |
| BR8.2 | Not-CSV file refused | validation | FR2.6 |
| BR8.3 | Missing patient_id header refused | validation | FR2.1, FR2.6 |
| BR8.4 | Over 5 MB / 5,000 rows refused | validation | FR2.7, NFR6 |
| BR8.5 | Blank patient_id row rejected, load continues | validation | FR2.4 |
| BR8.6 | One transaction per load; a rejection is not a failure | constraint | FR2.8, Q3 |
| BR8.7 | Stored text kept exactly as read (carried from U1 unchanged) | constraint | FR2.9 |
| BR9.1 | Missing-information reasons and when each applies | validation | FR4.1 |
| BR9.2 | Mammogram/CT scan formats read | validation | Q5 |
| BR9.3 | Unit must match the catalogue, no conversion | validation | Q6 |
| BR9.4 | date_ordered/date_resulted real-date and future check | validation | Q8 |
| BR10.1 | Classification order per row | policy | Q7 |
| BR10.2 | Summary totals, keeping U1's rows_stored/rows_skipped | calculation | FR2.5 |
