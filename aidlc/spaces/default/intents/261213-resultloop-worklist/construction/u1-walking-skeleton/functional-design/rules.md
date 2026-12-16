# Business Rules — U1 Walking skeleton (`u1-walking-skeleton`)

Inputs: `inception/units-generation/unit-of-work.md` (unit-of-work, U1), `inception/units-generation/unit-of-work-story-map.md` (unit-of-work-story-map), `inception/requirements-analysis/requirements.md` (requirements), `inception/user-stories/stories.md` (US1.1–US1.4, US2.1), `entities.md`, and the answers in `functional-design-questions.md` (Q1–Q7, confirmed 2026-12-16).

These are the skeleton's rules only. Where a later unit owns the full behaviour, the rule says so. Bands are demo sorting rules from the team's own catalogue, never a clinical judgement (project rules, NFR5).

```yaml
rules:
  # ---- Group 1: Loading a file ----
  - id: BR1.1
    statement: A file is accepted only if it reads as CSV with a header row that contains a patient_id column.
    category: validation
    applies_to: Load
    trigger: a file is sent to the load endpoint
    logic: IF the file is empty, does not read as CSV, or its first row has no patient_id column THEN refuse it
    violation: refused with a message naming the problem; stored data unchanged
    source: [FR2.1, FR2.6]
    note: U2 owns the full set of refusals and their exact messages.
  - id: BR1.2
    statement: A successful load replaces every stored Result with the Results from the new file.
    category: policy
    applies_to: Result
    trigger: a file passes BR1.1 and BR1.6
    logic: IF the load succeeds THEN the stored Results are exactly the stored rows of this file; nothing from earlier loads remains
    violation: n/a
    source: [Q3, FR2.1]
    note: skeleton only. U2 replaces this with the Clear existing / Add on top choice (FR2.2, FR2.3).
  - id: BR1.3
    statement: A row with a blank patient_id is not stored and is counted as skipped.
    category: validation
    applies_to: Result
    trigger: each data row of an accepted file
    logic: IF patient_id is empty or only spaces THEN skip the row and add 1 to rows_skipped; ELSE store it
    violation: row skipped, load continues
    source: [FR2.4, Q5]
  - id: BR1.4
    statement: Every stored field keeps the text exactly as it was in the file.
    category: constraint
    applies_to: Result
    trigger: a row is stored
    logic: IF a quoted field holds commas, quotes or line breaks THEN store it unchanged; never trim, recase or reformat stored text
    violation: n/a
    source: [FR2.9]
  - id: BR1.5
    statement: Every load answers with rows read, rows stored and rows skipped.
    category: calculation
    applies_to: LoadReport
    trigger: a load succeeds
    logic: rows_read = data rows in the file (header excluded); rows_stored = rows kept; rows_skipped = rows removed by BR1.3; rows_read = rows_stored + rows_skipped
    violation: n/a
    source: [FR2.5, Q5]
  - id: BR1.6
    statement: The back end refuses a file over 5 MB or over 5,000 data rows, whatever the front end checked.
    category: validation
    applies_to: Load
    trigger: a file is sent to the load endpoint
    logic: IF size > 5 MB OR data rows > 5000 THEN refuse
    violation: refused with "Files are limited to 5 MB and 5,000 rows"; stored data unchanged
    source: [FR2.7, NFR6]
    note: kept in U1 because every back-end boundary checks its input; U2 owns the front-end check and summary.

  # ---- Group 2: Telling Abnormal from not ----
  - id: BR2.1
    statement: A stored Result is Abnormal when its value meets the Abnormal column of the team catalogue for its test type; the lab's printed range is never used.
    category: calculation
    applies_to: Result.band
    trigger: a row is stored
    logic: >
      IF the Result is bandable (BR2.2) THEN band = Abnormal when the value meets
      the catalogue's Abnormal limit, edges inclusive as written, ELSE NotAbnormal.
      Abnormal limits: Haemoglobin < 10.0 or > 18.0; Fasting blood glucose < 70 or >= 126;
      HbA1c >= 6.5; LDL cholesterol >= 160; TSH < 0.1 or > 10.0; Creatinine > 1.5;
      ALT > 100; Potassium < 3.0 or > 5.5; Screening mammogram 4 or 5;
      Chest CT scan Suspicious.
    violation: n/a
    source: [FR1, FR1.1, FR1.2, FR3.1, FR3.2]
    note: U3 replaces the two-way split with Normal / Borderline / Abnormal from the full table.
  - id: BR2.2
    statement: A Result is bandable only if its test type is in the catalogue, it has a result date, its value reads for that test, and a numeric test's unit is the catalogue unit.
    category: validation
    applies_to: Result.band
    trigger: a row is stored
    logic: >
      IF test_type matches one of the 10 catalogue names (ignoring case and
      surrounding spaces) AND date_resulted is a real date AND the value reads
      (number tests: a plain decimal number; mammogram: a whole number 1 to 5;
      CT: No finding, Indeterminate or Suspicious, ignoring case) AND, for number
      tests, unit equals the catalogue unit (ignoring case and surrounding spaces)
      THEN the Result is bandable ELSE band = Unbanded
    violation: Result stored but Unbanded, so never listed in U1
    source: [FR1, FR1.3, FR5, Q5]
    note: U2 adds the other scan formats (Category n, BI-RADS n) and the missing-information flag for each failing case (FR4).
  - id: BR2.3
    statement: A pending result (no result date) is never Abnormal in U1.
    category: constraint
    applies_to: Result.band
    trigger: a row is stored
    logic: IF date_resulted is empty THEN band = Unbanded
    violation: n/a
    source: [FR5.2]
    note: U3 adds the overdue clock that lists pending results past their limit.

  # ---- Group 3: The worklist ----
  - id: BR3.1
    statement: The worklist lists exactly the stored Results whose band is Abnormal.
    category: policy
    applies_to: WorklistItem
    trigger: the worklist is requested
    logic: IF Result.band = Abnormal THEN list it ELSE do not
    violation: n/a
    source: [FR5.1, FR10.1, Q4]
    note: skeleton only; U3 owns the full open-item rules (FR5).
  - id: BR3.2
    statement: Worklist items are ordered by older result date first, then patient ID, then test type, then row number.
    category: calculation
    applies_to: WorklistItem
    trigger: the worklist is requested
    logic: sort by date_resulted ascending, then patient_id ascending (text order), then test_type ascending, then row_number ascending
    violation: n/a
    source: [FR8.2, NFR10, Q6]
    note: the last two keys make the order fully stable; U3 puts the priority score in front of these keys.
  - id: BR3.3
    statement: Each worklist item shows patient ID, patient name, test type, value with unit, band and result date.
    category: constraint
    applies_to: WorklistItem
    trigger: the worklist page shows
    logic: show these fields for every item; text from the file is shown as plain text, never as markup
    violation: n/a
    source: [FR10.1, FR16.2, NFR6]
  - id: BR3.4
    statement: An empty worklist says why.
    category: policy
    applies_to: Worklist page
    trigger: the worklist has no items
    logic: IF nothing is stored THEN show "No results loaded yet." with a link to Load; ELSE show "No abnormal results in the loaded file." with a link to Load
    violation: n/a
    source: [FR10.3]
    note: the second message is skeleton-only wording; U6 replaces the empty states.

  # ---- Group 4: Storage ----
  - id: BR4.1
    statement: Stored Results survive closing the browser and restarting the back end.
    category: constraint
    applies_to: Result
    trigger: any restart
    logic: IF the back end restarts or the browser closes THEN the worklist afterwards is the same as before
    violation: n/a
    source: [FR14.1, NFR3]
  - id: BR4.2
    statement: A load is all or nothing.
    category: constraint
    applies_to: Load
    trigger: storing fails part-way
    logic: IF any part of storing a load fails THEN the earlier stored Results remain exactly as they were and the load is reported failed
    violation: "The file could not be loaded. Nothing was changed."
    source: [FR2.8, NFR3]

  # ---- Group 5: The shared contract and the back end ----
  - id: BR5.1
    statement: Every field name in requests and responses is snake_case, and the front end uses those names unchanged.
    category: constraint
    applies_to: API contract
    trigger: any request or response
    logic: field names match the CSV template style (patient_id, date_resulted); no conversion layer on either side
    violation: contract change refused at review
    source: [Q1, US1.4]
  - id: BR5.2
    statement: The contract declares clear, mark, undo and ledger with their final shapes and load and worklist as the U1 subset; later units only add to load and worklist, and an endpoint not built yet answers "Not Implemented".
    category: policy
    applies_to: API contract
    trigger: a call to clear, mark, undo or ledger before U2/U4 build it; any later change to load or worklist
    logic: >
      IF the endpoint is not built yet THEN answer status 501 with
      {message: "Not implemented yet"} and change nothing. A later unit may add
      fields or parameters to load and worklist (listed in functional-spec.md,
      section 2) but never rename or remove a U1 field.
    violation: a contract change that breaks a U1 field is refused at review
    source: [Q2, FR2, FR10, FR11, FR12, FR13]
  - id: BR5.6
    statement: Every error answer has the body {message}, and every operation answers an unexpected failure with 500 and changes nothing.
    category: constraint
    applies_to: API contract
    trigger: any refusal or failure
    logic: >
      IF a request is refused or fails THEN the body is {message} with a plain
      sentence the front end can show as it is; IF the failure is unexpected
      THEN status 500, nothing stored changes, and the failure is logged
    violation: n/a
    source: [NFR3, NFR9]
  - id: BR5.3
    statement: The back end answers a health check with OK while it is running.
    category: policy
    applies_to: Back end
    trigger: a health request
    logic: IF the back end is running THEN answer 200 with status ok
    violation: n/a
    source: [NFR9]
  - id: BR5.4
    statement: Every request is logged with its path, status and duration, and every load with its row counts; no log line carries a patient name.
    category: policy
    applies_to: Back end logs
    trigger: a request completes; a load completes or fails
    logic: log path, status, duration; for loads also rows read, stored, skipped and any error; patient IDs may appear, patient names never
    violation: n/a
    source: [NFR9, NFR4]
  - id: BR5.5
    statement: Only synthetic data is used in the skeleton's files, tests and verification command.
    category: policy
    applies_to: Repos
    trigger: any data file or test
    logic: every name and ID in sample files is made up
    violation: the pull request is not merged
    source: [NFR4, FR15.5]

  # ---- Group 6: The app shell ----
  - id: BR6.1
    statement: Every screen shows "Synthetic data — not real patients".
    category: policy
    applies_to: App shell
    trigger: any screen shows
    logic: the footer with this text is part of the shell, so every route has it
    violation: n/a
    source: [FR16.1]
  - id: BR6.2
    statement: The app has a Load page and a Worklist page on separate routes, linked to each other; a successful load goes to the Worklist.
    category: policy
    applies_to: App shell
    trigger: navigation; a load succeeds
    logic: IF a load succeeds THEN show the Worklist page, which reads the list again from the back end
    violation: n/a
    source: [Q7, FR10.1]
  - id: BR6.3
    statement: When the back end cannot be reached or refuses, the page shows a plain message and keeps what it already showed.
    category: policy
    applies_to: Load page, Worklist page
    trigger: a request fails, times out or is refused
    logic: IF a refusal THEN show the back end's message; IF unreachable THEN show "Cannot reach the server. Try again."; keep the last list shown
    violation: n/a
    source: [NFR9, NFR3, FR2.6]
```

