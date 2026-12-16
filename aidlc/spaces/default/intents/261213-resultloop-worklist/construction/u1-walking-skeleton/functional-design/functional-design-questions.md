# Functional Design Questions — U1 Walking skeleton (`u1-walking-skeleton`)

Inputs: `inception/units-generation/unit-of-work.md` (unit-of-work), `inception/units-generation/unit-of-work-story-map.md` (unit-of-work-story-map), `inception/user-stories/stories.md` (stories US1.1–US1.4, US2.1), `inception/requirements-analysis/requirements.md` (requirements).

The walking skeleton is the thin first slice: upload a small CSV in the React app, the FastAPI back end stores it, and a bare worklist page lists the results that are abnormal by the catalogue. Most rules are already settled for the later units (U2 import, U3 rules, U4 marking). These questions cover only what the skeleton itself has to decide, because the later units will build on whatever shape it sets.

Write your choice after each `[Answer]:` tag (a letter, or your own words for X).

## Q1. [Back-end and front-end developers] Field names in the API

The requirements left this open for a later stage (Open Questions: "JSON field casing in the API"), and Contract Design was skipped, so the skeleton sets it for every endpoint that follows. FastAPI and the CSV use snake_case (`patient_id`, `date_resulted`); TypeScript usually uses camelCase (`patientId`).

A. snake_case in the API, and the front end uses the same names as they arrive (`patient_id` in TypeScript too)
B. camelCase in the API: the back end converts its snake_case names on the way out and on the way in (`patientId` everywhere outside Python)
C. snake_case in the API, and the front end converts to camelCase in one place when it reads a response
X. Other (please specify)

[Answer]: A

## Q2. [Back-end and front-end developers] Endpoints declared now but built later

The skeleton declares the whole first contract (load, worklist, mark, undo, ledger, clear) so both sides can build to it (US1.4), but only load and worklist actually work in this unit. What should the not-yet-built endpoints do until their unit (U2, U4) builds them?

A. Exist with their final request and response shapes and answer "501 Not Implemented", so the contract document is complete and calling them fails clearly
B. Be written into the contract document only, with no working route behind them yet
C. Leave them out entirely; each later unit adds its own endpoints to the contract when it is built
X. Other (please specify)

[Answer]: A

## Q3. [Product owner] Loading a second file in the skeleton

Clear existing / Add on top and duplicate matching are built in U2 (FR2.2, FR2.3). Until then, what does the skeleton do when a file is loaded while results are already stored?

A. Replace: the new file's results take the place of everything stored (no confirmation dialog yet)
B. Add: keep what is stored and add the new rows, with no duplicate matching yet
C. Add with the duplicate rule already in place (same patient ID, test type, date ordered and lab updates the stored result), so U2 only adds the choice and the dialog
X. Other (please specify)

[Answer]: A

## Q4. [Product owner] Which results the skeleton lists

The unit says "minimal catalogue banding only, enough to tell abnormal from not", and the skeleton's check (AC2.1.1) is that 2 abnormal results out of 5 are listed. The full open-item rules (borderline, overdue, normal at the bottom, missing information) belong to U3.

A. Only results that are Abnormal by the catalogue (FR1); everything else is stored but not listed yet
B. Abnormal and Borderline results (the first open-item rule, FR5.1), using the full band table for all 10 test types
C. Every stored result, with its band shown, so nothing is hidden until U3 decides what is open
X. Other (please specify)

[Answer]: A

## Q5. [Product owner] Rows the skeleton cannot read

Full refusals, rejected-row reporting and missing-information flags come in U2 (FR2.4–FR2.7, FR4). The skeleton still meets imperfect rows: no patient ID, a test type outside the catalogue, a value that is not a number. What should it do with them?

A. Store every row that has a patient ID, never list a row it cannot band, and report back how many rows were read and how many were skipped (no patient ID)
B. Refuse the whole file if any row cannot be read
C. Store only rows it can fully band; silently drop the rest
X. Other (please specify)

[Answer]: A

## Q6. [Front-end developer] Order of the bare list

There is no priority score until U3 (FR8). How should the skeleton's worklist be ordered so that the list is stable (NFR10) and the end-to-end check can rely on it?

A. Older result date first, then patient ID (the same tie-break the final ranking uses, FR8.2)
B. The order the rows appeared in the file
C. Patient ID, then test type
X. Other (please specify)

[Answer]: A

## Q7. [Front-end developer] Where the upload control and the list live

The final app has a Load screen (S4) and a Worklist screen (S1) on separate routes, built in U5 and U6. The skeleton builds the app shell and routing (header, footer "Synthetic data — not real patients").

A. Two routes from the start, matching the final screens: a bare Load page and a bare Worklist page, with a link between them; after a successful load the app goes to the Worklist
B. One page with the upload control above the list; U5 and U6 split it later
X. Other (please specify)

[Answer]: A

## Consolidated Summary Confirmation

- API fields are snake_case, and the front end uses the same names (`patient_id` in TypeScript too).
- Mark, undo, ledger and clear are declared now with their final shapes and answer "501 Not Implemented" until U2/U4 build them.
- Loading a second file replaces everything stored (no dialog yet; Clear existing / Add on top come in U2).
- The worklist lists only results that are Abnormal by the catalogue; everything else is stored but not listed.
- Every row with a patient ID is stored; a row the skeleton cannot band is never listed; the load reports rows read and rows skipped (no patient ID).
- The list is ordered by older result date first, then patient ID.
- Two routes from the start: a bare Load page and a bare Worklist page, linked; a successful load goes to the Worklist.

Does this all look correct before I generate the artifact?

- Looks correct
- Request changes

[Answer]: Looks correct
