# Refined Mockups — ResultLoop

Inputs: `ideation/rough-mockups/wireframes.md` (wireframes), `ideation/rough-mockups/user-flow.md` (user-flow), `inception/user-stories/stories.md` (stories), `inception/requirements-analysis/requirements.md` (requirements), `inception/practices-discovery/team-practices.md` (team-practices), and the answers in `refined-mockups-questions.md` (Q1–Q8, confirmed 2026-12-14).

All names, IDs and values are synthetic. Example as-of date: 14 Dec. Scores below are worked with the agreed formula so they can be used as test data.

## Decisions carried into the screens

| # | Decision | Origin |
|---|----------|--------|
| D1 | MUI components, default theme kept plain | Q1 |
| D2 | Item detail is its own screen; "Why this rank" lives there | Q2, FR8.3 |
| D3 | Four marks on every row; 2×2 grid on phone cards | Q3, FR11.1 |
| D4 | Two-line rows | Q4, FR10.1 |
| D5 | Band = text label + matching colour | Q5 |
| D6 | Accessibility = MUI defaults only | Q6 |
| D7 | One next step, first match wins: Missing information → Unanswered calls → Result overdue → Reviewed, no action → Abnormal with retest → Abnormal/Borderline → Normal | Q7 (refines FR9) |
| D8 | +2 per unanswered call applies only to borderline, abnormal, overdue or missing-information items; normal items stay 0 | Q8 (refines FR8) |

## Screen map

```mermaid
flowchart LR
  W[S1 Worklist - Open] <--> D[S1b Worklist - Done]
  W --> I[S2 Item detail]
  I --> L[S3 Patient ledger]
  W --> F[S4 Load results]
  F --> C{Clear existing?}
  C -->|Continue| F
  F --> W
  I --> W
  L --> I
```

Text version: Worklist Open and Done are two tabs of one screen. A row opens Item detail; Item detail opens the Patient ledger. Load results is reached from the header and returns to the worklist; choosing Clear existing asks for confirmation first.

Every screen has the same header (ResultLoop, Load results button) and footer ("Synthetic data — not real patients").

## S1 — Worklist, Open tab (laptop ≥ 1024 px)

Stories: US2.1, US3.2, US3.3, US3.4, US3.5, US4.1, US4.2, US6.2.

```
+------------------------------------------------------------------------------------------------+
| ResultLoop                                                               [ LOAD RESULTS ]      |
+------------------------------------------------------------------------------------------------+
| Worklist                                                                                       |
| [ OPEN 6 ]  DONE 2                                       Clinician [ All clinicians       v ]  |
+----+--------------------+-------------------+---------------------------------+----------------+
| #  | Patient            | Test              | Reason                          | Next step      |
+----+--------------------+-------------------+---------------------------------+----------------+
| 1  | P-1042 Rosa Diaz   | Chest CT scan     | Abnormal result, no follow-up   | Call patient   |
|    |                    |                   | recorded; Patient not reached   | again          |
|    |                    |                   | 2 times; Follow-up note needs   |                |
|    |                    |                   | checking                        |                |
|    | Suspicious · [ABNORMAL] · Northside Lab (lab range: n/a) · Dr Patel · 6 days overdue        |
|    | [ NO ACTION NEEDED ] [ BOOKED ] [ CONTACTED ] [ NO RESPONSE ]                    score 24   |
+----+--------------------+-------------------+---------------------------------+----------------+
| 2  | P-0560 Ken Okafor  | Potassium         | Abnormal result, no follow-up   | Inform patient |
|    |                    |                   | recorded; Reviewed by clinician,| of the         |
|    |                    |                   | no action recorded              | clinician's    |
|    |                    |                   |                                 | review         |
|    | 6.1 mmol/L · [ABNORMAL] · Eastgate Lab (lab range: 3.5–5.1) · Dr Osei · 1 day overdue        |
|    | [ NO ACTION NEEDED ] [ BOOKED ] [ CONTACTED ] [ NO RESPONSE ]                    score 15   |
+----+--------------------+-------------------+---------------------------------+----------------+
| 3  | P-0877 Amy Lee     | HbA1c (repeat)    | Result overdue by 4 days        | Rebook test    |
|    | not back · [PENDING] · Northside Lab · Dr Patel · 4 days overdue                             |
|    | [ NO ACTION NEEDED ] [ BOOKED ] [ CONTACTED ] [ NO RESPONSE ]                    score 13   |
+----+--------------------+-------------------+---------------------------------+----------------+
| 4  | P-0402 Nia Shah    | Fasting glucose   | Borderline result, no follow-up | Ask clinician  |
|    |                    |                   | recorded                        |                |
|    | 110 mg/dL · [BORDERLINE] · Westfield Lab (lab range: 70–110) · Dr Osei · not overdue         |
|    | [ NO ACTION NEEDED ] [ BOOKED ] [ CONTACTED ] [ NO RESPONSE ]                    score 7    |
+----+--------------------+-------------------+---------------------------------+----------------+
| 5  | P-0311 Mo Khan     | LDL cholesterol   | Missing information: value      | Check with lab |
|    | — · [NO BAND] · Eastgate Lab (lab range: <130) · Dr Brown · not overdue                      |
|    | [ NO ACTION NEEDED ] [ BOOKED ] [ CONTACTED ] [ NO RESPONSE ]                    score 3    |
+----+--------------------+-------------------+---------------------------------+----------------+
| 6  | P-0219 Jo Roy      | LDL cholesterol   | Normal result                   | Mark No Action |
|    |                    |                   |                                 | Needed         |
|    | 112 mg/dL · [NORMAL] · Westfield Lab (lab range: <130) · Dr Brown · not overdue              |
|    | [ NO ACTION NEEDED ] [ BOOKED ] [ CONTACTED ] [ NO RESPONSE ]                    score 0    |
+----+--------------------+-------------------+---------------------------------+----------------+
| Synthetic data — not real patients                                                             |
+------------------------------------------------------------------------------------------------+
```

