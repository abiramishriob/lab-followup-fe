# Functional Specification — U4 Marking and ledger service (`u4-marking-ledger-service`)

Inputs: `inception/units-generation/unit-of-work.md` (unit-of-work, U4), `inception/units-generation/unit-of-work-story-map.md` (US4.1–US4.3, US5.1–US5.2), `inception/user-stories/stories.md` (US4.1–US4.3, US5.1–US5.2), `inception/requirements-analysis/requirements.md` (FR8.4, FR11–FR13, NFR3), `entities.md`, `rules.md`, and the answers in `functional-design-questions.md` (Q1–Q6, confirmed 2026-12-17).

There is no component catalogue or contract summary: Domain Design and Contract Design were skipped. U4 is a library embedded in the back-end service (unit-of-work.md), the same way U3 is — it owns no process of its own, only the mark/undo/ledger/Done endpoints and the real `count_unanswered_contacts` logic U3's scoring calls into.

## 1. What this unit delivers

| Story | What U4 delivers |
|-------|-------------------|
| US4.1 Mark an item done | `POST /marks` built (BR18.1–BR18.5); double-submit protection (BR18.5) |
| US4.2 Record a patient who didn't answer | No response's ledger and score effect (BR18.3, BR20.4) |
| US4.3 Done tab and Undo | `GET /done` built (BR19.1); `DELETE /marks/{mark_id}` built (BR19.2–BR19.4) |
| US5.1 See a patient's ledger | `GET /patients/{patient_id}/ledger` built (BR20.1–BR20.2) |
| US5.2 Ledger feeds the ranking | File-seeded contacts counted like coordinator ones (BR20.3–BR20.4) |

Out of this unit (owned elsewhere): band and reason rules (U3, unchanged by this Unit); loading and storing Results, file-seeded contact attempts themselves (U2); screen layouts for marks, Done and the ledger (U7).

## 2. Contract (U1's declared shapes, built; one new endpoint)

All field names are snake_case (BR5.1, carried from U1). `POST /marks`, `DELETE /marks/{mark_id}` and `GET /patients/{patient_id}/ledger` were declared with their final shapes by U1 (501 until built); `GET /done` is new contract surface U4 adds, the same way U3 added `GET /results/{result_id}` (Q5).

| Operation | Path | U4 behaviour | Request | Success response |
|-----------|------|---------------|---------|-------------------|
| Mark an item | `POST /marks` | Built (BR18.1–BR18.5) | `{result_id, mark}` | 201 `Mark` (`{mark_id, result_id, mark, marked_at}`) |
| Undo a mark | `DELETE /marks/{mark_id}` | Built (BR19.2–BR19.4) | path `mark_id` | 200 `{undone: true}` |
| Done list | `GET /done` | Built, new (BR19.1, Q5) | — | 200 `{items: [DoneItem]}` |
| Patient ledger | `GET /patients/{patient_id}/ledger` | Built (BR20.1–BR20.2) | path `patient_id` | 200 `LedgerResponse` (`{patient_id, entries: [LedgerEntry]}`) |

### Errors

