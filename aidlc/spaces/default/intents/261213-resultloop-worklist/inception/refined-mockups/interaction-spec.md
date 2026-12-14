# Interaction Specification — ResultLoop

Inputs: `mockups.md`, `inception/user-stories/stories.md` (stories), `inception/requirements-analysis/requirements.md` (requirements), `refined-mockups-questions.md` (Q1–Q8). Component specs follow `.claude/knowledge/aidlc-design-agent/component-spec-template.md`. Accessibility rows record MUI's default behaviour only (Q6).

## 1. Interaction patterns

| Pattern | Where | Rule |
|---------|-------|------|
| One-tap action with Undo | Marks on rows and Item detail | No confirmation; snackbar with UNDO for 6 s; Undo also on Done tab / ledger at any time |
| Confirmation dialog | Clear existing only | The one destructive action; names exactly what is removed |
| Tabs | Worklist Open / Done | Counts in labels; tab choice kept when returning from Item detail |
| Filter | Clinician select | Applies to Open and Done; kept when moving between tabs; resets on reload of the page |
| Drill-down screen | Row → Item detail → Ledger | Back returns to the previous screen and scroll position |
| Inline status | Snackbar (feedback), Alert banner (errors) | Snackbars for results of an action; banners for conditions that persist |
| Skeleton loading | Worklist, Item detail | Shown after 300 ms; no spinner over the whole page |

## 2. State transitions of an item

```mermaid
stateDiagram-v2
  [*] --> Open: loaded and needs action
  [*] --> NotListed: pending, before limit
  NotListed --> Open: limit reached
  Open --> Open: No response (+2, rank changes)
  Open --> Done: No Action Needed / Booked / Contacted
  Done --> Open: Undo
  Open --> [*]: Clear existing
  Done --> [*]: Clear existing
```

Text version: a loaded result is Open when it needs action, or Not listed while pending before its limit (it becomes Open when the limit is reached). No response keeps it Open with a new rank. The three closing marks move it to Done; Undo moves it back. Clear existing removes everything.

## 3. Next step and reason rules (as shown on screen)

- **Next step:** first match wins — Missing information → "Check with lab"; patient has ≥ 1 unanswered call → "Call patient again"; result overdue (not back) → "Rebook test"; reviewed, no action → "Inform patient of the clinician's review"; abnormal with retest ordered → "Call patient to rebook"; abnormal or borderline → "Ask clinician"; normal → "Mark No Action Needed". [Q7]
- **Reason:** every applicable FR9 reason, joined by "; " in FR9 table order. "Patient not reached 1 time" / "n times"; "Result overdue by 1 day" / "n days".
- **Score:** FR8, with D8 — unanswered-call points only on borderline, abnormal, overdue or missing-information items. [Q8]

## 4. Flows

### Load a file (US2.1–US2.4)
1. Header → LOAD RESULTS → S4.
2. Choose file → name shows; choose Add on top or Clear existing; LOAD enables.
3. LOAD. If Clear existing → dialog → CLEAR AND LOAD (or CANCEL: back to S4, nothing changed).
4. Front end checks size and extension; back end checks again and parses.
5. Success → summary panel → GO TO WORKLIST (Open tab, top of list). Refusal → message on S4, file choice kept.

### Work the list (US3.x, US4.x)
1. Open tab shows ranked items; optionally choose a clinician.
2. Read reason and next step on the row, or tap the row for detail.
3. Call outside the app.
4. Tap the mark. Closing mark → row leaves, snackbar with UNDO; No response → row re-ranks, snackbar with UNDO.

### Correct a mistake (US4.3)
- Within 6 s: UNDO on the snackbar.
- Later: Done tab → UNDO on the entry; or ledger → UNDO on a coordinator No response.

## 5. Components

### ResultRow

| Field | Value |
|---|---|
| Component | ResultRow |
| Description | One open item on the worklist: two lines of information plus the four mark buttons |
| Category | display |

**States**

| State | Description | Trigger |
|---|---|---|
| default | Two lines and buttons | render |
| hover | Row background lightens; pointer cursor on lines 1–2 | mouseover |
| focus | MUI focus outline on the row link and each button | Tab |
| loading | Buttons disabled, spinner on the tapped button | mark request in flight |
| error | Buttons re-enabled; snackbar "Not saved — try again" | mark request failed |
| marked | Row animates out (closing mark) or moves to its new rank (No response) | mark saved |

**Props / Inputs**

| Prop | Type | Required | Default | Description |
|---|---|---|---|---|
| item | object | yes | — | rank, patientId, patientName, testType, value, unit, band, lab, labRange, clinician, daysOverdue, reason, nextStep, score |
| onOpen | function | yes | — | open Item detail |
| onMark | function | yes | — | called with the mark name |
| busy | boolean | no | false | disables buttons while a mark is saving |

**Responsive Behaviour**

| Breakpoint | Behaviour |
|---|---|
| mobile (<768px) | Card; line 2 reduced to band and days overdue; buttons 2×2, full width |
| tablet (768–1024px) | Table row; next step folded under reason; buttons in one line |
| desktop (>1024px) | Table row as in mockups |

**Accessibility**

| Requirement | Implementation |
|---|---|
| ARIA role | MUI TableRow / Card defaults; buttons are `button` |
| Keyboard interaction | MUI defaults: Tab to each button, Enter/Space to activate |
| Label / aria-label | Visible button text |
| Contrast ratio | MUI default theme |
| Screen reader | MUI defaults; snackbar text announced by MUI Snackbar |
| Focus management | MUI defaults |

