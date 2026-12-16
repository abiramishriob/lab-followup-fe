# Entities — U1 Walking skeleton (`u1-walking-skeleton`)

Inputs: `inception/units-generation/unit-of-work.md` (unit-of-work, U1), `inception/units-generation/unit-of-work-story-map.md` (unit-of-work-story-map), `inception/requirements-analysis/requirements.md` (requirements FR1, FR2, FR5, FR14, NFR6, NFR9), `inception/user-stories/stories.md` (US1.1–US1.4, US2.1), and the answers in `functional-design-questions.md` (Q1–Q7, confirmed 2026-12-16).

There is no component catalogue (`inception/domain-design/components.md`): Domain Design was skipped, so these entities come from the unit definition and the requirements.

All data is synthetic. Bands here are demo sorting rules, never clinical interpretation (project rules).

```yaml
entities:
  - name: Result
    description: >
      One row of a loaded results file that has a patient ID: one test for one
      patient. Stored exactly as read (FR2.9). U1 stores every such row; U2
      later adds duplicate matching and missing-information flags on the same
      entity.
    stored: true
    attributes:
      - name: result_id
        type: identifier (opaque text)
        required: true
        unique: true
        constraints: [assigned by the back end when the row is stored, never taken from the file]
      - name: row_number
        type: integer
        required: true
        min: 2
        constraints: [the row's line in the file, counting the header as row 1]
      - name: patient_id
        type: text
        required: true
        constraints: [non-blank after trimming, kept exactly as read (leading zeros and case preserved)]
      - name: patient_name
        type: text
        required: false
        constraints: [synthetic name, never written to logs]
      - name: test_type
        type: text
        required: false
      - name: value
        type: text
        required: false
        constraints: [kept as text exactly as read; read as a number or scan category only when banding]
      - name: unit
        type: text
        required: false
      - name: lab_range
        type: text
        required: false
        constraints: [shown for information only; never used to band]
      - name: lab
        type: text
        required: false
      - name: ordering_clinician
        type: text
        required: false
      - name: date_ordered
        type: text (date as read)
        required: false
      - name: date_resulted
        type: text (date as read)
        required: false
      - name: date_reviewed
        type: text (date as read)
        required: false
      - name: followup_action
        type: text
        required: false
      - name: followup_note
        type: text
        required: false
        constraints: [may contain commas, quotes and line breaks; kept unchanged]
      - name: urgency_note
        type: text
        required: false
      - name: contact_attempts
        type: text
        required: false
      - name: contact_outcome
        type: text
        required: false
      - name: band
        type: enum
        required: true
        allowed: [Abnormal, NotAbnormal, Unbanded]
        default: Unbanded
        constraints: [decided by BR2.1 and BR2.2 when the row is stored; U3 replaces this with the full Normal / Borderline / Abnormal band]
    constraints:
      - Every Result belongs to the most recent successful load; a new load replaces all Results (BR1.2).
    relationships:
      - target: CatalogueEntry
        cardinality: many-to-zero-or-one
        direction: Result.test_type -> CatalogueEntry.test_type
        note: a Result whose test type is not in the catalogue has no entry and stays Unbanded

  - name: CatalogueEntry
    description: >
      Reference data for one of the 10 test types (FR1). Held in one place in
      the back end (FR1.1). U1 uses only the unit, the value kind and the
      Abnormal limits; U3 adds Normal/Borderline limits, result time and weight.
    stored: false
    attributes:
      - name: test_type
        type: text
        required: true
        unique: true
        allowed: [Haemoglobin, Fasting blood glucose, HbA1c, LDL cholesterol, TSH, Creatinine, ALT, Potassium, Screening mammogram, Chest CT scan]
      - name: unit
        type: text
        required: true
        allowed: [g/dL, mg/dL, "%", mIU/L, U/L, mmol/L, category, finding]
      - name: value_kind
        type: enum
        required: true
        allowed: [number, category, finding]
      - name: abnormal_when
        type: rule text
        required: true
        constraints: [the Abnormal column of FR1, edges inclusive as written]
    relationships: []

  - name: LoadReport
    description: >
      What the back end returns after a load. Not stored. U2 extends it with
      added, updated, rejected-row detail and flagged counts (FR2.5).
    stored: false
    attributes:
      - name: rows_read
        type: integer
        required: true
        min: 0
      - name: rows_stored
        type: integer
        required: true
        min: 0
      - name: rows_skipped
        type: integer
        required: true
        min: 0
        constraints: [rows with no patient ID]
    constraints:
      - rows_read = rows_stored + rows_skipped
    relationships: []

  - name: WorklistItem
    description: >
      A read view of one Result for the worklist page. Derived, never stored.
      In U1 only Abnormal Results become items (BR3.1).
    stored: false
    attributes:
      - name: result_id
        type: identifier
        required: true
        references: Result.result_id
      - name: patient_id
        type: text
        required: true
      - name: patient_name
        type: text
        required: false
      - name: test_type
        type: text
        required: true
      - name: value
        type: text
        required: true
      - name: unit
        type: text
        required: false
      - name: band
        type: enum
        required: true
        allowed: [Abnormal]
      - name: date_resulted
        type: date
        required: true
    relationships:
      - target: Result
        cardinality: one-to-one
        direction: WorklistItem -> Result

  - name: Mark
    description: >
      A coordinator's mark on a Result (FR11). Declared in the contract now
      (BR5.2) with its final shape; stored and acted on from U4.
    stored: false
    attributes:
      - name: mark_id
        type: identifier
        required: true
        unique: true
      - name: result_id
        type: identifier
        required: true
        references: Result.result_id
      - name: mark
        type: enum
        required: true
        allowed: [No Action Needed, Booked, Contacted, No response]
      - name: marked_at
        type: date-time
        required: true
    relationships:
      - target: Result
        cardinality: many-to-one
        direction: Mark -> Result

  - name: LedgerEntry
    description: >
      One line of a patient's ledger (FR13). Declared in the contract now
      (BR5.2); stored and served from U4.
    stored: false
    attributes:
      - name: entry_id
        type: identifier
        required: true
        unique: true
      - name: patient_id
        type: text
        required: true
      - name: result_id
        type: identifier
        required: false
      - name: test_type
        type: text
        required: false
      - name: entry
        type: enum
        required: true
        allowed: [No Action Needed, Booked, Contacted, No response]
      - name: source
        type: enum
        required: true
        allowed: [coordinator, file]
      - name: recorded_at
        type: date-time
        required: true
    relationships:
      - target: Result
        cardinality: many-to-zero-or-one
        direction: LedgerEntry -> Result
```

## Summary

- **Result** is the only stored entity in U1. Every file row with a patient ID becomes one Result, with all 16 template columns kept as read, plus a back-end id, the row number and a U1 band (Abnormal, NotAbnormal or Unbanded).
- **CatalogueEntry** is fixed reference data for the 10 test types. U1 uses only each type's unit, value kind and Abnormal limits.
- **LoadReport** is the answer to a load: rows read, stored and skipped.
- **WorklistItem** is the read view the worklist page shows. U1 lists only Abnormal Results.
- **Mark** and **LedgerEntry** are declared with their final shapes so the contract is complete (Q2). Nothing stores them until U4.
- Field names are snake_case everywhere outside the storage itself, including in TypeScript (Q1).
