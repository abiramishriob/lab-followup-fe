# Scope Definition — Questions

These build on the approved intent statement, feasibility assessment and constraint register. Feasibility found the plan feasible only if the first version stays small, so these questions draw the in/out line.

## Q1. [Product owner] Is this the right must-have list for the two-week MVP?

Proposed must-haves, the smallest set that meets the brief's expected outcome and your notes:

1. Load a results file, and flag rows with missing information
2. Test-type rules for 8–10 test types: normal and abnormal values, usual result time plus one buffer day, priority weight
3. Open-item detection: abnormal or overdue results with no recorded follow-up
4. Priority ranking of open items by urgency
5. A one-line reason and a suggested next step for each item
6. Marking each item No Action Needed, Booked or Contacted
7. The synthetic data file, with the brief's known data issues and UAT cases
8. Deployment on AWS for the demo

A. Yes, these eight are the must-haves
B. Yes, plus the per-patient ledger (see Q2) as a must-have
C. Fewer: some of these should move to should-have (please say which)
X. Other (please specify)

[Answer]: A but we have to decide the 8-10 tests before hand and also how much time each test take and also optimal vs abnormal values for each test.

## Q2. [Product owner] How important is the per-patient ledger?

Your notes ask to keep a history for each patient of every marked item, which "will also help in prioritising". One brief UAT case is a patient contacted twice without response, which needs that history.

A. Must-have, and it feeds the ranking (for example repeated unanswered contacts push a patient up)
B. Must-have as a history the coordinator can look at, but it does not change the ranking
C. Should-have: build it only if time allows
X. Other (please specify)

[Answer]: A

## Q3. [Product owner] How should the coordinator see the worklist: by clinician or by urgency?

The brief leaves this for the team to decide. You said priority is by urgency.

A. One list ranked by urgency; filtering by ordering clinician is a should-have
B. One list ranked by urgency, plus filtering by clinician, both must-have
C. Urgency only; no clinician view in this version
X. Other (please specify)

[Answer]: B

## Q4. [Product owner] Do results and markings need to persist between loads?

This decides whether each new file adds to what is already there.

A. Yes: each loaded file adds to stored results, and markings and the ledger are kept between sessions
B. No: one file per session; markings last only for that session
C. Not yet defined
X. Other (please specify)

[Answer]: X - an option to clear the existing or add on top of these. 

## Q5. [Product owner] How will the demo show the success measures?

The targets are: 100% of planted missed follow-ups found, at least 80% coordinator agreement, and checking time from about 10 hours by hand to under 4 hours.

A. A demo script only: a timed walkthrough of a fixed results file, with the planted cases checked by hand
B. Simple counts inside the app (open items found, share followed up before overdue), plus the timed walkthrough
C. Not yet defined
X. Other (please specify)

[Answer]: It is more about the process than the outcome. What skills or tools we used etc matter more. To choose here - A

## Q6. [Delivery] In what order should the work be built?

A. Value first: get the ranked worklist on screen with sample data, then add marking, ledger and deployment
B. Risk first: set up AWS hosting and how the front end and back end talk to each other first, then build features
C. Dependency first: test-type rules and synthetic data first, then detection, ranking, the worklist screen, marking, deployment
X. Other (please specify)

[Answer]: A

## Q7. [Delivery] Are there deadlines before the final demo?

A. No: only the final demo at the end of the two weeks
B. Yes, a mid-point check (please say when and what must be ready)
C. Not yet defined
X. Other (please specify)

[Answer]: A

## Q8. [Product owner] When the coordinator loads a file, what does "clear" remove, and is the data kept after the app is closed?

Q4 says loading offers to clear what is there or add on top. Q2 makes the per-patient ledger a must-have that feeds the ranking, so it matters whether clearing also wipes that history.

A. Data is kept after the app is closed; "clear" wipes everything, including the ledger (a fresh start)
B. Data is kept after the app is closed; "clear" wipes results and markings, but the ledger stays
C. Data lasts only while the app is open; within that time, a load either clears or adds on top
X. Other (please specify)

[Answer]: A

## Consolidated Summary Confirmation

- Must-haves: load a results file and flag rows with missing information; test-type rules (8–10 types, normal and abnormal values, result time plus one buffer day, weight); open-item detection; priority ranking by urgency; a reason and next step per item; marking No Action Needed, Booked or Contacted; synthetic data with known issues and UAT cases; AWS deployment (Q1)
- The 8–10 test types, their result times and their normal/abnormal values are decided first, before building (Q1)
- The per-patient ledger is a must-have and feeds the ranking, for example repeated unanswered contacts push a patient up (Q2)
- One list ranked by urgency, plus filtering by ordering clinician, both must-have (Q3)
- Loading a file offers "clear existing" or "add on top"; data is kept after the app is closed; "clear" wipes everything, including the ledger (Q4, Q8)
- Success is shown by a demo script: a timed walkthrough of a fixed results file, with planted cases checked by hand; the course values the process, skills and tools more than the outcome numbers (Q5)
- Build order: value first, ranked worklist on screen with sample data, then marking, ledger and deployment (Q6)
- No deadlines before the final demo (Q7)

Does this all look correct before I generate the artifact?

- Looks correct
- Request changes

[Answer]: Looks correct
