# Rough Mockups — Questions

These build on the approved intent statement, scope document and intent backlog: one user (the care coordinator), an urgency-ranked worklist with a clinician filter, marking, a per-patient ledger, and loading a file with "clear existing" or "add on top".

## Q1. [Product owner] Which screens does the coordinator need?

Proposed core set:
- Worklist (home): ranked open items, a filter by clinician, a "Load results" button
- Item detail: the result, its range, the reason, the suggested next step, and the marking buttons
- Patient ledger: the history of one patient's marked items
- Load results: pick a file, choose "clear existing" or "add on top", see which rows have missing information

A. Those four screens
B. Those four, plus a read-only page listing the test-type rules (values, result times, weights)
C. Those four, plus a page where the coordinator can edit the test-type rules
X. Other (please specify)

[Answer]: A

## Q2. [Product owner] Where does the coordinator mark an item No Action Needed, Booked or Contacted?

A. Right on each worklist row (fastest for a long list)
B. Only in the item detail, after reading the reason (fewer accidental marks)
C. Both
X. Other (please specify)

[Answer]: A

## Q3. [Product owner] What happens to an item once it is marked?

A. It leaves the worklist and moves to a "Done" list, where the mark can be undone
B. It leaves the worklist and is visible only in the patient's ledger
C. It stays in the worklist, greyed out, until the next load
X. Other (please specify)

[Answer]: A

## Q4. [Product owner] What should each worklist row show at a glance?

A. Full: rank, patient, test type, value against its range, lab, ordering clinician, days since result or days overdue, reason, next step
B. Compact: rank, patient, test type, reason, next step; the rest in the item detail
X. Other (please specify)

[Answer]: B

## Q5. [Product owner] Where do results with missing information appear?

The brief says a result with missing information must be flagged, never assumed handled.

A. In the worklist like any other item, with a visible "Missing information" flag and its own reason
B. In a separate "Needs checking" section at the top of the worklist
C. Only in the summary after loading a file
X. Other (please specify)

[Answer]: A

## Q6. [Product owner] Which devices must it work on?

A. Laptop or desktop browser only
B. Laptop/desktop and tablet
C. Laptop/desktop, tablet and phone
X. Other (please specify)

[Answer]: C

## Q7. [Product owner] Are there brand guidelines or a look to follow?

A. None: a plain, clean look
B. Use the assignment brief's colours (deep teal and coral)
C. Not yet defined
X. Other (please specify)

[Answer]: A

## Q8. [Product owner] What accessibility level should it meet?

A. WCAG 2.1 AA as a baseline: full keyboard use, readable contrast, urgency never shown by colour alone
B. No specific requirement for this MVP
C. Not yet defined
X. Other (please specify)

[Answer]: B

## Q9. [Product owner] Is phone support a must-have, given the plan has no slack?

Q6 says laptop, tablet and phone. The approved scope has every item as a must-have inside two weeks, with no slack. A phone layout means the worklist rows, with marking buttons on each row (Q2), must fold into stacked cards on a small screen, and the layout must be checked on three screen sizes.

A. Must-have: design for all three sizes from the start
B. Must-have for laptop and tablet; phone is a nice-to-have, added to the cut list
X. Other (please specify)

[Answer]: A

## Consolidated Summary Confirmation

- Four screens: Worklist (home), Item detail, Patient ledger, Load results (Q1)
- Marking No Action Needed, Booked or Contacted is done right on each worklist row (Q2)
- A marked item leaves the worklist and moves to a "Done" list, where the mark can be undone (Q3)
- Compact rows: rank, patient, test type, reason, next step; everything else in the item detail (Q4)
- Results with missing information sit in the worklist like any other item, with a visible "Missing information" flag and their own reason (Q5)
- Laptop/desktop, tablet and phone, all three designed from the start (Q6, Q9)
- A plain, clean look; no brand guidelines (Q7)
- No specific accessibility requirement for this MVP (Q8)

Does this all look correct before I generate the artifact?

- Looks correct
- Request changes

[Answer]: Looks correct