Worked scores (as-of 14 Dec):

| # | Parts | Score |
|---|-------|-------|
| 1 | CT weight 5×2 = 10; abnormal +4; resulted 5 Dec, limit 3+1 → overdue from 9 Dec, 6 days +6; 2 unanswered calls +4 | 24 |
| 2 | Potassium 5×2 = 10; abnormal +4; resulted 12 Dec, limit 1+1 → overdue from 14 Dec, +1 | 15 |
| 3 | HbA1c 3×2 = 6; repeat test overdue +3; ordered 8 Dec, limit 2+1 → overdue from 11 Dec, +4 | 13 |
| 4 | Glucose 3×2 = 6; borderline +1; resulted 13 Dec, not overdue | 7 |
| 5 | Missing information +3 (no band, so no weight) | 3 |
| 6 | Normal, complete, on time | 0 |

Row 4 is the UAT-6 case: Westfield prints 70–110, so by the lab's range 110 is normal, but the catalogue makes it Borderline.

Layout notes:
- Line 1 carries the decision (rank, patient, test, reason, next step); line 2 is smaller grey text with the facts. [Q4]
- The band is a small MUI Chip with its text in capitals; colour follows the band (see design-system-mapping). [Q5]
- The score is shown at the end of the button line, small and grey; the full breakdown is on the Item detail. [Q2]
- Tapping anywhere on lines 1–2 (not a button) opens S2.
- The tab label carries the count: "OPEN 6", "DONE 2".

### Open tab states

| State | What shows |
|-------|-----------|
| First run, nothing loaded | Centre: "No results loaded yet." and [ LOAD RESULTS ] |
| All marked | "Nothing open. Every item is marked." and a link "See Done" |
| Filter matches nothing | "No open items for Dr Brown." and [ SHOW ALL CLINICIANS ] |
| Loading | 6 skeleton rows (MUI Skeleton) in place of the list |
| Back end unreachable | Error banner: "Can't reach ResultLoop. Showing the list as last loaded." with [ TRY AGAIN ]; the last list stays on screen |
| Mark failed | Snackbar: "Not saved — try again"; the row stays where it was |
| Mark saved | Row leaves the Open list; snackbar "Marked Booked" with [ UNDO ] for 6 seconds |
| No response saved | Row stays; it moves to its new rank; snackbar "No response recorded for P-1042" with [ UNDO ] |
| One item only | "OPEN 1"; list shows the single row |
| Long text | Patient names and reasons wrap; nothing is cut off |