## Rules summary

| ID | Rule | Category | Source |
|----|------|----------|--------|
| BR1.1 | Accept only CSV with a header holding `patient_id` | validation | FR2.1, FR2.6 |
| BR1.2 | A load replaces everything stored (skeleton only) | policy | Q3 |
| BR1.3 | Skip and count rows with no patient ID | validation | FR2.4, Q5 |
| BR1.4 | Store text exactly as read | constraint | FR2.9 |
| BR1.5 | Report rows read, stored, skipped | calculation | FR2.5, Q5 |
| BR1.6 | Back end refuses over 5 MB / 5,000 rows | validation | FR2.7, NFR6 |
| BR2.1 | Abnormal from the catalogue only, never the lab range | calculation | FR1, FR3 |
| BR2.2 | When a Result can be banded at all | validation | FR1, FR1.3, Q5 |
| BR2.3 | Pending results are not Abnormal in U1 | constraint | FR5.2 |
| BR3.1 | List only Abnormal Results | policy | FR5.1, Q4 |
| BR3.2 | Order: result date, patient ID, test type, row | calculation | FR8.2, NFR10, Q6 |
| BR3.3 | Fields shown on each item, as plain text | constraint | FR10.1, NFR6 |
| BR3.4 | Empty list says why | policy | FR10.3 |
| BR4.1 | Data survives restarts | constraint | FR14.1 |
| BR4.2 | A load is all or nothing | constraint | FR2.8 |
| BR5.1 | snake_case field names on both sides | constraint | Q1 |
| BR5.2 | Final shapes for clear, mark, undo, ledger; load and worklist only grow; unbuilt answer 501 | policy | Q2 |
| BR5.6 | One error body `{message}`; unexpected failure is 500 and changes nothing | constraint | NFR3, NFR9 |
| BR5.3 | Health check | policy | NFR9 |
| BR5.4 | Request and load logging, no names | policy | NFR9, NFR4 |
| BR5.5 | Synthetic data only | policy | NFR4 |
| BR6.1 | Synthetic-data footer on every screen | policy | FR16.1 |
| BR6.2 | Two routes; load goes to Worklist | policy | Q7 |
| BR6.3 | Plain error, keep what is shown | policy | NFR9 |
