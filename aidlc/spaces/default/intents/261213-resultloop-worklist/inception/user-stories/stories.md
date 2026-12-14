# User Stories — ResultLoop MVP

Inputs: `inception/requirements-analysis/requirements.md` (requirements), `inception/practices-discovery/team-practices.md` (team-practices), `personas.md`, and the answers in `user-stories-questions.md` (Q1–Q7, confirmed 2026-12-14).

All stories are **Must Have** (Q3). Three are marked **first to cut**, in cut order: US3.5 (clinician filter), US5.2 (ledger in ranking), US6.3 (AWS). Cutting any needs the person's sign-off.

Decisions made in this stage that refine the requirements (origin in brackets):
- Once a patient has at least one unanswered call, the step on every open item for that patient is "Call patient again", whatever the band. Refines FR9. [Q4]
- The first overdue day counts as 1. Refines FR6.2. [Q5]
- Contact attempts from the file are replaced, not added, when the same result is loaded again. Refines FR13.2 and FR2.3. [Q6]
- Accepted scan values: mammogram `1`–`5`, `Category n`, `BI-RADS n`; CT `No finding`, `Indeterminate`, `Suspicious` (any capitals). Anything else, or a value whose unit is not the catalogue unit, is "Missing information: value". Refines FR1 and FR4.1. [Q7]

## Epics, features and stories

The person asked for a feature level between epics and stories (2026-12-14, after approval). Story IDs are unchanged; each feature groups stories that deliver one capability.

| Epic | Feature | Stories |
|------|---------|---------|
| E1 Setup | F1.1 Repositories and tooling | US1.1, US1.2 |
| | F1.2 Quality gates in CI | US1.3 |
| | F1.3 Shared API contract | US1.4 |
| E2 Load results | F2.1 File import (clear or add on top) | US2.1, US2.2 |
| | F2.2 Import feedback and validation | US2.3, US2.4 |
| E3 See the worklist | F3.1 Result assessment (bands, open items, overdue) | US3.1, US3.2 |
| | F3.2 Prioritisation and guidance (score, reason, step) | US3.3, US3.4 |
| | F3.3 Worklist views (clinician filter, devices) | US3.5, US3.6 |
| E4 Mark and undo | F4.1 Recording outcomes | US4.1, US4.2 |
| | F4.2 Review and correction (Done tab, Undo) | US4.3 |
| E5 Patient ledger | F5.1 Patient history | US5.1 |
| | F5.2 Hard-to-reach patients rank higher | US5.2 |
| E6 Demo readiness | F6.1 Safe demo data | US6.1, US6.2 |
| | F6.2 Deployment | US6.3 |
| | F6.3 Demo and acceptance | US6.4, US6.5 |

## Front end and back end

The front end (React, repo `lab-followup-fe`) and the back end (FastAPI, its own repo) are separate (team-practices). Stories are written from the coordinator's side, so most need work in both repos. Each story below has a **Builds in** line saying what each side builds; the units are defined in `inception/units-generation/unit-of-work.md`. Added at the person's request, 2026-12-14.

