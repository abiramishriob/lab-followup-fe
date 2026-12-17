# Rules — U4 Marking and ledger service (`u4-marking-ledger-service`)

Inputs: `inception/requirements-analysis/requirements.md` (FR8.4, FR11, FR12, FR13, NFR3), `inception/user-stories/stories.md` (US4.1–US4.3, US5.1–US5.2), `entities.md` (this Unit), and `construction/u3-worklist-rules/functional-design/rules.md` (BR12.6, BR14.7, BR16.2 — the rules U3 wrote against data U4 now owns). Rule groups 1–17 belong to U1–U3; this Unit continues at group 18.

```yaml
rules:
  # ---- Group 18: Marking and closing ----
  - id: BR18.1
    statement: A coordinator's tap on an open item records exactly one of the 4 marks as a coordinator-sourced LedgerEntry.
    category: calculation
    applies_to: LedgerEntry
    trigger: POST /marks
    logic: insert LedgerEntry(result_id, entry=mark, source="coordinator", recorded_at=as_of) unless BR18.5 applies
    violation: n/a
    source: [FR11.1]
  - id: BR18.2
    statement: No Action Needed, Booked and Contacted close the item; it leaves the Open tab (U3's BR12.6 reads this data) and appears on the Done tab instead.
    category: policy
    applies_to: Result (via LedgerEntry)
    trigger: a coordinator-sourced LedgerEntry with entry in {No Action Needed, Booked, Contacted} exists for the Result
    logic: repository excludes any result_id with such a row from read_open_items, before U3's per-row BR12.1-BR12.5 checks run
    violation: a closed Result still appearing on the Open tab is a defect
    source: [FR11.2]
    note: U3 wrote BR12.6 and the WorklistItem-side consequence; U4 owns the data that makes it true. No new column on Result — closed-ness is never cached (entities.md).
  - id: BR18.3
    statement: No response does not close the item; it adds an unanswered-contact LedgerEntry and the item stays on the Open tab with its new score.
    category: calculation
    applies_to: LedgerEntry, WorklistItem.score (via U3's BR14.7)
    trigger: POST /marks with mark="No response"
    logic: insert LedgerEntry(result_id, entry="No response", source="coordinator", recorded_at=as_of) unless BR18.5 applies; no exclusion from read_open_items
    violation: n/a
    source: [FR11.3]
  - id: BR18.4
    statement: Any of the 4 marks is accepted on any open item, whatever its band.
    category: validation
    applies_to: POST /marks
    trigger: a mark is submitted for an open, existing Result
    logic: the endpoint never inspects Result.band before accepting a mark
    violation: n/a
    source: [FR11.4]
  - id: BR18.5
    statement: Marking the same item with the same mark twice in quick succession records one mark, not two.
    category: constraint
    applies_to: LedgerEntry
    trigger: POST /marks
    logic: >
      IF a coordinator-sourced LedgerEntry exists with the same (result_id,
      entry) and recorded_at within 2 seconds of `now()` THEN answer 201 with
      that existing entry's mark_id/marked_at and insert nothing ELSE insert a
      new row (BR18.1/BR18.3), with recorded_at = `now()`
    violation: two LedgerEntry rows for the same double-tap is a defect
    source: [FR11.5]
    note: >
      `recorded_at` is wall-clock time (`datetime.now(UTC)`), the same
      precedent U2's loader already uses for file-seeded LedgerEntry rows —
      there is no U3-style injected `as_of` convention at this granularity
      (U3's `as_of` is a `date`, day-granularity, used for overdue/scoring
      math, not for this 2-second window). `now()` is a dependency-injected
      callable (default: real wall-clock; overridable with a fixed value in
      tests), the ordinary way time-sensitive code is made deterministic for
      tests — not a reuse of U3's as_of. Accepted limitation: a coordinator
      who genuinely taps the same mark twice on purpose within the window
      (not a double-tap) is also deduplicated; FR11.5 only asks that a
      double-tap record one mark, and this rule cannot tell the two apart —
      flagged for NFR Requirements as a possible usability note, not a defect
      to fix here.

  # ---- Group 19: Done tab and Undo ----
  - id: BR19.1
    statement: The Done tab lists closed items, newest closing mark first, each with an Undo button.
    category: calculation
    applies_to: DoneItem list
    trigger: GET /done
    logic: select every Result with a coordinator-sourced closing LedgerEntry (BR18.2), order by that LedgerEntry.recorded_at descending
    violation: n/a
    source: [FR12.1]
  - id: BR19.2
    statement: Undoing a closing mark removes it and the ledger entry it created; the item returns to the Open tab at its ranked position.
    category: constraint
    applies_to: LedgerEntry, Result (via BR18.2)
    trigger: DELETE /marks/{mark_id} where the named LedgerEntry.entry is a closing mark
    logic: delete the LedgerEntry row; no other state changes — the next worklist read recomputes openness (BR18.2 no longer excludes it) and score/rank from what remains
    violation: n/a
    source: [FR12.2]
  - id: BR19.3
    statement: Undoing an unanswered-contact entry removes it and the +2 it was contributing to every qualifying open item of that patient.
    category: constraint
    applies_to: LedgerEntry, WorklistItem.score (via U3's BR14.7)
    trigger: DELETE /marks/{mark_id} where the named LedgerEntry.entry is "No response"
    logic: delete the LedgerEntry row; the next worklist read's unanswered_contacts count (BR20.4) no longer includes it
    violation: n/a
    source: [FR12.3]
  - id: BR19.4
    statement: Only a coordinator-sourced ledger entry can be undone; an unknown id or a file-sourced id answers 404.
    category: validation
    applies_to: DELETE /marks/{mark_id}
    trigger: the named entry_id does not exist, or exists with source="file"
    logic: IF no LedgerEntry with that entry_id and source="coordinator" THEN 404, reusing U3's BR17.3 "a 404 names the unknown id" wording, never revealing whether a file-sourced row exists under that id
    violation: deleting a file-sourced row (which U2's next load replaces wholesale, BR7.5) is a defect
    source: [FR12.2, FR12.3]

  # ---- Group 20: Ledger and unanswered contacts ----
  - id: BR20.1
    statement: A patient's ledger lists every mark and every unanswered contact for them, coordinator- and file-sourced alike, with date and time, test type and mark, newest first.
    category: calculation
    applies_to: LedgerView
    trigger: GET /patients/{patient_id}/ledger
    logic: select every LedgerEntry where patient_id matches, order by recorded_at descending
    violation: n/a
    source: [FR13.1]
  - id: BR20.2
    statement: The ledger is opened from any row belonging to that patient, and an unknown or never-seen patient_id answers 200 with an empty list, not 404.
    category: validation
    applies_to: GET /patients/{patient_id}/ledger
    trigger: the request's patient_id matches zero LedgerEntry rows
    logic: IF no rows match THEN return LedgerView(patient_id, entries=[]) ELSE the matching rows (BR20.1)
    violation: n/a
    source: [FR13.3]
    note: the patient_id comes from a Result row the coordinator is already viewing, never user-typed input (functional-design Q6).
  - id: BR20.3
    statement: A file row's contact attempts with outcome "no response" are already in the ledger as unanswered contacts from the moment the file loads (U2, BR7.5); U4 adds no separate seeding step and counts those rows exactly like coordinator-made ones.
    category: calculation
    applies_to: LedgerEntry (source=file), unanswered_contacts (BR20.4)
    trigger: the worklist, ledger or score is computed
    logic: no distinction by source when counting or listing unanswered contacts
    violation: n/a
    source: [FR13.2, FR8.4]
  - id: BR20.4
    statement: Every open-items/detail read counts, per patient, every LedgerEntry whose entry is "No response", coordinator- or file-sourced, undone ones excluded because they no longer exist.
    category: calculation
    applies_to: the repository's count_unanswered_contacts, consumed by U3's score_item/build_worklist_item
    trigger: the worklist or item detail is requested
    logic: count_unanswered_contacts(patient_ids) -> {patient_id: count(LedgerEntry WHERE patient_id = p AND entry = "No response")}, one batched, storage-level query
    violation: n/a
    source: [FR8.4]
    note: >
      U3's own `worklist_rules.py` is deliberately storage-free (its own
      docstring: shares no code with the loader or U4's marking service), so
      the real count cannot live inside the always-0
      `worklist_rules.unanswered_contacts` stub U3 shipped — that stub only
      ever had access to a bare `patient_ids` list, no database handle. U4's
      real implementation is a new `Repository.count_unanswered_contacts`
      method (storage already owns the `ledger_entries` table); `routes.py`'s
      two call sites change from `worklist_rules.unanswered_contacts(ids)` to
      `repository.count_unanswered_contacts(ids)` (the repository is already
      in scope there via `request.app.state.repository`), then pass the
      resulting counts into `worklist_rules.score_item`/`build_worklist_item`
      exactly as today — U3's own scoring logic (BR14.7, BR16.2) and those
      two functions' signatures are untouched; only where the count comes
      from changes. This sits on the same side of the dependency direction
      as the existing `repository.py` -> `worklist_rules.py` import for
      `is_open_row` (U3 code-generation review's noted layering inversion),
      so it adds no new circular import.

reverse:
  - id: BR12.1
    status: N/A
    target: cross-unit reference only (u3-worklist-rules owns this rule); cited in BR18.2's logic to show where U3's per-row checks sit relative to U4's closing exclusion, not a local U4 rule
  - id: BR12.5
    status: N/A
    target: cross-unit reference only (u3-worklist-rules owns this rule); cited alongside BR12.1 in BR18.2's logic for the same reason
  - id: BR12.6
    status: N/A
    target: cross-unit reference only (u3-worklist-rules owns this rule); U4's BR18.2 is the data-side twin of U3's BR12.6, cited throughout as the rule U3 wrote against data U4 now owns
  - id: BR14.7
    status: N/A
    target: cross-unit reference only (u3-worklist-rules owns this rule); cited wherever U4's BR18.3/BR20.4 note that U3's own scoring rule, unchanged, is what consumes U4's data
  - id: BR16.2
    status: N/A
    target: cross-unit reference only (u3-worklist-rules owns this rule); cited alongside BR14.7 for the same reason
  - id: BR17.3
    status: N/A
    target: cross-unit reference only (u3-worklist-rules owns this rule); BR19.4 reuses its "a 404 names the unknown id" wording by cross-reference, not by redefining it
  - id: BR7.5
    status: N/A
    target: cross-unit reference only (u2-import-service owns this rule); cited wherever U4's rules note that file-seeded ledger rows are U2's to create and replace, never U4's
```

