# Units Generation — Questions

A **unit** is a chunk of the build that one or two people can finish, test and merge on its own. This stage splits the 23 stories into units and records which unit needs which. It does not choose the build order; Delivery Planning does that next.

Domain Design was skipped at your request, so the units are drawn straight from the requirements, stories and mockups.

## Q1. How should the work be cut into units?

A. **Vertical slices:** each unit delivers one capability end to end, front end and back end together (for example "Marking and ledger" includes the buttons, the API and the storage). Units match the story epics
B. **By repository:** front-end units and back-end units are separate, joined by the API contract
X. Other (please specify)

[Answer]: B

## Q2. How big should units be?

A. **About 7 units**, each 2–4 stories (proposal below)
B. **Coarser, about 4 units** (one per main epic: setup + skeleton, load, worklist, marking + ledger + demo)
C. **Finer, one unit per feature** (15 units)
X. Other (please specify)

Proposal for A:

| Unit | Stories | Kind |
|------|---------|------|
| U1 Walking skeleton (both repo scaffolds, CI, API contract, load a small file → see open items) | US1.1–US1.4, US2.1 | service |
| U2 Results import (clear/add on top, duplicates, summary, refusals, missing information) | US2.2–US2.4 | service |
| U3 Worklist rules (bands, open items, overdue clocks, score, reason and next step) | US3.1–US3.4 | library |
| U4 Worklist screens (Open/Done tabs, Item detail, clinician filter, phone/tablet/laptop, synthetic notice) | US3.5, US3.6, US6.2 | ui |
| U5 Marking and ledger (four marks, Done, Undo, ledger, ledger in ranking) | US4.1–US4.3, US5.1, US5.2 | service |
| U6 Demo data and acceptance (synthetic file and key, 7 UAT tests, demo script) | US6.1, US6.4, US6.5 | packaging |
| U7 AWS deployment (demo environment, smoke check, rollback) | US6.3 | packaging |

[Answer]: A - Current splitup works

## Q3. May units with no dependency between them be built at the same time?

A. Yes: after the walking skeleton, units that don't need each other can be built in parallel by different pod members
B. No: one unit at a time, in a strict order
X. Other (please specify)

[Answer]: A

## Q4. How is the product deployed?

A. Two deployables: the React front end (static files) and the FastAPI back end (one service with its storage). Units add to these two; none is deployed on its own
B. Each unit deployed separately
X. Other (please specify)

[Answer]: A

---

## F1 (from Q1 and Q2). By repository, but with the proposed split?

Q1 says front-end and back-end units are separate (B), and Q2 says the proposed 7-unit split works. The proposed units are vertical, though: U2 and U5, for example, each need back-end and front-end work. Both can hold if each capability is split by repository:

| Unit | Repo | Stories |
|------|------|---------|
| U1 Walking skeleton | both (the one cross-repo unit, by nature) | US1.1–US1.4, US2.1 |
| U2 Import service | back end | US2.2–US2.4 (API, rules, storage) |
| U3 Worklist rules | back end | US3.1–US3.4 (bands, overdue, score, reason, step) |
| U4 Marking and ledger service | back end | US4.1–US4.3, US5.1, US5.2 (API, storage) |
| U5 Load screen | front end | US2.2–US2.4 (form, dialog, summary, refusals) |
| U6 Worklist and detail screens | front end | US3.1–US3.6, US6.2 |
| U7 Marking, Done and ledger screens | front end | US4.1–US4.3, US5.1, US5.2 |
| U8 Demo data and acceptance | both (test data, UAT tests, demo script) | US6.1, US6.4, US6.5 |
| U9 AWS deployment | both (pipelines) | US6.3 |

A. Use this by-repository split (9 units; each front-end unit depends on its back-end unit through the API contract)
B. Keep the original 7 vertical units after all (Q1 changes to A)
X. Other (please specify)

[Answer]: A — the team plan is one person on the whole front end, and the back end done by one person or shared between two (answered in chat)

---

## Consolidated Summary Confirmation

What I will write the units from:

1. **Units are split by repository**, matching the team plan: one person builds the whole front end; the back end is built by one person or shared between two.
2. **9 units:**
   - U1 Walking skeleton (both repos: scaffolds, CI, API contract, load a small file → see open items) — service
   - U2 Import service (back end) — service
   - U3 Worklist rules (back end: bands, overdue, score, reason, step) — library
   - U4 Marking and ledger service (back end) — service
   - U5 Load screen (front end) — ui
   - U6 Worklist and detail screens (front end) — ui
   - U7 Marking, Done and ledger screens (front end) — ui
   - U8 Demo data and acceptance (both repos: synthetic file, 7 UAT tests, demo script) — packaging
   - U9 AWS deployment (both repos: pipelines, smoke check, rollback) — packaging
3. **Front-end units depend on their back-end units through the API contract;** everything depends on U1.
4. **Units with no dependency between them may be built at the same time** after U1, so the front-end person and the back-end person(s) work in parallel.
5. **Two deployables:** the React front end (static files) and the FastAPI back end (one service with its storage). No unit is deployed on its own.

Does this all look correct before I generate the artifact?

[Answer]: Looks correct
