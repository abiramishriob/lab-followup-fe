# Entities — U2 Import service (`u2-import-service`)

Inputs: `inception/units-generation/unit-of-work.md` (unit-of-work, U2), `inception/units-generation/unit-of-work-story-map.md` (unit-of-work-story-map, US2.2–US2.4), `inception/requirements-analysis/requirements.md` (FR2–FR5), `inception/user-stories/stories.md` (US2.2–US2.4), `construction/u1-walking-skeleton/functional-design/entities.md` (U1 entities), and the answers in `functional-design-questions.md` (Q1–Q8, confirmed 2026-12-16).

There is no component catalogue (`inception/domain-design/components.md`): Domain Design was skipped. U2 extends U1's `Result` and `LoadReport` entities; it does not introduce new stored entities.

All data is synthetic. Bands here are demo sorting rules, never clinical interpretation (project rules).

```yaml
entities:
  - name: Result
    description: >
      One row of a loaded results file that has a patient ID. U1 stores every
      such row with a two-way band. U2 adds the fields below: missing-information
      flags, and the identity match U2 uses for Add on top (Q1).
    stored: true
    extends: u1-walking-skeleton/Result
    added_attributes:
      - name: missing_information
        type: list of text
        required: true
        default: []
        constraints: [each entry is a human-readable missing/unreadable field name, e.g. "value", "date_ordered", "Unknown test type" (FR4.2); empty list when nothing is missing]
    identity_for_matching:
      fields: [patient_id, test_type, date_ordered, lab]
      note: >
        Two rows with the same four fields are the same Result for "Add on top"
        (FR2.3, AC2.2.2). The match uses the stored text exactly as read, same
        case and spacing as BR1.4 keeps it; the back end does not trim or
        normalize these fields before comparing, because BR1.4 already requires
        them to be kept verbatim.
    update_on_match:
      rule: >
        Q1: only non-blank fields of the incoming row overwrite the stored row.
        A blank (empty or missing) field on the new row leaves the corresponding
        stored field unchanged. The stored result's own id, and its Mark and
        LedgerEntry references, are never touched by a match.
      source: [FR2.3, AC2.2.2, Q1]

  - name: RejectedRow
    description: >
      One data row that could not be stored at all (FR2.4). Not persisted;
      exists only inside a LoadReport.
    stored: false
    attributes:
      - name: row_number
        type: integer
        required: true
        min: 2
        constraints: [the row's line in the file, header counted as row 1]
      - name: reason
        type: text
        required: true
        allowed: ["No patient ID"]
        constraints: [U2's only rejection reason; every other row with a readable patient_id is stored, possibly flagged]
    relationships: []

  - name: LoadReport
    description: >
      What the back end returns after a load. U1 answered rows_read,
      rows_stored, rows_skipped (BR5.2: a later unit only adds fields, never
      removes a U1 field). U2 keeps those three unchanged in meaning and
      **adds** the fuller summary FR2.5 asks for: `rows_stored` and
      `rows_skipped` are now derived from the finer-grained counts below,
      rather than being computed directly, but they are still present in
      every response.
    stored: false
    extends: u1-walking-skeleton/LoadReport
    attributes:
      - name: rows_read
        type: integer
        required: true
        min: 0
        constraints: [data rows in the file, header excluded; unchanged from U1]
      - name: rows_stored
        type: integer
        required: true
        min: 0
        constraints: [kept from U1 unchanged in meaning; derived as results_added + results_updated]
      - name: rows_skipped
        type: integer
        required: true
        min: 0
        constraints: [kept from U1 unchanged in meaning; derived as count(rows_rejected)]
      - name: results_added
        type: integer
        required: true
        min: 0
        constraints: [new in U2; rows stored as a new Result, no match found (Q1)]
      - name: results_updated
        type: integer
        required: true
        min: 0
        constraints: [new in U2; rows matched to a stored Result and merged into it (Q1)]
      - name: rows_rejected
        type: list of RejectedRow
        required: true
        default: []
        constraints: [new in U2]
      - name: rows_flagged
        type: integer
        required: true
        min: 0
        constraints: [new in U2; count of stored rows (added or updated) whose missing_information is non-empty; a row can be both added/updated and flagged (Q7)]
    constraints:
      - "rows_read = rows_stored + rows_skipped = results_added + results_updated + count(rows_rejected)"
      - rows_flagged counts a subset of (results_added + results_updated); it does not add to rows_read
    relationships: []

  - name: LoadRequest
    description: >
      The parameters that accompany the uploaded file on a load call (not
      stored; request shape only). U2 adds the mode that replaces U1's
      always-replace behaviour (BR1.2).
    stored: false
    attributes:
      - name: mode
        type: enum
        required: true
        allowed: [clear_existing, add_on_top]
        constraints: >
          Q4: carried on the same POST /results/load call as the file, not a
          separate call to /results/clear. clear_existing removes all stored
          Results, Marks and LedgerEntries before the file's rows are stored
          (FR2.2); add_on_top keeps everything already stored and matches
          duplicates (FR2.3).
      - name: confirmed
        type: boolean
        required: false
        default: false
        constraints: >
          Front-end-owned confirmation gate for clear_existing (FR2.2's "This
          removes all results, marks and patient ledgers. Continue?"); U5
          (Load screen) builds the dialog. The back end does not re-ask; it
          clears unconditionally whenever mode is clear_existing, trusting the
          front end to have confirmed (U5's responsibility, not U2's).
    relationships: []

  - name: LedgerEntry
    description: >
      U1 declared this entity's final shape with no storage. U2 is the first
      unit to write it: a file-seeded entry (`source: file`) for every
      contact_attempts/contact_outcome "no response" pair read on a load
      (FR13.2). U4 adds coordinator-made entries (`source: coordinator`).
    stored: true
    extends: u1-walking-skeleton/LedgerEntry
    write_rule:
      rule: >
        Q2: on every load (first load or a later Add on top that matches an
        existing Result), U2 deletes that Result's existing file-seeded
        (`source: file`) LedgerEntries, then creates fresh ones from the new
        row's contact_attempts/contact_outcome. Coordinator-made
        (`source: coordinator`) entries for the same Result, and file-seeded
        entries for every other Result, are untouched. A Clear existing load
        deletes every LedgerEntry regardless of source (FR2.2), same as U1's
        behaviour for Results.
      source: [FR13.2, AC2.2.3, Q2]
    constraints:
      - A row with no contact_attempts, or whose contact_outcome is not "no response", seeds no LedgerEntry.
      - "source: file" entries created by a load carry recorded_at as the load's timestamp, not a value from the file (the file has no timestamp for a contact attempt).
```

## Summary

- **Result** gains `missing_information` (U2's flag list) and a documented matching identity (`patient_id`, `test_type`, `date_ordered`, `lab`) used for Add on top (Q1).
- **RejectedRow** is a new, unstored shape inside `LoadReport` carrying the row number and reason for a row that could not be stored at all — only "No patient ID" in this unit (FR2.4).
- **LoadReport** keeps U1's three fields (`rows_read`, `rows_stored`, `rows_skipped`) unchanged in meaning — `rows_stored` and `rows_skipped` are now derived from the finer-grained counts rather than computed directly — and **adds** the fuller FR2.5 summary: `results_added`, `results_updated`, `rows_rejected` (list), `rows_flagged` (count).
- **LoadRequest** is new: the `mode` parameter (`clear_existing` | `add_on_top`) that now accompanies every load call (Q4), replacing U1's unconditional replace (BR1.2).
- **LedgerEntry** moves from "declared, not stored" to "stored, written by U2 on load" for file-seeded contact attempts; U4 still owns coordinator-made entries and reading the ledger back.
- Field names stay snake_case everywhere outside storage itself, as U1 set (BR5.1).
