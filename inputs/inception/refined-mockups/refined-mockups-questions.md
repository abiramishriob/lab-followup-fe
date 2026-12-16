# Refined Mockups — Questions

The rough wireframes (four screens plus a Done tab) are approved. These questions turn them into screens the pod can build, now that the requirements and stories are settled. Two questions (Q7, Q8) close open findings from the stories review, because the screens must show one definite next step and rank.

## Q1. Which component library should the front end use?

A. Plain React with a small set of our own components and CSS modules; no library (lightest, full control, more to build)
B. MUI (Material UI): ready-made tables, tabs, buttons, dialogs and snackbars, with responsive layout built in
C. Tailwind CSS with headless components (shadcn/ui style): plain look, more assembly
X. Other (please specify)

[Answer]: B

## Q2. How does the coordinator see an item's full detail?

A. Tapping a row opens the Item detail as its own screen (as in the wireframes), with Back to the worklist
B. Tapping a row expands it in place, showing the detail and "Why this rank" under the row; the list stays visible
X. Other (please specify)

[Answer]: A

## Q3. Where do the four marks sit now that "No response" is added?

A. All four buttons on every row (laptop and tablet in one line; on phone a 2×2 grid on each card)
B. The three closing marks on every row; "No response" only in the Item detail, next to the patient's ledger
X. Other (please specify)

[Answer]: A

## Q4. Which details show on the worklist row itself?

The requirements list band, value, lab, lab range, clinician and days overdue for each open item.

A. Two lines per row: line 1 rank, patient, test, reason, next step; line 2 (smaller) value and unit, band, lab and lab range, clinician, days overdue
B. Compact one-line rows as in the wireframes; everything else in the detail
X. Other (please specify)

[Answer]: A

## Q5. How is the band shown?

A. A text label (Normal / Borderline / Abnormal) with a matching colour; the text alone is enough to read it
B. Text only, no colour
X. Other (please specify)
 
[Answer]: A

## Q6. How far should accessibility go?

You set no accessibility requirement. The wireframes kept two cheap habits (urgency not shown by colour alone, every button has a text label).

A. Keep a short "basics" list: text labels, keyboard use of every control, visible focus, status never by colour alone, readable contrast. No formal WCAG audit
B. Nothing beyond what the component library gives by default
C. Aim for WCAG 2.1 AA and check it
X. Other (please specify)

[Answer]: B

## Q7. Which next step wins when several apply? (stories review R-02, R-03)

An item can meet several conditions at once, for example abnormal and reviewed with no action, or overdue and the patient not answering. The screen shows one next step. Proposed order, first match wins:

1. Missing information → "Check with lab"
2. Patient has unanswered calls → "Call patient again"
3. Result overdue (not back) → "Rebook test"
4. Reviewed by clinician, no action → "Inform patient of the clinician's review"
5. Abnormal, retest ordered → "Call patient to rebook"
6. Abnormal or borderline → "Ask clinician"
7. Normal → "Mark No Action Needed"

The reason line still lists every condition that applies.

A. Use this order
B. Use it with changes (please say which)
X. Other (please specify)

[Answer]: A

## Q8. Do unanswered calls lift a patient's normal results? (stories review R-04)

A. No: the +2 per unanswered call applies only to that patient's borderline, abnormal, overdue or missing-information items; normal items stay at 0, at the bottom
B. Yes: every open item for the patient gets +2, so a normal item can rise above 0
X. Other (please specify)

[Answer]: A

---

## Consolidated Summary Confirmation

What I will design from:

1. **MUI (Material UI)** for tables, tabs, buttons, dialogs and the Undo message; its default look kept plain.
2. **Item detail is its own screen**, opened by tapping a row, with Back to the worklist; "Why this rank" is shown there.
3. **All four marks on every row** (No Action Needed, Booked, Contacted, No response): one line on laptop and tablet, a 2×2 grid on each phone card.
4. **Two-line rows:** line 1 rank, patient, test, reason, next step; line 2 (smaller) value and unit, band, lab and lab range, clinician, days overdue.
5. **Band shown as a text label with a matching colour**; the text alone is enough to read it.
6. **Accessibility:** nothing beyond what MUI gives by default; no extra checks or audit.
7. **One next step per item, first match wins:** Missing information → Check with lab; unanswered calls → Call patient again; result overdue → Rebook test; reviewed, no action → Inform patient of the clinician's review; abnormal with retest → Call patient to rebook; abnormal or borderline → Ask clinician; normal → Mark No Action Needed. The reason line lists every condition that applies.
8. **Unanswered calls do not lift normal items:** the +2 per call applies only to the patient's borderline, abnormal, overdue or missing-information items; normal items stay at 0.

Does this all look correct before I generate the artifact?

[Answer]: Looks correct