| Story | Back end (FastAPI repo) | Front end (`lab-followup-fe`) |
|-------|-------------------------|-------------------------------|
| US1.1 | — | U1: repo scaffold and tooling |
| US1.2 | U1: repo scaffold, health endpoint, logging | — |
| US1.3 | U1: CI and coverage gate | U1: CI and coverage gate |
| US1.4 | U1: OpenAPI document (owned jointly) | U1: reviews and approves contract changes |
| US2.1 | U1: minimal load, storage, worklist endpoint | U1: minimal upload control and list page |
| US2.2 | U2: clear / add on top, duplicates, reload rules | U5: load options and Clear dialog |
| US2.3 | U2: checks, limits, summary counts | U5: summary panel and refusal messages |
| US2.4 | U2: value parsing and missing-information flags | U6: missing-information reason on rows |
| US3.1 | U3: catalogue and bands | U6: band chip and lab range |
| US3.2 | U3: open-item rules and overdue clocks | U6: Open tab and its states |
| US3.3 | U3: score, parts and ordering | U6: ranked list and "Why this rank" |
| US3.4 | U3: reason and next-step rules | U6: reason and next step on rows and detail |
| US3.5 | U3: clinician filter on the worklist query | U6: clinician select and empty states |
| US3.6 | — | U5, U6, U7: phone, tablet and laptop layouts |
| US4.1 | U4: mark endpoint, double-submit guard | U7: mark buttons, Undo snackbar, "Not saved" |
| US4.2 | U4: No response, +2 to the score | U7: No response button and re-ranking |
| US4.3 | U4: Done list and undo | U7: Done tab and Undo |
| US5.1 | U4: ledger endpoint | U7: ledger screen |
| US5.2 | U4: file attempts into the ledger, feed to the score | U7: ledger header and source column |
| US6.1 | U8: data generator and planted-row key | — (uses the file) |
| US6.2 | — | U6 (shell from U1): synthetic-data footer |
| US6.3 | U9: deploy workflow, smoke check, rollback | U9: deploy workflow, smoke check, rollback |
| US6.4 | U8: demo script (both developers and the SO/BA) | U8: demo script |
| US6.5 | U8: back-end UAT checks | U8: Playwright UAT tests |

Front-end only: US1.1, US3.6, US6.2. Back-end only: US1.2, US6.1. Everything else needs both.

## Epic 1 — Setup

### US1.1 — Front-end repo scaffold
**Builds in:** Front end only (U1).

As a pod developer, I want the `lab-followup-fe` repo set up with React, TypeScript, Prettier, ESLint, Vitest, React Testing Library and Playwright, so that I can build and test the front end from day one.
- Priority: Must Have · Depends on: none · Traces: NFR7, team-practices
- **AC1.1.1** Given a clean checkout, when I run the documented install and start commands, then the app starts locally and shows a page.
- **AC1.1.2** Given the repo, when I run the documented lint, format check, type check and test commands, then each runs and passes on the starter code.
- **AC1.1.3** Given the repo, when I search it, then it contains no credentials or keys; the back-end URL comes from an environment variable.

### US1.2 — Back-end repo scaffold
**Builds in:** Back end only (U1).

As a pod developer, I want a separate FastAPI repo set up with Ruff, pytest and pytest-cov, a health endpoint and request logging, so that I can build and test the back end from day one.
- Priority: Must Have · Depends on: none · Traces: NFR6, NFR9, team-practices
- **AC1.2.1** Given a clean checkout, when I run the documented start command, then `GET /health` returns 200.
- **AC1.2.2** Given any request, when it completes, then the log has its path, status and duration, and no patient names.
- **AC1.2.3** Given the repo, when I run Ruff and pytest, then both pass on the starter code; there are no credentials in the repo.

### US1.3 — CI checks on every pull request
**Builds in:** Both — the same checks in each repo (U1).

As a pod developer, I want CI in both repos to run lint, type check, tests and an 80% line-coverage check on every pull request, so that `main` stays demoable.
- Priority: Must Have · Depends on: US1.1, US1.2 · Traces: NFR7
- **AC1.3.1** Given a pull request with a lint or type error, when CI runs, then the run is red and the merge is blocked.
- **AC1.3.2** Given a pull request that drops line coverage below 80% in that repo, when CI runs, then the run is red and the merge is blocked.
- **AC1.3.3** Given a pull request with all checks green and one approval, when it is squash-merged, then `main` has one new commit.

### US1.4 — Shared API contract
**Builds in:** Back end holds the OpenAPI document; front end reviews and approves changes (U1).

As a pod developer, I want the FastAPI-generated OpenAPI document to describe the load, worklist, mark, undo, ledger and clear endpoints before the features are built, so that the front end and back end build to the same agreement.
- Priority: Must Have · Depends on: US1.2 · Traces: FR2, FR10, FR11, FR12, FR13, team-practices
- **AC1.4.1** Given the back end running, when I open its OpenAPI document, then every endpoint above is listed with its request and response fields.
- **AC1.4.2** Given a change to the contract, when it is proposed in a pull request, then it carries approval from both a front-end and a back-end developer.

## Epic 2 — Load results

