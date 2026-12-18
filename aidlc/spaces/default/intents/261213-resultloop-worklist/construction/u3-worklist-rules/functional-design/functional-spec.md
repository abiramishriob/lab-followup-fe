# Functional Specification — U3 Worklist rules (`u3-worklist-rules`)

Inputs: `inception/units-generation/unit-of-work.md` (unit-of-work, U3), `inception/units-generation/unit-of-work-story-map.md` (unit-of-work-story-map, US3.1–US3.5), `inception/user-stories/stories.md` (US3.1–US3.5), `inception/requirements-analysis/requirements.md` (FR1, FR5–FR10), `entities.md`, `rules.md`, and the answers in `functional-design-questions.md` (Q1–Q3, confirmed 2026-12-17).

There is no component catalogue or contract summary: Domain Design and Contract Design were skipped. U3 is a library embedded in the back-end service (unit-of-work.md); it owns no process of its own, only the worklist/item-detail read endpoints and the scoring logic the service calls.

## 1. What this unit delivers

This unit implements these stories from `inception/user-stories/stories.md`:

| Story | What U3 delivers |
|-------|------------------|
| US3.1 Band from our catalogue | Full Normal/Borderline/Abnormal banding from the catalogue (BR11.1); lab range shown, never used to band (BR11.2) |
| US3.2 Find the open items | Open-item rules (BR12.1–BR12.6) and both overdue clocks (BR13.1–BR13.3) |
| US3.3 Ranked by priority, with the reason for the rank | The priority score and its breakdown (BR14.1–BR14.8), stable ordering (BR15.1–BR15.2) |
| US3.4 One-line reason and suggested step | Reason and next-step rules (BR16.1–BR16.3) |
| US3.5 Filter by clinician | The clinician filter (BR17.1) — first to cut; U3 still builds it since it is on the worklist query U3 owns |

