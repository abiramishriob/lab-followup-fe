# Wireframes — ResultLoop (low fidelity)

Built from the intent statement (`aidlc/spaces/default/intents/261213-resultloop-worklist/ideation/intent-capture/intent-statement.md`), the scope document (`aidlc/spaces/default/intents/261213-resultloop-worklist/ideation/scope-definition/scope-document.md`), the intent backlog (`aidlc/spaces/default/intents/261213-resultloop-worklist/ideation/scope-definition/intent-backlog.md`) and the answers in `rough-mockups-questions.md`. All data shown is made up. Labels are real; layout and spacing are rough.

## Information Architecture

```
ResultLoop
├── Worklist (home)            — tabs: Open | Done
│   ├── filter: Clinician
│   ├── action: Load results   → Load results screen
│   ├── row action: mark No Action Needed / Booked / Contacted
│   └── row click              → Item detail
├── Item detail                → link to Patient ledger
├── Patient ledger
└── Load results
```

Four screens (Q1). The Done list is a tab on the Worklist, not a fifth screen (Q3).

## Screen 1 — Worklist (home), Open tab, populated

```
+----------------------------------------------------------------------------------+
| ResultLoop                                              [ Load results ]         |
+----------------------------------------------------------------------------------+
| Worklist                                                                         |
| [ Open (23) ]  [ Done (41) ]          Clinician: [ All clinicians      v ]       |
+----+---------------+--------------+----------------------------+-----------------+
| #  | Patient       | Test         | Reason                     | Next step       |
+----+---------------+--------------+----------------------------+-----------------+
| 1  | P-1042 R. Diaz| CT scan      | Abnormal, 4 days overdue   | Ask clinician   |
|    |               |              | 2 contacts, no reply       |                 |
|    | [No Action Needed] [Booked] [Contacted]                                     |
+----+---------------+--------------+----------------------------+-----------------+
| 2  | P-0877 A. Lee | Retest: HbA1c| Retest ordered, not taken  | Rebook test     |
|    | [No Action Needed] [Booked] [Contacted]                                     |
+----+---------------+--------------+----------------------------+-----------------+
| 3  | P-0311 M. Khan| Lipid panel  | ! Missing information:     | Check with lab  |
|    |               |              |   no reference range       |                 |
|    | [No Action Needed] [Booked] [Contacted]                                     |
+----+---------------+--------------+----------------------------+-----------------+
| ...                                                                              |
+----------------------------------------------------------------------------------+
| Synthetic data — not real patients                                               |
+----------------------------------------------------------------------------------+
```

- Compact rows: rank, patient, test type, reason, next step; everything else is in the item detail (Q4).
- The three marking buttons sit on every row (Q2). Marking moves the row to Done, with a short "Marked Booked — Undo" message (Q3).
- A result with missing information is a normal row, ranked like the others, with a "Missing information" flag and its own reason (Q5).
- The clinician filter narrows the same urgency-ranked list (scope document).
- The footer states the data is synthetic (constraint register C-P4).

**States**

| State | What the coordinator sees |
|-------|---------------------------|
| Empty (nothing loaded yet) | "No results loaded yet. Load a results file to build your worklist." and the [ Load results ] button |
| Empty (all items marked) | "Nothing open. Every item is marked." with a link to the Done tab |
| Loading | Placeholder rows in place of the list while the file is processed |
| Error | "The worklist could not be loaded. Try again." with a [ Try again ] button; no error codes |
| Partial | Filter matches nothing: "No open items for Dr. Patel." with [ Show all clinicians ]; very long patient or reason text wraps, never cut |

**Accessibility note:** h1 "Worklist"; regions header / main; keyboard entry point is the Open tab, then the clinician filter, then the first row.

## Screen 1b — Worklist, Done tab

```
+----------------------------------------------------------------------------------+
| [ Open (22) ]  [ Done (42) ]          Clinician: [ All clinicians      v ]       |
+---------------+--------------+------------------+----------------+---------------+
| Patient       | Test         | Marked           | When           |               |
+---------------+--------------+------------------+----------------+---------------+
| P-1042 R. Diaz| CT scan      | Booked           | Today 10:42    | [ Undo ]      |
| P-0219 J. Roy | Cholesterol  | No Action Needed | Today 09:15    | [ Undo ]      |
+---------------+--------------+------------------+----------------+---------------+
```

Undo puts the item back on the Open tab at its ranked position (Q3).

**Accessibility note:** same h1 and regions as the Open tab; keyboard entry point is the Done tab, then the first row's Undo.

## Screen 2 — Item detail

