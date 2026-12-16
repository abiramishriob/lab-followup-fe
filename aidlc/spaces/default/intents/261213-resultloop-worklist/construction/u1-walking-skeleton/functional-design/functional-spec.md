# Functional Specification — U1 Walking skeleton (`u1-walking-skeleton`)

Inputs: `inception/units-generation/unit-of-work.md` (unit-of-work, U1), `inception/units-generation/unit-of-work-story-map.md` (unit-of-work-story-map), `inception/user-stories/stories.md` (stories), `inception/requirements-analysis/requirements.md` (requirements), `entities.md`, `rules.md`, and the answers in `functional-design-questions.md` (Q1–Q7, confirmed 2026-12-16).

There is no component catalogue (`inception/domain-design/components.md`) or contract summary: Domain Design and Contract Design were skipped. This unit therefore sets the first version of the shared contract, which the back end publishes and both sides build to (team-practices).

## 1. What this unit delivers

This unit implements these stories from `inception/user-stories/stories.md`:

| Story | What U1 delivers |
|-------|------------------|
| US1.1 Front-end repo scaffold | The front-end app starts locally and shows the shell; lint, format, type check and tests run; the back-end address comes from configuration |
| US1.2 Back-end repo scaffold | Health check (BR5.3); request logging without names (BR5.4); lint and tests run |
| US1.3 CI checks on every pull request | Lint, type check, tests and the 80% coverage floor block merge in both repos |
| US1.4 Shared API contract | The contract declares load, worklist, clear, mark, undo and ledger in snake_case (BR5.1): clear, mark, undo and ledger with their final shapes, load and worklist as the U1 subset that U2 and U3 extend without breaking it (BR5.2) |
| US2.1 Walking skeleton | Load a small CSV → store it → list its Abnormal results → still there after restart → one end-to-end command proves it |

Out of this unit (owned later): the Clear / Add on top choice and duplicates (U2), the full refusals and summary (U2, U5), missing-information flags (U2), Normal / Borderline bands, overdue clocks, score, reason and step (U3), marks, Done, Undo and ledger behaviour (U4, U7), final screen layouts (U5, U6).

## 2. Contract (first version)

All field names are snake_case (BR5.1). Paths are the agreed names; the back end publishes them in its generated contract document.

| Operation | Path | U1 behaviour | Shape | Request | Success response |
|-----------|------|--------------|-------|---------|------------------|
| Health | `GET /health` | Built | final | — | 200 `{status: "ok"}` |
| Load results | `POST /results/load` | Built (replace, BR1.2) | U1 subset | the CSV file | 200 LoadReport `{rows_read, rows_stored, rows_skipped}` |
| Worklist | `GET /worklist` | Built (Abnormal only, BR3.1) | U1 subset | — | 200 `{items: [WorklistItem], results_stored: int}` |
| Clear | `POST /results/clear` | 501, built in U2 | final | — | 200 `{cleared: true}` |
| Mark | `POST /marks` | 501, built in U4 | final | `{result_id, mark}` | 201 Mark |
| Undo | `DELETE /marks/{mark_id}` | 501, built in U4 | final | — | 200 `{undone: true}` |
| Ledger | `GET /patients/{patient_id}/ledger` | 501, built in U4 | final | — | 200 `{patient_id, entries: [LedgerEntry]}` |

The `results_stored` count on the worklist lets the page tell "nothing loaded" from "nothing abnormal" (BR3.4). Shapes of Mark and LedgerEntry are in `entities.md`.

### What later units add to load and worklist

Load and worklist are the U1 subset. Later units only **add** to them: no field or parameter below changes or removes a U1 field, so a front end built to U1 keeps working (BR5.2).

| Operation | Added by | Addition |
|-----------|----------|----------|
| Load results | U2 | request parameter `mode`: `clear_existing` or `add_on_top` (FR2.2, FR2.3); until then the U1 behaviour is replace |
| Load results | U2 | LoadReport fields `results_added`, `results_updated`, `rows_rejected` (each `{row_number, reason}`), `rows_flagged` (FR2.5) |
| Worklist | U2 | item field `missing_information` (list of field names) (FR4.2) |
| Worklist | U3 | query parameter `clinician` (FR10.2) |
| Worklist | U3 | item fields `score`, `score_parts` (each `{part, points}`), `reason`, `next_step`, `days_overdue`, `lab`, `lab_range`, `ordering_clinician`, `date_ordered` (FR8, FR9, FR10.1); `band` gains `Normal` and `Borderline` |
| Worklist | U4 | item field `unanswered_contacts` (FR8.4) |