Out of this unit (owned elsewhere): loading and storing Results (U2), marks/Done/Undo/ledger (U4), the unanswered-contact count itself (U4 fills U3's stub interface), screen layouts (U6).

## 2. Contract (U1/U2 subset + U3's additions)

All field names are snake_case (BR5.1, carried from U1). U3 only **adds** to `GET /worklist`, per U1's functional-spec "What later units add" table, and adds one new endpoint for item detail (Q1).

| Operation | Path | U3 behaviour | Shape | Request | Success response |
|-----------|------|---------------|-------|---------|------------------|
| Worklist | `GET /worklist` | Built: full open-item set, scored, reasoned, ordered, filterable | U1 subset + U2's `missing_information` + U3's additions | optional query `clinician` (BR17.1) | 200 `{items: [WorklistItem], results_stored: int}` |
| Item detail | `GET /results/{result_id}` | Built (new, Q1) | final | — | 200 WorklistItem (one item, BR17.3) |

### Worklist item fields U3 adds (per U1's forward-declared list)

`band` grows to `Normal \| Borderline \| Abnormal`; new fields `score`, `score_parts` (list of `{part, points}`), `reason`, `next_step`, `days_overdue`, `lab`, `lab_range`, `ordering_clinician`, `date_ordered` (entities.md). `unanswered_contacts` rides along once U4 fills the interface it is currently stubbed to 0 (BR14.7) and is omitted from the item while 0.

### Errors

| Operation | Refusal | Unexpected failure |
|-----------|---------|--------------------|
| Worklist | — | 500 `{message: "The server could not complete the request."}` (carried from U1) |
| Item detail | 404 `{message: "No result with that id."}` (BR17.3) | 500 `{message: "The server could not complete the request."}` |

An unexpected failure changes nothing stored and is logged (BR5.4, carried from U1).

## 3. Workflows

### WF1 — View the worklist, fully scored (US3.1–US3.4; BR11.1–BR17.4)

1. The coordinator opens the Worklist page (or returns to it).
2. The front end asks `GET /worklist`, with `clinician` when a filter is chosen (BR17.1).
3. For every stored Result, the back end decides whether it is open (BR12.1–BR12.6); for an open one it computes its band (BR11.1), days overdue by whichever clock applies (BR13.1–BR13.3), score and score breakdown (BR14.1–BR14.8, reading U4's unanswered-contacts interface, stubbed to 0), and reason/step (BR16.1–BR16.3).
4. Open items are sorted (BR15.1) and, when a clinician filter is set, narrowed to it (BR17.1) without changing the relative order.
5. The back end returns the list with `results_stored`, so the front end can tell "nothing loaded" from "nothing open" (BR17.2, carried from the skeleton's same distinction).
6. With no items, the page shows why: no data loaded, no items for the filtered clinician, or everything marked (BR17.2).

Alternative paths: back end unreachable or refuses → the page keeps its last list and shows a plain message (BR6.3, carried from U1).

### WF2 — "Why this rank" (US3.3; BR14.1–BR14.8)

1. The coordinator expands "Why this rank" on a row, or opens item detail.
2. The item already carries `score_parts` from WF1/WF3; no extra request is made for the breakdown itself.
3. Each listed part (Test weight, Band, Retest ordered, Days overdue, Missing information, Unanswered contacts) shows its label and points, in the order BR14.1 computed them; a part that did not apply is not shown (AC3.3.1's "both parts" example: test weight and band only, for a plain abnormal result with no other factor).

### WF3 — Open item detail (US3.2–US3.4; BR17.3)

1. The coordinator taps a worklist row (open) or a Done-tab row (closed, U4) to open Item detail.
2. The front end asks `GET /results/{result_id}`.
3. The back end looks up the Result; if it exists, returns it in the WorklistItem shape (open or closed — detail does not require the item to still be open, Q1) with its current score/reason if still open, or its stored state if closed; if it does not exist, 404.
4. The screen shows the full field set plus the score breakdown (WF2).

### WF4 — Filter by clinician (US3.5; BR17.1, BR17.2)

1. The coordinator chooses a clinician (or "All").
2. The front end asks `GET /worklist?clinician=<name>` (or omits the parameter for "All").
3. The back end narrows WF1's already-ordered list to that clinician's items, keeping their relative order (BR17.1).
4. An empty result for a chosen clinician shows "No open items for <clinician>." (BR17.2). (AC3.5.1, AC3.5.2)

### WF5 — The unanswered-calls override (US3.4; BR16.2, BR14.7)

1. While building an item's reason and step (WF1), the back end calls the unanswered-contacts interface for the item's patient (stubbed to 0 until U4; BR14.7's note).
2. If the count is 0, reason/step follow BR16.1 as usual.
3. If the count is 1 or more: the step becomes "Call patient again" regardless of band (BR16.2); the reason still includes "Patient not reached <n> times" via BR16.1's join; and, only when the item is Borderline, Abnormal, overdue, or missing-information (BR14.7), the score gains +2 per unanswered contact.
4. A plain Normal/complete/on-time item (BR12.3) never gains the unanswered-contacts score part even if the patient has unanswered contacts (BR14.7's narrowing of FR8.4), but still shows the "Call patient again" step if the patient has one, because BR16.2 and BR14.7 are independent (step override vs score bonus).

## 4. States

### Result → open-item lifecycle (U3's view)

```mermaid
stateDiagram-v2
  [*] --> Pending: stored, no date_resulted
  [*] --> Resulted: stored, has date_resulted
  Pending --> OpenOverdue: as_of >= date_ordered + limit (BR13.1)
  Pending --> NotListed: as_of < date_ordered + limit
  Resulted --> OpenBand: band is Borderline or Abnormal (BR12.1)
  Resulted --> OpenNormal: band is Normal, not flagged (BR12.3)
  Resulted --> OpenFlagged: missing_information non-empty (BR12.4)
  Resulted --> OpenReviewed: date_reviewed set, no action/note (BR12.5)
  OpenOverdue --> Closed: a mark is recorded (U4)
  OpenBand --> Closed: a mark is recorded (U4)
  OpenNormal --> Closed: a mark is recorded (U4)
  OpenFlagged --> Closed: a mark is recorded (U4)
  OpenReviewed --> Closed: a mark is recorded (U4)
  Closed --> [*]
```

<!-- Text fallback: a stored Result is Pending (no result date) or Resulted. A Pending result becomes an open, overdue item once it crosses its limit, otherwise it is not listed. A Resulted item is open when its band is Borderline/Abnormal, when it is Normal and complete, when it is flagged for missing information, or when it was reviewed with no follow-up; any open item becomes Closed once U4 records a mark. -->

A reopened item after Undo (U4) re-enters at whichever open state its current data implies; U3 recomputes the state fresh on every read, it does not persist a worklist-item record.

### Worklist page (U3's contribution)

| State | Shown | Moves to |
|-------|-------|----------|
| List | items in BR15.1 order, filtered by BR17.1 when a clinician is chosen | Filtered when a clinician is picked; Detail when a row is tapped |
| Empty — nothing loaded | "No results loaded yet." (BR17.2) | List once a load succeeds (U2) |
| Empty — filtered | "No open items for \<clinician\>." (BR17.2) | List when the filter is cleared or changed |
| Empty — all marked | "Nothing open. Every item is marked." (BR17.2) | List when an item is reopened (U4 Undo) |

### Item detail page

| State | Shown |
|-------|-------|
| Loading | skeleton loading (interaction-spec.md), separate from the worklist's own loading |
| Found | the full WorklistItem shape plus "Why this rank" (WF2, WF3) |
| Not found | 404's message; the front end routes back to the worklist (BR17.3) |

## 5. Entity relationships (derived from `entities.md`)

```mermaid
erDiagram
  CATALOGUE_ENTRY |o--o{ RESULT : "bands"
  RESULT ||--o| WORKLIST_ITEM : "read as (open or by id)"
  WORKLIST_ITEM ||--o{ SCORE_PART : "breaks down into"
  RESULT |o--o{ LEDGER_ENTRY : "unanswered contacts feed score (U4)"
```

<!-- Text fallback: a catalogue entry bands many Results, and a Result has zero or one catalogue entry. A Result is read as at most one worklist item, whether through the list or by id. A worklist item breaks down into zero or more score parts. A Result's ledger entries (owned by U4) feed into its score through the unanswered-contacts count. -->

## 6. Rules summary (derived from `rules.md`)

| Area | Rules |
|------|-------|
| Catalogue and band | BR11.1 full three-way band · BR11.2 lab range never bands |
| Open items | BR12.1 Borderline/Abnormal · BR12.2 pending overdue · BR12.3 Normal/complete · BR12.4 flagged always open · BR12.5 reviewed no action · BR12.6 marked removes from Open |
| Overdue clocks | BR13.1 result-overdue · BR13.2 follow-up-overdue · BR13.3 one clock applies, uncapped |
| Priority score | BR14.1 sum of parts · BR14.2 weight ×2 (incl. pending overdue) · BR14.3 band points · BR14.4 retest +3 · BR14.5 days capped at 7 · BR14.6 missing info +3 · BR14.7 unanswered contacts +2, excludes plain Normal · BR14.8 Normal scores 0 |
| Ordering | BR15.1 score, date, patient ID · BR15.2 stable |
| Reason and step | BR16.1 FR9 join and first-match step · BR16.2 unanswered-calls override · BR16.3 fixed wording only |
| Worklist, detail, filter | BR17.1 clinician filter · BR17.2 empty-list messages · BR17.3 item detail, 404 · BR17.4 fields shown |

## 7. Assumptions

- [assumption] "As-of date" for every overdue calculation is the back end's own clock (UTC date), not the browser's, since U3 is a back-end library with no access to the browser's time zone; the domain term in requirements.md says "the browser's time zone" for the UI as a whole, but the scoring library computes on the server. Flagging this for NFR Requirements to confirm or correct.
- [assumption] `unanswered_contacts` is called once per worklist request with the full set of patient IDs on that page (batched, per Q3), not once per item, to keep the read endpoint's cost proportional to patients shown rather than items.
- [assumption] Item detail (`GET /results/{result_id}`) is allowed for a closed (marked) Result too, since the Done tab and ledger screens (U7) also link to it; U3 does not restrict detail to open items only.
- [assumption] A Result whose test type is "Unknown test type" (FR1.3, U2's missing-information flag) has no `band` field at all in the WorklistItem (rather than `null` or `Unbanded`), since `band`'s allowed list on the open-item shape is now `Normal | Borderline | Abnormal` only (entities.md); NFR/contract design can confirm the exact JSON shape (omitted key vs explicit null).

## 8. Settled in later stages

- **NFR Requirements:** the as-of-date time zone assumption above; the worklist/item-detail response-time targets beyond NFR2's 3-second figure; concurrent-read behavior.
- **Marking and ledger service (U4):** the real `unanswered_contacts` implementation, replacing U3's always-0 stub; whether U4 calls U3's scoring again after a mark/Undo or U3 is purely request-driven (this spec assumes the latter: U3 recomputes on every read, per section 4's note).
- **Contract/NFR Design:** JSON field presence conventions (omitted vs null) for optional fields.