### US2.1 — Walking skeleton: load a file and see open items
**Builds in:** Back end — minimal load, storage, worklist endpoint · Front end — minimal upload control and list page (U1).

As a care coordinator, I want to load a small results file and see its open items listed, so that the whole path from file to worklist works end to end before the details go in.
- Priority: Must Have · Depends on: US1.1, US1.2, US1.4 · Traces: FR2.1, FR5.1, FR10.1, FR14.1, team-practices (walking skeleton)
- **AC2.1.1** Given a 5-row synthetic CSV with 2 abnormal results, when I load it, then the back end stores it and the Open tab lists those 2 results with patient ID, test type and value.
- **AC2.1.2** Given the file has been loaded, when I close the browser and open the app again, then the same items are listed.
- **AC2.1.3** Given both apps running locally, when the single end-to-end verification command runs, then it loads the file and finds the 2 items on the page.

### US2.2 — Clear existing or add on top
**Builds in:** Back end U2 — clear / add on top, duplicates, reload rules · Front end U5 — load options and Clear dialog.

As a care coordinator, I want to choose whether a new file replaces everything or adds to what is stored, so that I can start fresh or bring in the latest results without losing my marks.
- Priority: Must Have · Depends on: US2.1 · Traces: FR2.2, FR2.3, FR13.2, FR14.1, FR14.2, NFR3
- **AC2.2.1** Given stored results, marks and ledgers, when I choose Clear existing, then I am asked "This removes all results, marks and patient ledgers. Continue?"; on Continue everything is removed before the file loads; on Cancel nothing changes.
- **AC2.2.2** Given a stored result marked Booked, when I add on top a file with a row with the same patient ID, test type, date ordered and lab, then the result's fields are updated, it stays marked Booked, and it is counted once as "updated".
- **AC2.2.3** Given a result whose row carries 2 contact attempts with outcome "no response", when I add the same file on top again, then the patient's ledger still holds 2 file attempts for that result, not 4, and any No response marks I made in the app are still there. [Q6]
- **AC2.2.4** Given a load fails part-way, when I look at the worklist, then nothing from that file is stored and I see "The file could not be loaded. Nothing was changed."

### US2.3 — Load summary and refused files
**Builds in:** Back end U2 — checks, limits, summary counts · Front end U5 — summary panel and refusal messages.

As a care coordinator, I want a summary after each load and a clear message when a file can't be used, so that I know what came in and what didn't.
- Priority: Must Have · Depends on: US2.1 · Traces: FR2.4, FR2.5, FR2.6, FR2.7, FR2.8, FR2.9, NFR2, NFR6
- **AC2.3.1** Given a file of 10 rows where 1 has no patient ID and 2 miss a value, when I load it, then the summary reads rows read 10, added 9, updated 0, rejected 1 (with its row number and "No patient ID"), flagged 2.
- **AC2.3.2** Given an empty file, a file without the header row, or a file that is not CSV, when I load it, then it is refused with a message naming the problem and stored data is unchanged.
- **AC2.3.3** Given a file over 5 MB or over 5,000 rows, when I load it, then it is refused with "Files are limited to 5 MB and 5,000 rows" and stored data is unchanged; the back end refuses it even if the front-end check is bypassed.
- **AC2.3.4** Given a note containing a comma, quotes and a line break in a quoted field, when the file loads, then the note is shown exactly as written, as plain text.
- **AC2.3.5** Given the 300-row synthetic file on the demo environment, when I load it, then the ranked worklist shows within 3 seconds.

### US2.4 — Missing information flagged
**Builds in:** Back end U2 — value parsing and missing-information flags · Front end U6 — the reason shown on rows.