```
+----------------------------------------------------------------------------------+
| < Back to worklist                                                               |
| CT scan — P-1042 R. Diaz                                     Rank 1 of 23        |
+----------------------------------------------------------------------------------+
| Result          | 3.8   (lab range 0.5 – 2.0)          Abnormal                  |
| Lab             | Northside Lab                                                  |
| Clinician       | Dr. Patel                                                      |
| Ordered         | 2 Dec     Resulted 5 Dec     Reviewed —                         |
| Overdue         | 4 days (CT scan limit: 3 days + 1 buffer day)                  |
| Follow-up notes | "called pt, vm" (free text, not read as an outcome)            |
+----------------------------------------------------------------------------------+
| Why it's here   | Abnormal, 4 days overdue, 2 contacts with no reply             |
| Suggested step  | Ask clinician                                                  |
+----------------------------------------------------------------------------------+
| [No Action Needed]  [Booked]  [Contacted]          View patient ledger >         |
+----------------------------------------------------------------------------------+
```

The detail shows what the compact row leaves out (Q4). The values and rules here are placeholders; the real test types and limits are settled in Requirements Analysis.

**States:** error, "This item could not be loaded. Back to worklist."; partial, a missing field shows "Not recorded", never a blank.

**Accessibility note:** h1 test and patient; h2 per block; regions header / main; keyboard entry point is "Back to worklist".

## Screen 3 — Patient ledger

```
+----------------------------------------------------------------------------------+
| < Back                                                                           |
| Patient ledger — P-1042 R. Diaz                                                  |
+--------------+--------------+------------------+---------------------------------+
| Date         | Test         | Marked           | Note                            |
+--------------+--------------+------------------+---------------------------------+
| 11 Dec       | CT scan      | Contacted        | No reply                        |
| 9 Dec        | CT scan      | Contacted        | No reply                        |
| 2 Nov        | Blood count  | No Action Needed |                                 |
+--------------+--------------+------------------+---------------------------------+
```

The ledger lists every mark for one patient, newest first. Repeated unanswered contacts feed the ranking (scope document).

**States:** empty, "No marks yet for this patient."

**Accessibility note:** h1 "Patient ledger — [patient]"; regions header / main; keyboard entry point is "Back".

## Screen 4 — Load results

```
+----------------------------------------------------------------------------------+
| Load results                                                                     |
+----------------------------------------------------------------------------------+
| File:   [ Choose file... ]   results-week-49.csv                                 |
|                                                                                  |
| ( ) Add on top of existing results                                               |
| ( ) Clear existing — removes all results, marks and patient ledgers              |
|                                                                                  |
|                                         [ Cancel ]   [ Load ]                    |
+----------------------------------------------------------------------------------+
After loading:
+----------------------------------------------------------------------------------+
| Loaded 120 results. 23 open items. 4 rows have missing information               |
| (they are in your worklist, flagged).                       [ Go to worklist ]   |
+----------------------------------------------------------------------------------+
```

- Choosing "Clear existing" asks once more before it runs: "This removes all results, marks and patient ledgers. Continue?" because clearing wipes the ledger too (scope document).
- **Error:** the wrong file type or an unreadable file shows "This file could not be read. Use a CSV results file." and loads nothing.
- **Loading:** a progress indicator on the Load button.

**Accessibility note:** h1 "Load results"; regions header / main; keyboard entry point is "Choose file".

## Phone and Tablet

Laptop, tablet and phone are all designed from the start (Q6, Q9).

```
Phone (worklist)
+------------------------------+
| ResultLoop        [ Load ]   |
| [Open 23] [Done 41]          |
| Clinician: [ All        v ]  |
+------------------------------+
| 1  CT scan                   |
|    P-1042 R. Diaz            |
|    Abnormal, 4 days overdue  |
|    Next: Ask clinician       |
|  [No Action] [Booked] [Cont.]|
+------------------------------+
| 2  Retest: HbA1c             |
|    ...                       |
+------------------------------+
```

- Phone: each row becomes a stacked card, and the three buttons stay on the card.
- Tablet: same table as the laptop, with "Next step" folded under "Reason".

## Look

A plain, clean look with no brand guidelines (Q7). No accessibility level is required for this MVP (Q8). Two cheap choices are kept anyway: the rank number and the reason text carry urgency, not colour alone, and every button has a text label.

## Assumptions & Open Questions

- [assumption] Marking from a row takes one tap with no confirmation, and Undo covers mistakes. Only "Clear existing" asks for confirmation.
- [assumption] The "Synthetic data — not real patients" footer is on every screen.