**Usage Example**

```
<ResultRow item={item} onOpen={openDetail} onMark={markItem} busy={saving} />
```

### MarkButtons

| Field | Value |
|---|---|
| Component | MarkButtons |
| Description | The four marks: No Action Needed, Booked, Contacted, No response |
| Category | input |

| State | Description | Trigger |
|---|---|---|
| default | Four outlined buttons | render |
| disabled | All four disabled | parent busy |
| loading | Spinner in the tapped button | request in flight |

| Prop | Type | Required | Default | Description |
|---|---|---|---|---|
| onMark | function | yes | — | receives "NO_ACTION_NEEDED" \| "BOOKED" \| "CONTACTED" \| "NO_RESPONSE" |
| disabled | boolean | no | false | blocks double taps (FR11.5) |
| layout | "row" \| "grid" | no | "row" | grid = 2×2 on phone |

| Breakpoint | Behaviour |
|---|---|
| mobile (<768px) | 2×2 grid, full width, 44 px tall |
| tablet / desktop | One line |

Accessibility: MUI Button defaults; visible text labels.

```
<MarkButtons onMark={markItem} disabled={busy} layout={isPhone ? "grid" : "row"} />
```

### BandChip

| Field | Value |
|---|---|
| Component | BandChip |
| Description | Text label for the band, coloured to match |
| Category | display |

| State | Description | Trigger |
|---|---|---|
| default | "NORMAL" / "BORDERLINE" / "ABNORMAL" / "PENDING" / "NO BAND" | band value |

| Prop | Type | Required | Default | Description |
|---|---|---|---|---|
| band | "NORMAL" \| "BORDERLINE" \| "ABNORMAL" \| "PENDING" \| "NONE" | yes | — | which label and colour |

Responsive: same at all sizes. Accessibility: MUI Chip defaults; the text carries the meaning. [Q5]

```
<BandChip band="BORDERLINE" />
```

### ClinicianFilter

| Field | Value |
|---|---|
| Component | ClinicianFilter |
| Description | Select limiting both tabs to one ordering clinician |
| Category | input |

| State | Description | Trigger |
|---|---|---|
| default | "All clinicians" | render |
| empty | Disabled with "No clinicians" | nothing loaded |

| Prop | Type | Required | Default | Description |
|---|---|---|---|---|
| clinicians | string[] | yes | — | sorted A–Z from stored results |
| value | string | no | "ALL" | current choice |
| onChange | function | yes | — | new choice |

Responsive: full width on phone. Accessibility: MUI Select defaults, visible label "Clinician".

```
<ClinicianFilter clinicians={list} value={clinician} onChange={setClinician} />
```

### UndoSnackbar

| Field | Value |
|---|---|
| Component | UndoSnackbar |
| Description | Short confirmation of a mark with an UNDO action |
| Category | feedback |

| State | Description | Trigger |
|---|---|---|
| default | "Marked Booked" + UNDO, 6 s | mark saved |
| error | "Not saved — try again", no UNDO | mark failed |
| undone | "Back on the worklist" | undo saved |

| Prop | Type | Required | Default | Description |
|---|---|---|---|---|
| message | string | yes | — | text shown |
| onUndo | function | no | — | shows UNDO when given |

Responsive: bottom centre; full width on phone. Accessibility: MUI Snackbar defaults.

```
<UndoSnackbar message="Marked Booked" onUndo={undoMark} />
```

### LoadForm and ClearDialog

| Field | Value |
|---|---|
| Component | LoadForm (with ClearDialog) |
| Description | File choice, Add on top / Clear existing, LOAD; confirmation for Clear |
| Category | input |

| State | Description | Trigger |
|---|---|---|
| default | No file; LOAD disabled | open S4 |
| ready | File and option chosen; LOAD enabled | choices made |
| confirming | ClearDialog open | LOAD with Clear existing |
| loading | Form disabled, spinner on LOAD | upload in flight |
| error | Refusal message above the buttons; file choice kept | refused or failed |
| done | Summary panel replaces the form | success |

| Prop | Type | Required | Default | Description |
|---|---|---|---|---|
| onLoad | function | yes | — | receives file and mode ("ADD" \| "CLEAR") |
| maxBytes | number | no | 5242880 | size checked before upload |

Responsive: single column on phone; dialog full screen on phone. Accessibility: MUI Dialog / RadioGroup / Button defaults.

```
<LoadForm onLoad={uploadFile} />
```

### WhyThisRank

| Field | Value |
|---|---|
| Component | WhyThisRank |
| Description | Score breakdown on the Item detail |
| Category | display |

| State | Description | Trigger |
|---|---|---|
| default | One line per non-zero part and the total | render |
| empty | "Score 0 — normal result, nothing to chase" | score 0 |

| Prop | Type | Required | Default | Description |
|---|---|---|---|---|
| parts | {label: string, points: number}[] | yes | — | from the back end, already computed |
| total | number | yes | — | sum of parts |

Responsive: same everywhere. Accessibility: MUI List defaults.

```
<WhyThisRank parts={item.scoreParts} total={item.score} />
```

## 6. Timing and feedback targets

| Action | Target | Origin |
|--------|--------|--------|
| Load 300-row file → ranked worklist | < 3 s on the demo environment | NFR2 |
| Mark → list updated | < 1 s | NFR2 |
| Skeleton appears | after 300 ms of waiting | this stage |
| Undo snackbar | 6 s | this stage |