As a care coordinator, I want rows with missing or unreadable information flagged with what is missing, so that I never assume an incomplete result was handled.
- Priority: Must Have · Depends on: US2.1 · Traces: FR1.3, FR4.1, FR4.2, FR4.3, FR5.4
- **AC2.4.1** Given a resulted row with no value, when it loads, then it is open with the reason "Missing information: value" and the step "Check with lab".
- **AC2.4.2** Given a row with test type "Vitamin D" (not in the catalogue), when it loads, then it is open with "Missing information: Unknown test type" and has no band.
- **AC2.4.3** Given a mammogram value of `BI-RADS 4`, `Category 4` or `4`, when it loads, then it is Abnormal; given `BI-RADS 7` or `maybe`, then it is "Missing information: value". [Q7]
- **AC2.4.4** Given a CT value of `suspicious` in lower case, when it loads, then it is Abnormal; given `unclear`, then it is "Missing information: value". [Q7]
- **AC2.4.5** Given a glucose row with unit `mmol/L` (catalogue unit mg/dL), when it loads, then it is "Missing information: value" and has no band. [Q7]
- **AC2.4.6** Given a date ordered after today or not a real date, when it loads, then it is "Missing information: date_ordered".

## Epic 3 — See the worklist

### US3.1 — Band from our catalogue
**Builds in:** Back end U3 — catalogue and bands · Front end U6 — band chip and lab range.

As a care coordinator, I want every result banded Normal, Borderline or Abnormal by our own catalogue, with the lab's printed range shown alongside, so that results from different labs are judged the same way.
- Priority: Must Have · Depends on: US2.1 · Traces: FR1, FR1.1, FR1.2, FR3, FR3.1, FR3.2, FR3.3, NFR5
- **AC3.1.1** Given haemoglobin 10.0, 9.9 and 12.0, when they load, then they are Borderline, Abnormal and Normal.
- **AC3.1.2** Given creatinine 0.5 (between listed bands), when it loads, then it is Borderline.
- **AC3.1.3** Given glucose 110 from Lab A printing "70–110" and from Lab B printing "70–99", when they load, then both are Borderline and each item shows its own "Lab range: …". (UAT-6)

### US3.2 — Find the open items
**Builds in:** Back end U3 — open-item rules and overdue clocks · Front end U6 — Open tab and its states.

As a care coordinator, I want the app to decide which results still need me, including overdue ones, so that nothing that needs a follow-up is missed.
- Priority: Must Have · Depends on: US3.1 · Traces: FR5, FR5.1, FR5.2, FR5.3, FR5.5, FR6, FR6.1, FR6.2, FR7, FR7.1, FR7.2, FR7.3
- **AC3.2.1** Given an abnormal result with no mark, when I open the worklist, then it is on the Open tab. (UAT-2)
- **AC3.2.2** Given a 3-day CT ordered 4 days ago with no result, when I open the worklist, then it is open with "Result overdue by 1 day"; given it was ordered 3 days ago, then it is not listed. [Q5] (UAT-4)
- **AC3.2.3** Given a borderline result dated 2 days ago for a 1-day test with no mark, when I open the worklist, then it is "follow-up overdue" by 1 day.
- **AC3.2.4** Given an abnormal result with a date reviewed and no follow-up action or note, when I open the worklist, then it is open with "Reviewed by clinician, no action recorded" and the step "Inform patient of the clinician's review". (UAT-5)
- **AC3.2.5** Given an abnormal result whose file note says "called patient", when I open the worklist, then it is still open and its reason adds "Follow-up note needs checking".
- **AC3.2.6** Given a normal, complete result, when I open the worklist, then it is open at the bottom with "Normal result" and the step "Mark No Action Needed". (UAT-1)

### US3.3 — Ranked by priority, with the reason for the rank
**Builds in:** Back end U3 — score, parts and ordering · Front end U6 — ranked list and "Why this rank".

As a care coordinator, I want the open items ranked by the agreed score and to see why each one sits where it does, so that I chase the most urgent first and trust the order.
- Priority: Must Have · Depends on: US3.2 · Traces: FR8, FR8.1, FR8.2, FR8.3, FR10.1, NFR10, NFR2
- **AC3.3.1** Given an abnormal potassium (weight 5) with no other factors, when it is scored, then its score is 14 (10 + 4) and "Why this rank" shows both parts.
- **AC3.3.2** Given a normal complete potassium result, when it is scored, then its score is 0 and it sits below every borderline, abnormal or overdue item.
- **AC3.3.3** Given an abnormal result overdue by 10 days, when it is scored, then days add 7, not 10.
- **AC3.3.4** Given two items with equal scores, when listed, then the older result date comes first, then the lower patient ID; loading the same data twice gives the same order.
- **AC3.3.5** Given a borderline glucose 110 and an abnormal glucose 130 for otherwise equal patients, when listed, then the abnormal one is higher. (UAT-3)