## Summary

| Rule | Statement (short) | Category | Source |
|------|--------------------|----------|--------|
| BR18.1 | One tap, one coordinator LedgerEntry | calculation | FR11.1 |
| BR18.2 | Closing marks remove the item from Open (data for U3's BR12.6) | policy | FR11.2 |
| BR18.3 | No response stays open, adds unanswered contact | calculation | FR11.3 |
| BR18.4 | Any mark accepted on any band | validation | FR11.4 |
| BR18.5 | Double-tap within 2s records one mark, idempotent reply | constraint | FR11.5 |
| BR19.1 | Done tab: closed items, newest mark first | calculation | FR12.1 |
| BR19.2 | Undo a closing mark reopens the item | constraint | FR12.2 |
| BR19.3 | Undo an unanswered contact removes its +2 | constraint | FR12.3 |
| BR19.4 | Undo only works on coordinator rows; else 404 | validation | FR12.2, FR12.3 |
| BR20.1 | Ledger: every entry for the patient, newest first | calculation | FR13.1 |
| BR20.2 | Unknown patient → empty ledger, not 404 | validation | FR13.3 |
| BR20.3 | File-seeded contacts count like coordinator ones | calculation | FR13.2, FR8.4 |
| BR20.4 | New repository.count_unanswered_contacts replaces U3's always-0 stub | calculation | FR8.4 |