## S1 — Worklist on tablet (768–1023 px)

Same as laptop, with "Next step" folded under "Reason" as a bold line ("Next: Call patient again"), and the four buttons in one line below.

## S1 — Worklist on phone (< 768 px)

```
+--------------------------------+
| ResultLoop          [ LOAD ]   |
| [OPEN 6]  DONE 2               |
| Clinician [ All          v ]   |
+--------------------------------+
| 1  Chest CT scan     score 24  |
|    P-1042 Rosa Diaz            |
|    [ABNORMAL] 6 days overdue   |
|    Abnormal result, no         |
|    follow-up recorded; Patient |
|    not reached 2 times         |
|    Next: Call patient again    |
|  [NO ACTION NEEDED] [BOOKED]   |
|  [CONTACTED]   [NO RESPONSE]   |
+--------------------------------+
| 2  Potassium         score 15  |
|    ...                         |
+--------------------------------+
| Synthetic data — not real      |
| patients                       |
+--------------------------------+
```

- Each item is an MUI Card. Lab, lab range, clinician and value move into the Item detail on phone to keep cards short; band and days overdue stay. [Q4, NFR1]
- Buttons form a 2×2 grid, full width, each at least 44 px tall. [Q3]
- No sideways scrolling at 360 px. [NFR1]

## S1b — Worklist, Done tab

Stories: US4.1, US4.3.

```
+------------------------------------------------------------------------------------------------+
|  OPEN 5   [ DONE 3 ]                                     Clinician [ All clinicians       v ]  |
+--------------------+-------------------+----------------------+-----------------+--------------+
| Patient            | Test              | Marked               | When            |              |
+--------------------+-------------------+----------------------+-----------------+--------------+
| P-0219 Jo Roy      | LDL cholesterol   | No Action Needed     | 14 Dec 10:42    | [ UNDO ]     |
| P-0731 Ali Hassan  | Creatinine        | Booked               | 14 Dec 09:15    | [ UNDO ]     |
| P-0118 Eva Moss    | TSH               | Contacted            | 13 Dec 16:20    | [ UNDO ]     |
+--------------------+-------------------+----------------------+-----------------+--------------+
```