### US3.4 — One-line reason and suggested step
**Builds in:** Back end U3 — reason and next-step rules · Front end U6 — shown on rows and detail.

As a care coordinator, I want each open item to show one plain reason and one suggested step from the agreed list, so that I know what to do without reading the whole record.
- Priority: Must Have · Depends on: US3.2 · Traces: FR9, NFR5
- **AC3.4.1** Given each condition in the FR9 table, when an item meets only that condition, then it shows exactly that reason and step.
- **AC3.4.2** Given an abnormal result for a patient with 1 unanswered call, when listed, then the step is "Call patient again" and the reason includes "Patient not reached 1 time". [Q4]
- **AC3.4.3** Given an abnormal result with a retest ordered, when listed, then the reason is "Abnormal result, retest ordered" and the step "Call patient to rebook".
- **AC3.4.4** Given any item, when shown, then no wording outside the FR9 list appears in its reason or step.

### US3.5 — Filter by clinician (first to cut, 1st)
**Builds in:** Back end U3 — clinician filter on the worklist query · Front end U6 — clinician select and empty states.

As a care coordinator, I want to filter the worklist to one ordering clinician, so that I can go through one clinician's results with them.
- Priority: Must Have — first to cut (1st) · Depends on: US3.3 · Traces: FR10.2, FR10.3
- **AC3.5.1** Given items from 4 clinicians, when I choose Dr B, then only Dr B's items show, in the same ranked order.
- **AC3.5.2** Given Dr B has no open items, when I choose Dr B, then I see "No open items for Dr B."
- **AC3.5.3** Given nothing loaded yet, when I open the worklist, then I see "No results loaded yet." with a link to Load.

### US3.6 — Works on phone, tablet and laptop
**Builds in:** Front end only (U5, U6, U7 layouts).

As a care coordinator, I want every screen to work on my phone, tablet and laptop, so that I can work through the list wherever I am.
- Priority: Must Have · Depends on: US3.3 · Traces: NFR1
- **AC3.6.1** Given a 360 px wide screen, when I open each screen, then nothing scrolls sideways and each worklist row is a card with its four mark buttons.
- **AC3.6.2** Given 768 px and 1280 px screens in current Chrome, Safari and Edge, when I open each screen, then it shows without sideways scrolling.

## Epic 4 — Mark and undo

### US4.1 — Mark an item done
**Builds in:** Back end U4 — mark endpoint, double-submit guard · Front end U7 — mark buttons, Undo snackbar, "Not saved".

As a care coordinator, I want to mark an item No Action Needed, Booked or Contacted with one tap, so that I record what happened and it leaves my open list.
- Priority: Must Have · Depends on: US3.3 · Traces: FR11.1, FR11.2, FR11.4, FR11.5, NFR3
- **AC4.1.1** Given an open item, when I tap Booked, then it moves to the Done tab with "Booked" and the time, and "Marked Booked — Undo" appears; the list updates within 1 second.
- **AC4.1.2** Given a normal item, when I tap Contacted, then the app accepts it (marks are not restricted by band).
- **AC4.1.3** Given I double-tap Contacted, when the marks are saved, then one mark is recorded.
- **AC4.1.4** Given the back end cannot save the mark, when I tap, then I see "Not saved — try again" and the item stays open.

### US4.2 — Record a patient who didn't answer
**Builds in:** Back end U4 — No response and +2 to the score · Front end U7 — No response button and re-ranking.

As a care coordinator, I want to mark No response when a patient doesn't answer, so that the attempt is counted and the patient moves up.
- Priority: Must Have · Depends on: US4.1 · Traces: FR11.3, FR8.4
- **AC4.2.1** Given an open item, when I tap No response, then it stays on the Open tab, the patient's ledger gains one unanswered call, and every open item for that patient gains +2.
- **AC4.2.2** Given a patient with 2 unanswered calls, when the worklist shows, then their items show "Patient not reached 2 times" and rank 4 points higher than before the calls. (UAT-7)

