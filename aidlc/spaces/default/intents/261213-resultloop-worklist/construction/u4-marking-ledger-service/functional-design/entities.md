# Entities — U4 Marking and ledger service (`u4-marking-ledger-service`)

Inputs: `inception/units-generation/unit-of-work.md` (unit-of-work, U4), `inception/units-generation/unit-of-work-story-map.md` (US4.1–US4.3, US5.1–US5.2), `inception/requirements-analysis/requirements.md` (FR8.4, FR11–FR13, NFR3), `inception/user-stories/stories.md` (US4.1–US4.3, US5.1–US5.2), the already-stored `LedgerEntry` shape in U1's/U2's `entities.md` and `tables.py`, and the answers in `functional-design-questions.md` (Q1–Q6, confirmed 2026-12-17).

There is no component catalogue (`inception/domain-design/components.md`): Domain Design was skipped. U4 adds no new stored entity — `LedgerEntry` was already declared by U1 and partly populated by U2; U4 is the first Unit to write coordinator-sourced rows into it and the first to read it back for ranking, undo and display. `DoneItem` and `LedgerView` below are response shapes only, not stored.

All data is synthetic. Marks here record what a demo coordinator tapped on a synthetic worklist, never a real clinical action (project rules).

```yaml
entities:
  - name: LedgerEntry
    description: >
      One recorded contact or mark for a patient: a coordinator's tap (mark or
      No response) or a file-seeded contact attempt (U2, BR7.5). U1 declared
      the contract shape; U2 first stored file-sourced rows; U4 is the first to
      store coordinator-sourced rows and the first to read any row back.
    stored: true
    attributes:
      - name: entry_id
        type: identifier (opaque text)
        required: true
        unique: true
        constraints: [assigned by the back end; doubles as `Mark.mark_id` for a coordinator-sourced row (Q1)]
      - name: patient_id
        type: text
        required: true
      - name: result_id
        type: identifier (opaque text)
        required: false
        references: Result.result_id
        constraints: [the Result the coordinator was looking at when they tapped; null is possible only for a hypothetical ledger-only entry, which this release never creates]
      - name: test_type
        type: text
        required: false
        constraints: [carried for ledger display only, never used to decide a mark]
      - name: entry
        type: enum
        required: true
        allowed: [No Action Needed, Booked, Contacted, No response]
        constraints: [the same 4 values as `MarkValue`; a coordinator-sourced row's value comes from the tap, a file-sourced row's is always "No response" (BR7.5)]
      - name: source
        type: enum
        required: true
        allowed: [coordinator, file]
        constraints: [a coordinator-sourced row is written by U4's mark/No-response endpoints and is the only kind `DELETE /marks/{mark_id}` can remove (Q3); a file-sourced row is written only by U2's loader and is replaced wholesale on the next load (BR7.5), never by U4]
      - name: recorded_at
        type: datetime
        required: true
        constraints: [set from real wall-clock time (`datetime.now(UTC)`, U2's loader precedent) at write time, via a dependency-injected `now()` callable so BR18.5's dedupe window stays testable (Q2)]
    constraints:
      - A Result with at least one coordinator-sourced LedgerEntry whose `entry` is in {No Action Needed, Booked, Contacted} is closed (BR12.6, owned by U3, data owned by U4): it never appears as an open item, whatever its band or flags.
      - A second coordinator-sourced LedgerEntry for the same (result_id, entry) recorded within 2 seconds of an existing one is not stored; the existing row's identity is returned instead (BR18.5, Q2).
      - Undo removes exactly the one LedgerEntry named by its entry_id; nothing else is recomputed or cached, because score, open-state and ledger views are all derived at read time from whatever rows remain (BR19.2, BR19.3).
    relationships:
      - target: Result
        cardinality: many-to-zero-or-one
        direction: LedgerEntry.result_id -> Result.result_id
        note: null only for a hypothetical ledger-only entry; every entry this release creates names a Result

  - name: Mark
    description: >
      The response shape `POST /marks` returns and `DELETE /marks/{mark_id}`
      consumes by id. Not a separate stored entity — every Mark is exactly one
      coordinator-sourced LedgerEntry row, viewed through a narrower shape
      (Q1).
    stored: false
    attributes:
      - name: mark_id
        type: identifier (opaque text)
        required: true
        constraints: [equal to the underlying LedgerEntry.entry_id]
      - name: result_id
        type: identifier (opaque text)
        required: true
      - name: mark
        type: enum
        required: true
        allowed: [No Action Needed, Booked, Contacted, No response]
      - name: marked_at
        type: datetime
        required: true
        constraints: [equal to the underlying LedgerEntry.recorded_at]
    relationships:
      - target: LedgerEntry
        cardinality: one-to-one
        direction: Mark.mark_id -> LedgerEntry.entry_id (source = coordinator only)
        note: a view, not a second stored row

  - name: DoneItem
    description: >
      One row of the Done tab (FR12.1, US4.3): a closed item, its mark and the
      display fields a coordinator needs to recognise it and undo it. New
      response shape — U1's original contract table never declared a Done
      list endpoint (Q5).
    stored: false
    attributes:
      - name: result_id
        type: identifier (opaque text)
        required: true
      - name: mark_id
        type: identifier (opaque text)
        required: true
        constraints: [send this to `DELETE /marks/{mark_id}` to undo]
      - name: mark
        type: enum
        required: true
        allowed: [No Action Needed, Booked, Contacted]
        constraints: [never "No response" — that value does not close an item (FR11.3), so it is never the reason a Result appears here]
      - name: marked_at
        type: datetime
        required: true
      - name: patient_name
        type: text
        required: false
      - name: test_type
        type: text
        required: false
      - name: band
        type: enum
        required: true
        allowed: [Normal, Borderline, Abnormal, Unbanded]
      - name: lab
        type: text
        required: false
      - name: lab_range
        type: text
        required: false
      - name: ordering_clinician
        type: text
        required: false
    constraints:
      - Listed newest `marked_at` first (FR12.1); no score, reason or next_step — a closed item is not ranked (Q5).
    relationships:
      - target: Result
        cardinality: many-to-one
        direction: DoneItem.result_id -> Result.result_id

  - name: LedgerView
    description: >
      The response shape for `GET /patients/{patient_id}/ledger` (US5.1).
      Already declared by U1 as `LedgerResponse`/`LedgerEntry`; named here
      only to record the read-time rule U4 adds (Q6).
    stored: false
    attributes:
      - name: patient_id
        type: text
        required: true
      - name: entries
        type: list of LedgerEntry (coordinator- and file-sourced alike)
        required: true
        constraints: [ordered newest `recorded_at` first; an empty list for a patient_id with no rows, never a 404 (Q6) — the id always comes from a Result row the coordinator is already viewing]
    relationships:
      - target: LedgerEntry
        cardinality: one-to-many
        direction: LedgerView.entries -> LedgerEntry (filtered by patient_id)
```

## Summary

U4 adds no new stored table and no new column to `results` — it is the first Unit to write and read `ledger_entries` rows with `source = "coordinator"`. Three response-only shapes carry its behaviour to the API: `Mark` (already declared by U1), the new `DoneItem` (U4's own contract addition for the Done tab, Q5), and `LedgerView` (U1's `LedgerResponse`, unchanged shape, new read rule). Every derived fact — whether a Result is open, what it scores, what it ranks, what the ledger shows — is computed at read time from the current `ledger_entries` rows; U4 stores nothing that a later undo would have to separately unwind (Q3).