- Newest mark first. Undo returns the item to Open at its ranked position and shows "Back on the worklist". [FR12.2]
- No response is not listed here (it doesn't close an item); it is undone from the ledger.
- Empty: "Nothing marked yet."
- Phone: each entry is a card with Marked, When and a full-width [ UNDO ].

## S2 — Item detail

Stories: US3.3 (Why this rank), US3.4, US4.1, US4.2, US5.1.

```
+------------------------------------------------------------------------------------------------+
| < BACK TO WORKLIST                                                                             |
| Chest CT scan — P-1042 Rosa Diaz                                          Rank 1 of 6          |
+------------------------------------------------------------------------------------------------+
| Result            Suspicious                                  [ABNORMAL]                       |
| Lab               Northside Lab        Lab range   n/a (shown for information only)            |
| Clinician         Dr Patel             Urgency note   Not recorded                             |
| Ordered 2 Dec     Resulted 5 Dec       Reviewed   Not recorded                                |
| Overdue           6 days (Chest CT: 3 days + 1 buffer day, counted from 5 Dec)                 |
| From the file     Follow-up action: Not recorded                                               |
|                   Note: "called pt, vm"  (shown only; never counts as a follow-up)              |
+------------------------------------------------------------------------------------------------+
| Why it's here     Abnormal result, no follow-up recorded; Patient not reached 2 times;          |
|                   Follow-up note needs checking                                                |
| Next step         Call patient again                                                           |
+------------------------------------------------------------------------------------------------+
| Why this rank     Test weight 5 × 2 ........ 10                                                |
|                   Abnormal ................. +4                                                |
|                   6 days overdue ........... +6                                                |
|                   2 unanswered calls ....... +4                                                |
|                   Total .................... 24                                                |
+------------------------------------------------------------------------------------------------+
| [ NO ACTION NEEDED ] [ BOOKED ] [ CONTACTED ] [ NO RESPONSE ]       VIEW PATIENT LEDGER >      |
+------------------------------------------------------------------------------------------------+
```

- A missing field reads "Not recorded", never blank.
- Closing marks return to the worklist with the "Marked … — Undo" snackbar; No response stays on this screen and updates "Why this rank".
- States: loading (skeleton blocks); error "This item could not be loaded." with [ BACK TO WORKLIST ]; item already marked elsewhere: "This item was marked Booked at 10:42." with [ UNDO ].

## S3 — Patient ledger

Stories: US5.1, US5.2, US4.3.

```
+------------------------------------------------------------------------------------------------+
| < BACK                                                                                         |
| Patient ledger — P-1042 Rosa Diaz                                                              |
| 2 unanswered calls · adds +4 to this patient's open items                                      |
+-----------------+-------------------+----------------------+-----------------+-----------------+
| When            | Test              | Entry                | Source          |                 |
+-----------------+-------------------+----------------------+-----------------+-----------------+
| 13 Dec 11:05    | Chest CT scan     | No response          | Coordinator     | [ UNDO ]        |
| 10 Dec          | Chest CT scan     | No response          | Results file    |                 |
| 2 Nov 09:30     | Haemoglobin       | No Action Needed     | Coordinator     | [ UNDO ]        |
+-----------------+-------------------+----------------------+-----------------+-----------------+
```

- Newest first. "Source" tells coordinator entries from file-seeded attempts; file attempts have no Undo and are replaced when the same result is reloaded. [Q6 of user stories]
- Empty: "No marks or calls recorded yet."
- Phone: one card per entry.

## S4 — Load results

Stories: US2.1, US2.2, US2.3, US2.4.

```
+------------------------------------------------------------------------------------------------+
| Load results                                                                                   |
+------------------------------------------------------------------------------------------------+
| Results file (CSV, up to 5 MB / 5,000 rows)                                                    |
| [ CHOOSE FILE ]   results-dec-14.csv                                                           |
|                                                                                                |
| ( ) Add on top of what's stored — keeps your marks and ledgers                                 |
| ( ) Clear existing — removes all results, marks and patient ledgers                            |
|                                                                                                |
|                                                          [ CANCEL ]   [ LOAD ]                 |
+------------------------------------------------------------------------------------------------+
```

- LOAD is disabled until a file and an option are chosen.
- Clear existing opens an MUI Dialog: title "Clear everything?", text "This removes all results, marks and patient ledgers. Continue?", buttons [ CANCEL ] [ CLEAR AND LOAD ].
- While loading: LOAD shows a spinner and the form is disabled.

After loading:

```
+------------------------------------------------------------------------------------------------+
| Load complete                                                                                  |
| Rows read 300 · Added 296 · Updated 0 · Rejected 1 · Flagged for missing information 4        |
|                                                                                                |
| Rejected rows                                                                                  |
|   Row 187 — No patient ID                                                                      |
|                                                                                                |
|                                                                      [ GO TO WORKLIST ]        |
+------------------------------------------------------------------------------------------------+
```

Refusals (nothing stored, nothing changed):

| Case | Message |
|------|---------|
| Empty file | "This file is empty." |
| Not CSV / unreadable | "This file could not be read. Use a CSV results file." |
| No header row | "This file has no header row. Use the ResultLoop template." |
| Too big | "Files are limited to 5 MB and 5,000 rows." |
| Storing failed part-way | "The file could not be loaded. Nothing was changed." |

## Story coverage

| Story | Screen |
|-------|--------|
| US2.1 | S4, S1 |
| US2.2 | S4 (options, Clear dialog), S1 |
| US2.3 | S4 (summary, refusals) |
| US2.4 | S1 row 5, S2 |
| US3.1 | S1 line 2 (band, lab range), S2 |
| US3.2 | S1 rows, S2 overdue line |
| US3.3 | S1 order and score, S2 Why this rank |
| US3.4 | S1 reason and next step, D7 |
| US3.5 | S1 clinician filter |
| US3.6 | S1 tablet and phone layouts |
| US4.1 | S1 and S2 buttons, snackbar |
| US4.2 | S1 and S2 No response |
| US4.3 | S1b, S3 Undo |
| US5.1 | S3 |
| US5.2 | S3 header line, S2 breakdown |
| US6.2 | Footer on every screen |
| US1.x, US6.1, US6.3–US6.5 | No screen (setup, data, deployment, demo) |