### Errors

Every operation answers an error with one body shape: `{message}`, a plain-language sentence the front end can show as it is (BR6.3).

| Operation | Refusal | Unexpected failure |
|-----------|---------|--------------------|
| Health | — | 500 `{message: "The server could not complete the request."}` |
| Load results | 400 for BR1.1 and 413 for BR1.6, each with its `message` | 500 `{message: "The file could not be loaded. Nothing was changed."}` (BR4.2) |
| Worklist | — | 500 `{message: "The server could not complete the request."}` |
| Clear, Mark, Undo, Ledger | 501 `{message: "Not implemented yet"}` while not built (BR5.2) | 500 `{message: "The server could not complete the request."}` |

An unexpected failure changes nothing stored and is logged (BR5.4).

## 3. Workflows

### WF1 — Load a file (US2.1; BR1.1–BR1.6, BR2.1–BR2.3, BR4.2, BR5.4)

1. The coordinator opens the Load page and chooses a CSV file.
2. The front end sends it to `POST /results/load` and shows that it is loading.
3. The back end checks size and row count (BR1.6), then that it reads as CSV with a `patient_id` header (BR1.1). On refusal it answers with the message, changes nothing, and logs the refusal.
4. For each data row: a blank patient ID is skipped and counted (BR1.3); otherwise the row is kept exactly as read (BR1.4) with a new `result_id` and its row number.
5. Each kept row gets its U1 band: Unbanded unless bandable (BR2.2, BR2.3), then Abnormal or NotAbnormal from the catalogue (BR2.1).
6. In one all-or-nothing step, the back end removes every stored Result and stores the new ones (BR1.2, BR4.2). If that step fails, the earlier Results stay and the load is reported failed.
7. The back end logs the row counts (BR5.4) and returns the LoadReport (BR1.5).
8. The front end shows the counts briefly and goes to the Worklist page (BR6.2).

Alternative paths: refused file → the Load page shows the message and stays (BR6.3); back end unreachable → "Cannot reach the server. Try again." (BR6.3); storing failed → "The file could not be loaded. Nothing was changed." (BR4.2).

### WF2 — View the worklist (US2.1; BR3.1–BR3.4, BR4.1)

1. The coordinator opens the Worklist page (directly, or after WF1).
2. The front end asks `GET /worklist` and shows that it is loading.
3. The back end selects stored Results banded Abnormal (BR3.1), orders them (BR3.2) and returns them with the count of stored Results.
4. The page lists each item with patient ID, name, test type, value and unit, band and result date, as plain text (BR3.3).
5. With no items, the page says why (BR3.4), using `results_stored` to choose the message.

Because Results are stored by the back end (BR4.1), closing the browser or restarting the back end and repeating WF2 shows the same list (AC2.1.2).

### WF3 — Call an endpoint built later (US1.4; BR5.2)

1. A client calls clear, mark, undo or ledger.
2. The back end answers 501 with "Not implemented yet" and changes nothing.

### WF4 — Health and logging (US1.2; BR5.3, BR5.4)

1. Any request completes; the back end logs its path, status and duration, never a patient name.
2. `GET /health` answers 200 `{status: "ok"}` while the back end runs.

### WF5 — End-to-end verification (US2.1 AC2.1.3; team-practices Walking Skeleton)

1. With both apps running locally on an empty store, the command opens the Load page in a browser and loads a fixed 5-row synthetic CSV that has exactly 2 Abnormal rows (BR5.5).
2. It checks that the Worklist page then lists exactly those 2 items, with their patient IDs, test types and values, in BR3.2 order.
3. It passes only if both items are found; this is the command the person authorises as the Construction Verification Command.

## 4. States

### Result lifecycle (U1)

```mermaid
stateDiagram-v2
  [*] --> Stored: row with patient_id loaded
  Stored --> Listed: band is Abnormal
  Stored --> NotListed: band is NotAbnormal or Unbanded
  Listed --> Replaced: next successful load
  NotListed --> Replaced: next successful load
  Replaced --> [*]
```