### US4.3 — Done tab and Undo
**Builds in:** Back end U4 — Done list and undo · Front end U7 — Done tab and Undo.

As a care coordinator, I want to see what I've marked and undo a mistake, so that a wrong tap is never permanent.
- Priority: Must Have · Depends on: US4.1 · Traces: FR12, FR12.1, FR12.2, FR12.3
- **AC4.3.1** Given items marked today, when I open the Done tab, then they are listed newest first with their mark, time and an Undo button.
- **AC4.3.2** Given an item marked Booked, when I tap Undo, then it returns to the Open tab at its ranked position and the ledger entry for that mark is removed.
- **AC4.3.3** Given an unanswered call I recorded, when I undo it from the patient's ledger, then the +2 is removed from that patient's items.
- **AC4.3.4** Given every item is marked, when I open the Open tab, then I see "Nothing open. Every item is marked." with a link to Done.

## Epic 5 — Patient ledger

### US5.1 — See a patient's ledger
**Builds in:** Back end U4 — ledger endpoint · Front end U7 — ledger screen.

As a care coordinator, I want to open a patient's ledger from any of their rows, so that I see every mark and unanswered call for that patient before I call.
- Priority: Must Have · Depends on: US4.1 · Traces: FR13, FR13.1, FR13.3
- **AC5.1.1** Given a patient with 2 marks and 1 unanswered call, when I open their ledger from a row, then I see 3 entries with date, time, test type and mark, newest first.
- **AC5.1.2** Given a patient with no entries, when I open their ledger, then I see "No marks or calls recorded yet."

### US5.2 — Ledger feeds the ranking (first to cut, 2nd)
**Builds in:** Back end U4 — file attempts into the ledger and the score · Front end U7 — ledger header and source column.

As a care coordinator, I want unanswered calls in the ledger, including those in the file, to push the patient up the list, so that patients who are hard to reach are not forgotten.
- Priority: Must Have — first to cut (2nd) · Depends on: US4.2, US5.1 · Traces: FR8.4, FR13.2
- **AC5.2.1** Given a file row with contact attempts 2 and outcome "no response", when it loads, then the patient's ledger shows 2 file calls and their items score +4 from the first load. (UAT-7)
- **AC5.2.2** Given a file row with contact attempts 1 and outcome "reached", when it loads, then the ledger shows the attempt as reached and the score is unchanged.

## Epic 6 — Demo readiness

### US6.1 — Synthetic data file with planted cases
**Builds in:** Back end (U8 data generator and key); the front end uses the file.

As a pod developer, I want a synthetic results file covering the brief's known data issues and the seven UAT cases, with a key of planted rows, so that the demo and the tests run on realistic, safe data.
- Priority: Must Have · Depends on: US2.1 · Traces: FR15, FR15.1, FR15.2, FR15.3, FR15.4, FR15.5, NFR4
- **AC6.1.1** Given the generator, when it runs, then it writes 280–320 rows spanning 110–130 days, across at least 3 labs, 4 clinicians and all 10 test types, with dates relative to the run day.
- **AC6.1.2** Given the file, when I check it, then it has at least one row for each known data issue and each UAT case, and the key file lists their row numbers.
- **AC6.1.3** Given the file, when I check it, then every name and ID is made up.

### US6.2 — Synthetic data notice
**Builds in:** Front end only (U6, on the shell from U1).

As a care coordinator, I want every screen to say the data is synthetic, so that no one mistakes it for real patients.
- Priority: Must Have · Depends on: US2.1 · Traces: FR16, FR16.1, FR16.2, NFR4
- **AC6.2.1** Given any screen on any device, when it shows, then "Synthetic data — not real patients" is visible.
- **AC6.2.2** Given an item, when shown, then it shows the synthetic patient ID and made-up name.

### US6.3 — Deployed on AWS (first to cut, 3rd)
**Builds in:** Both — a deploy workflow, smoke check and rollback in each repo (U9).