| Operation | Refusal | Unexpected failure |
|-----------|---------|---------------------|
| Mark an item | 404 when `result_id` does not exist (reuses U3's BR17.3 wording) | 500 (carried from U1) |
| Undo a mark | 404 when `mark_id` does not exist or names a file-sourced entry (BR19.4) | 500 |
| Done list | — | 500 |
| Patient ledger | — (unknown patient is 200 with an empty list, BR20.2) | 500 |

An unexpected failure changes nothing stored and is logged (BR5.4, carried from U1).

## 3. Workflows

### WF1 — Mark an item done (US4.1; BR18.1, BR18.2, BR18.4, BR18.5)

1. The coordinator taps one of the four mark buttons on an open item (worklist row or item detail).
2. The front end asks `POST /marks` with `{result_id, mark}`.
3. The back end checks the Result exists (404 if not); checks for a recent duplicate of the same `(result_id, mark)` within 2 seconds (BR18.5) — if found, returns that existing `Mark` (idempotent 201, no new row).
4. Otherwise it inserts a coordinator-sourced `LedgerEntry` (BR18.1) and returns the new `Mark`.
5. When the mark is No Action Needed, Booked or Contacted, the item is closed from this point on (BR18.2): the next worklist read excludes it from the Open tab and it appears on the Done tab (WF3).
6. The band never restricts which mark is accepted (BR18.4).

Alternative paths: the back end cannot save the mark → 500, the front end shows "Not saved — try again" and the item stays open (AC4.1.4, carried as a front-end behaviour U7 owns).

### WF2 — Record a patient who didn't answer (US4.2; BR18.3, BR20.4)

1. The coordinator taps No response on an open item.
2. `POST /marks` with `{result_id, mark: "No response"}` runs WF1 steps 2–4, but the item is never closed (BR18.3) — it stays on the Open tab.
3. The next worklist/item-detail read calls the repository's `count_unanswered_contacts` (BR20.4), which now counts this new row along with every other "No response" row (coordinator- or file-sourced, BR20.3) for that patient; U3's own BR14.7/BR16.2 apply the +2 and the "Call patient again" step to every qualifying open item of that patient (U3's rules, unchanged by U4— only where the count comes from changes).

### WF3 — Done tab and Undo (US4.3; BR19.1–BR19.4)

1. The coordinator opens the Done tab.
2. The front end asks `GET /done`; the back end returns every closed item (BR18.2) as a `DoneItem`, ordered newest closing mark first (BR19.1).
3. The coordinator taps Undo on a row (or on an unanswered-contact entry in the ledger, WF4 step 3).
4. The front end asks `DELETE /marks/{mark_id}` with that row's `mark_id`.
5. The back end checks the named `LedgerEntry` exists and is coordinator-sourced (BR19.4; 404 otherwise, including a file-sourced id); it deletes the row and answers `{undone: true}`.
6. Deleting a closing-mark row reopens the item (BR19.2): the next worklist read no longer excludes it (BR18.2), and it reappears at whatever rank its current score gives it — no position is stored to restore.
7. Deleting a "No response" row removes its +2 from every item of that patient it was contributing to (BR19.3) — the same read-time recomputation as WF2.

### WF4 — See a patient's ledger (US5.1–US5.2; BR20.1–BR20.3)

1. The coordinator opens a patient's ledger from any row of theirs (worklist, detail, or Done).
2. The front end asks `GET /patients/{patient_id}/ledger`.
3. The back end returns every `LedgerEntry` for that patient — coordinator-made marks and No-response taps, and file-seeded contact attempts from U2's load (BR20.3) — newest first (BR20.1); each Undo button on a ledger row uses that entry's own `entry_id` as `mark_id` (WF3 step 4), but is shown only for entries the front end allows undoing (coordinator-sourced ones, since a file-sourced id would 404, BR19.4).
4. A patient with no entries at all (never marked, never contacted) gets `{patient_id, entries: []}`, not a 404 (BR20.2) — the screen shows "No marks or calls recorded yet." (AC5.1.2).

## 4. States

### Result → open/closed lifecycle (U4's contribution to U3's state diagram)

```mermaid
stateDiagram-v2
  [*] --> Open: U3's BR12.1-BR12.5 says so, no closing LedgerEntry exists
  Open --> Closed: POST /marks with No Action Needed, Booked or Contacted (BR18.2)
  Closed --> Open: DELETE /marks/{mark_id} on that closing entry (BR19.2)
  Open --> Open: POST /marks with No response (BR18.3) — stays open, score changes
  Closed --> [*]
```

<!-- Text fallback: a Result U3 would otherwise call open becomes Closed the moment a coordinator records a closing mark (No Action Needed, Booked or Contacted); undoing that mark returns it to Open. Recording No response never changes open/closed state, only the score. U3 recomputes open/closed on every read from whatever LedgerEntry rows currently exist — U4 stores no separate status field. -->

### Done tab

| State | Shown | Moves to |
|-------|-------|----------|
| List | closed items, newest closing mark first (BR19.1) | Open tab's item when Undo is tapped (WF3) |
| Empty | "Nothing marked yet." (no AC specifies the exact wording; carried as a placeholder for U7 to confirm with product) | List once the first item is closed |

### Patient ledger

| State | Shown |
|-------|-------|
| Entries | every mark and unanswered contact, newest first (BR20.1), each with an Undo button when coordinator-sourced |
| Empty | "No marks or calls recorded yet." (AC5.1.2, BR20.2) |

## 5. Entity relationships (derived from `entities.md`)

```mermaid
erDiagram
  RESULT ||--o{ LEDGER_ENTRY : "coordinator marks and No-response taps"
  LEDGER_ENTRY ||--o| MARK : "coordinator-sourced row, viewed as"
  RESULT ||--o| DONE_ITEM : "closed, read as"
  PATIENT_ID ||--o{ LEDGER_ENTRY : "ledger and unanswered-contacts count by"
```

<!-- Text fallback: a Result has zero or more ledger entries, created by a coordinator's mark/No-response tap. A coordinator-sourced ledger entry is the same row viewed through the narrower Mark shape. A closed Result is read as a Done item. A patient (by patient_id, not a stored entity) has zero or more ledger entries, which both the ledger view and the unanswered-contacts count read. -->

## 6. Rules summary (derived from `rules.md`)

| Area | Rules |
|------|-------|
| Marking and closing | BR18.1 one tap, one entry · BR18.2 closing marks exit Open · BR18.3 No response stays open · BR18.4 any mark, any band · BR18.5 double-tap dedupe |
| Done and Undo | BR19.1 Done tab, newest first · BR19.2 Undo a closing mark reopens · BR19.3 Undo No response removes +2 · BR19.4 Undo only coordinator rows |
| Ledger and unanswered contacts | BR20.1 every entry, newest first · BR20.2 unknown patient → empty list · BR20.3 file contacts count equally · BR20.4 repository.count_unanswered_contacts replaces U3's stub |

## 7. Assumptions

- [assumption] `recorded_at` is real wall-clock time (`datetime.now(UTC)`), the same precedent U2's loader already uses — not U3's day-granularity `as_of`, which is the wrong tool for a 2-second window. The clock is reached through a dependency-injected `now()` callable (real time by default, fixed in tests) so BR18.5's dedupe window stays testable without waiting on real elapsed time.
- [assumption] The Done tab (`GET /done`) returns every closed item with no pagination or date filtering at Minimal depth, since the demo dataset is small and FR12.1 asks only for "newest mark first." A later release can add paging without changing this shape's meaning.
- [assumption] A ledger row's Undo button is a front-end (U7) decision to show only for coordinator-sourced entries, since the back end already refuses to delete a file-sourced one (BR19.4); this spec does not add a `source` field to the public `LedgerEntry`'s undo-ability beyond what is already there.

## 8. Settled in later stages

- **NFR Requirements:** whether the 2-second double-submit window (BR18.5) needs a security/abuse-resistance note (e.g. a coordinator rapidly alternating marks on the same item); the Done tab's empty-state wording (placeholder above).
- **Marking, Done and ledger screens (U7):** the Undo snackbar's exact text and timing; which ledger rows show an Undo button in the UI.

## 9. Known gap

- **AC5.2.2** ("a file row with contact attempts 1 and outcome 'reached'... the ledger shows the attempt as reached and the score is unchanged") is only half built. The score-unchanged half holds today: U2's BR7.5 creates no `ledger_entries` row at all for a "reached" outcome, so nothing adds to the score. But the ledger-display half — showing the attempt as "reached" — has no home in the current design: `LedgerEntry.entry` is restricted to the 4 `MarkValue` literals U1 already declared (`No Action Needed`, `Booked`, `Contacted`, `No response`), none of which is "reached", and widening that contract shape is out of scope for this Unit (team.md: contract changes need both front-end and back-end agreement). Today a "reached" attempt is simply absent from the ledger, not shown as reached. Traced as `GAP` in `traceability.json`, not `N/A`, since the score-unchanged half is covered but the display half genuinely is not — left for the human to decide: accept the absence as sufficient, or send this back to extend the contract.