<!-- Text fallback: a row with a patient ID becomes a Stored Result. If its band is Abnormal it is Listed, otherwise NotListed. Either way the next successful load replaces it. -->

A failed load (BR4.2) leaves every Result in its current state.

### Load page

| State | Shown | Moves to |
|-------|-------|----------|
| Idle | file chooser, link to Worklist | Loading when a file is sent |
| Loading | loading indicator; send disabled | Done, Refused or Failed |
| Done | rows read / stored / skipped | Worklist page (BR6.2) |
| Refused | the back end's message | Idle when another file is chosen |
| Failed | "The file could not be loaded. Nothing was changed." or "Cannot reach the server. Try again." | Idle |

Sending is disabled while Loading, so a double click sends the file once.

### Worklist page

| State | Shown |
|-------|-------|
| Loading | loading indicator |
| List | items in BR3.2 order |
| Empty | "No results loaded yet." or "No abnormal results in the loaded file.", with a link to Load (BR3.4) |
| Error | "Cannot reach the server. Try again."; the last list stays if there was one (BR6.3) |

Every page sits in the shell with the header, the two routes and the footer "Synthetic data — not real patients" (BR6.1).

## 5. Entity relationships (derived from `entities.md`)

```mermaid
erDiagram
  CATALOGUE_ENTRY |o--o{ RESULT : "bands"
  RESULT ||--o| WORKLIST_ITEM : "listed as"
  RESULT ||--o{ MARK : "marked by (U4)"
  RESULT |o--o{ LEDGER_ENTRY : "recorded in (U4)"
```

<!-- Text fallback: a catalogue entry bands many Results, and a Result has zero or one catalogue entry (none when its test type is not in the catalogue); a Result appears as at most one worklist item; from U4 a Result can have many marks and many ledger entries. -->

## 6. Rules summary (derived from `rules.md`)

| Area | Rules |
|------|-------|
| Loading | BR1.1 accept CSV with `patient_id` header · BR1.2 replace everything · BR1.3 skip rows without patient ID · BR1.4 keep text as read · BR1.5 report counts · BR1.6 5 MB / 5,000 rows |
| Banding | BR2.1 Abnormal from the catalogue only · BR2.2 when a Result can be banded · BR2.3 pending is not Abnormal |
| Worklist | BR3.1 Abnormal only · BR3.2 stable order · BR3.3 fields as plain text · BR3.4 empty says why |
| Storage | BR4.1 survives restarts · BR4.2 all or nothing |
| Contract and back end | BR5.1 snake_case · BR5.2 final shapes, load and worklist only grow, unbuilt endpoints answer 501 · BR5.6 one error shape · BR5.3 health · BR5.4 logging without names · BR5.5 synthetic data |
| Shell | BR6.1 synthetic-data footer · BR6.2 two routes · BR6.3 plain errors |

## 7. Assumptions

- [assumption] Dates in the file are written as year-month-day (for example 2026-12-01). A result date in any other form is not a real date for BR2.2, so that row is not listed in U1. U2 decides the full date handling.
- [assumption] Test types match the catalogue names regardless of capitals and surrounding spaces.
- [assumption] For the skeleton, a mammogram value is a whole number from 1 to 5. `Category n` and `BI-RADS n` are accepted from U2 onwards (US2.4).
- [assumption] The back-end repository is the `lab-followup-be` folder beside this repo. The unit changes both repos.

## 8. Settled in later stages

These points are left open here on purpose. Each is settled where it belongs:

- **Import service (U2):**
  - how rows are numbered when a quoted field spans several lines (a record count, not a line count);
  - how blank lines, a byte-order mark and the file's text encoding are handled;
  - the exact accepted number forms (sign, leading dot, exponent, units written into the value, mammogram `4.0`) and which forms count as unreadable.
- **NFR Requirements:**
  - the time limits for load and worklist requests in the front end;
  - what happens when two loads arrive at the same time.
- **CI Pipeline:**
  - CI blocking the merge (lint, type check, tests, 80% coverage);
  - the two-sided approval of contract changes (AC1.3.1–AC1.3.3, AC1.4.2).