As a care coordinator, I want ResultLoop reachable on the AWS demo environment, so that the demo runs on the real deployed app.
- Priority: Must Have — first to cut (3rd) · Depends on: US1.3, US2.1 · Traces: FR18, FR18.1, NFR8
- **AC6.3.1** Given a merge to `main` in either repo, when CI finishes, then that repo's build, tagged with its commit, is deployed to `demo` over HTTPS.
- **AC6.3.2** Given a deploy, when the smoke check loads a small synthetic file, then the worklist endpoint and page respond, or the deploy is marked failed.
- **AC6.3.3** Given a previous build, when the written rollback steps are followed, then it is live again; this has been tried once before the demo.

### US6.4 — Demo script
**Builds in:** Both developers with the SO/BA (U8); no code.

As a pod developer, I want a timed demo script, so that the final demo shows every feature and UAT case within the time given.
- Priority: Must Have · Depends on: US6.1 · Traces: FR17, FR17.1
- **AC6.4.1** Given the script, when it is rehearsed on the fixed file, then it covers load, worklist, filter, each mark, No response, Undo, ledger and Clear, and shows each of the 7 UAT cases, in 15 minutes or less, with a time per step.

### US6.5 — UAT acceptance tests
**Builds in:** Front end — Playwright UAT tests · Back end — back-end UAT checks (U8).

As a pod developer, I want each of the seven UAT cases as an automated test, so that we know before the demo that every planted case is found.
- Priority: Must Have · Depends on: US6.1, US3.4, US4.2 · Traces: NFR7, FR15.3
- **AC6.5.1** Given the UAT suite, when it runs in CI, then 7 tests run, one per UAT case, each checking the expected screen result in the requirements' UAT table, and all pass.
- **AC6.5.2** Given a change that stops one planted case from appearing on the Open tab, when CI runs, then that UAT test fails.

## Dependencies and build order

```mermaid
flowchart LR
  US1_1[US1.1 FE scaffold] --> US1_3[US1.3 CI]
  US1_2[US1.2 BE scaffold] --> US1_3
  US1_2 --> US1_4[US1.4 Contract]
  US1_1 --> US2_1[US2.1 Skeleton]
  US1_4 --> US2_1
  US2_1 --> US2_2[US2.2 Clear/Add]
  US2_1 --> US2_3[US2.3 Summary]
  US2_1 --> US2_4[US2.4 Missing info]
  US2_1 --> US3_1[US3.1 Bands]
  US3_1 --> US3_2[US3.2 Open items]
  US3_2 --> US3_3[US3.3 Ranking]
  US3_2 --> US3_4[US3.4 Reason/step]
  US3_3 --> US3_5[US3.5 Filter]
  US3_3 --> US3_6[US3.6 Devices]
  US3_3 --> US4_1[US4.1 Mark]
  US4_1 --> US4_2[US4.2 No response]
  US4_1 --> US4_3[US4.3 Done/Undo]
  US4_1 --> US5_1[US5.1 Ledger]
  US4_2 --> US5_2[US5.2 Ledger ranking]
  US5_1 --> US5_2
  US2_1 --> US6_1[US6.1 Data]
  US2_1 --> US6_2[US6.2 Notice]
  US1_3 --> US6_3[US6.3 AWS]
  US6_1 --> US6_4[US6.4 Demo script]
  US6_1 --> US6_5[US6.5 UAT tests]
  US3_4 --> US6_5
  US4_2 --> US6_5
```

Text version: setup (US1.1–US1.4) → walking skeleton (US2.1) → loading details, bands and data (US2.2–US2.4, US3.1, US6.1, US6.2) → open items → ranking and reasons → filter, devices, marking → No response, Done/Undo, ledger → ledger ranking → UAT tests, AWS, demo script.

## INVEST notes

- **Independent:** each coordinator story is a vertical slice through front end, back end and storage; after US2.1 most can be built in parallel along the graph above.
- **Negotiable:** wording and layout are open; the rules in the acceptance criteria are fixed by the person's answers.
- **Valuable:** every coordinator story changes what P1 can see or do; setup stories (P2) are enablers the person asked for (Q2).
- **Estimable and Small:** each is sized at one to two days for one developer; US2.2 and US3.3 are the largest.
- **Testable:** every criterion is Given/When/Then with a concrete value; the seven UAT cases are tagged where they are checked.
