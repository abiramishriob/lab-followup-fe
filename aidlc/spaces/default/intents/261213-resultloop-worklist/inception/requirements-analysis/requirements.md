# Requirements — ResultLoop MVP

Inputs: `ideation/intent-capture/intent-statement.md` (intent-statement), `ideation/scope-definition/scope-document.md` (scope-document), `inception/practices-discovery/team-practices.md` (team-practices), `ideation/rough-mockups/wireframes.md`, the brief (`aidlc/spaces/default/knowledge/documents/Team-11-final-assignment.html`) and the answers in `requirements-analysis-questions.md` (Q1–Q12, F1–F6, F1b), confirmed by the person on 2026-12-14.

All data is synthetic. ResultLoop never interprets a result clinically or recommends treatment; the bands below are demo rules for sorting a worklist, not clinical guidance (project rules).

## 1. Intent Analysis

- **Who:** the care coordinator, the only user. They talk to clinicians and patients outside the app and record the outcome in it.
- **Goal:** turn a results file into one ranked list of results that still need something done, with a reason and next step for each, so that fewer follow-ups are missed and the coordinator spends less time checking by hand.
- **Type and size:** new product, greenfield, two repositories (React front end in this repo, FastAPI back end in a separate repo), standard complexity, two-week build.
- **Demo:** a timed walkthrough of a fixed synthetic file on the AWS demo environment, checked against the brief's seven UAT cases.

## 2. Domain Terms

| Term | Meaning |
|------|---------|
| Result | One row of the results file: one test for one patient, possibly not back yet |
| Band | Normal, Borderline or Abnormal, decided from the test catalogue (FR3) |
| Pending result | A result with a date ordered but no date resulted |
| Limit | A test type's result time plus one buffer day |
| Open item | A result that needs the coordinator to mark it (FR5) |
| Mark | What the coordinator records: No Action Needed, Booked, Contacted, No response |
| Ledger | Per-patient history of marks and contact attempts |
| As-of date | Today's date in the browser's time zone; all day counts use it |

## 3. Functional Requirements

### Test catalogue

**FR1 — Fixed test catalogue.** The app knows exactly these 10 test types, with these bands, result times and weights. [Q1]

| Test type | Normal | Borderline | Abnormal | Result time | Weight |
|-----------|--------|-----------|----------|-------------|--------|
| Haemoglobin (g/dL) | 12.0–17.0 | 10.0–11.9 or 17.1–18.0 | < 10.0 or > 18.0 | 1 day | 2 |
| Fasting blood glucose (mg/dL) | 70–99 | 100–125 | < 70 or ≥ 126 | 1 day | 3 |
| HbA1c (%) | < 5.7 | 5.7–6.4 | ≥ 6.5 | 2 days | 3 |
| LDL cholesterol (mg/dL) | < 130 | 130–159 | ≥ 160 | 1 day | 2 |
| TSH (mIU/L) | 0.4–4.0 | 0.1–0.39 or 4.1–10.0 | < 0.1 or > 10.0 | 2 days | 2 |
| Creatinine (mg/dL) | 0.6–1.2 | 1.3–1.5 | > 1.5 | 1 day | 4 |
| ALT (U/L) | 7–56 | 57–100 | > 100 | 1 day | 3 |
| Potassium (mmol/L) | 3.5–5.0 | 3.0–3.4 or 5.1–5.5 | < 3.0 or > 5.5 | 1 day | 5 |
| Screening mammogram (category) | 1–2 | 3 | 4–5 | 5 days | 5 |
| Chest CT scan (finding) | No finding | Indeterminate | Suspicious | 3 days | 5 |

- **FR1.1** The catalogue is held in one place in the back end and is the only source of bands, result times and weights.
- **FR1.2** Band edges are inclusive as written. A numeric value that falls between two listed bands (for example creatinine 0.5) is Borderline. Haemoglobin 10.0 is Borderline; 9.9 is Abnormal.
- **FR1.3** A row whose test type is not one of the 10 is loaded, flagged with missing information "Unknown test type", and never given a band.

### Loading the results file

**FR2 — Load a CSV results file.** [Q10, scope #1, #2]

- **FR2.1** The file is CSV in the team's template, one row per result, with these columns: `patient_id`, `patient_name`, `test_type`, `value`, `unit`, `lab_range`, `lab`, `ordering_clinician`, `date_ordered`, `date_resulted`, `date_reviewed`, `followup_action`, `followup_note`, `urgency_note`, `contact_attempts`, `contact_outcome`.
- **FR2.2** Before loading, the coordinator chooses **Clear existing** or **Add on top**. Clear existing asks once more ("This removes all results, marks and patient ledgers. Continue?") and then removes all results, marks and ledgers before loading.
- **FR2.3** Add on top keeps everything already stored. A row with the same `patient_id`, `test_type`, `date_ordered` and `lab` as a stored result is the same result: its fields are updated from the new row, its mark and ledger entries are kept, and it is counted once.
- **FR2.4** A row is loaded even when information is missing, and is flagged (FR4). A row with no `patient_id` cannot be tracked: it is not loaded and is counted as rejected.
- **FR2.5** After loading, a summary shows: rows read, results added, results updated, rows rejected (with row numbers and reason), and rows flagged for missing information.
- **FR2.6** An empty file, a file that is not CSV, or a file missing the header row is refused with a message naming the problem; stored data is unchanged.
- **FR2.7** A file over 5 MB or 5,000 rows is refused with a message stating the limit; stored data is unchanged.
- **FR2.8** Loading is all or nothing: if storing fails part-way, nothing from that file is kept and the coordinator is told the load failed.
- **FR2.9** Values are stored exactly as read; text containing commas, quotes or line breaks inside quoted fields survives unchanged.

### Bands

**FR3 — Band from the catalogue only.** [Q2, F1, F1b]

- **FR3.1** The band of a result is decided only by FR1, whatever the lab printed.
- **FR3.2** The lab's printed range (`lab_range`) is shown on the item as "Lab range: …" for information and never changes the band, score or reason.
- **FR3.3** Two results with the same test type and value from labs with different printed ranges get the same band. (UAT-6)

### Missing information

**FR4 — Flag missing information; never assume it handled.** [scope #1, Q6]

- **FR4.1** A result is flagged "Missing information" when any of these is empty or unreadable: `test_type`, `date_ordered`; or, for a result with `date_resulted`, the `value`; or a date that is not a real date or lies after the as-of date.
- **FR4.2** The item's reason names each missing or unreadable field, for example "Missing information: value".
- **FR4.3** A flagged result is always an open item until marked, whatever its other fields say.

### Open items

**FR5 — Decide which results are open.** [scope #4, Q3, Q4, F2, Q5, Q7, F4]

A result is open, and appears on the Open tab, while it has no closing mark and any of these is true:

- **FR5.1** Its band is Abnormal or Borderline. (UAT-2, UAT-3)
- **FR5.2** It is pending and the as-of date is on or after `date_ordered` + limit (result overdue). Example: a 3-day test ordered on day 0 is overdue from day 4. (UAT-4)
- **FR5.3** Its band is Normal and all information is present: it is open with the lowest score, waiting for No Action Needed. (UAT-1)
- **FR5.4** It is flagged for missing information (FR4).
- **FR5.5** It has `date_reviewed` but no `followup_action` and no `followup_note`: it stays open with the step "Inform patient of the clinician's review". (UAT-5)

A pending result before its limit is not open and is not listed.

**FR6 — Follow-up overdue clock.** [F2]

- **FR6.1** A Borderline or Abnormal result with no closing mark is "follow-up overdue" from `date_resulted` + limit.
- **FR6.2** Days overdue for a result is the larger of its result-overdue days (FR5.2) and follow-up-overdue days (FR6.1), counted in whole days from the day it became overdue (day 0 = 0 days).

**FR7 — Free-text and file follow-ups never close an item.** [Q6, F3]

- **FR7.1** Only the coordinator's marks close an item. `followup_action` and `followup_note` from the file are shown on the item and never close it.
- **FR7.2** An open Borderline or Abnormal item that has a `followup_note` but no mark carries the reason "Follow-up note needs checking" in addition to its main reason.
- **FR7.3** A `followup_action` of "repeat test" in the file counts as "retest ordered" for the score (FR8).

### Priority, reason and next step

**FR8 — Priority score.** [Q9, scope #5]

The score of an open item is the sum of:

| Part | Points |
|------|--------|
| Test-type weight × 2 (only for Borderline, Abnormal or overdue items) | 2–10 |
| Band: Borderline +1, Abnormal +4 | 0–4 |
| Retest ordered (FR7.3) or overdue repeat test | +3 |
| Days overdue (FR6.2), 1 point per day | 0–7 (capped at 7) |
| Missing information | +3 |
| Each unanswered contact in the patient's ledger | +2 each |

- **FR8.1** A Normal, complete, on-time result scores 0, so it sits below every other open item. [Q5]
- **FR8.2** The Open tab lists items highest score first; equal scores go to the older `date_resulted` first (or `date_ordered` for pending ones), then by `patient_id` for a stable order.
- **FR8.3** Each row shows its score's parts on request (for example in an expandable "Why this rank" line), so the coordinator can see why it ranks where it does.
- **FR8.4** A patient's unanswered contacts raise the score of every open item for that patient. (UAT-7)

**FR9 — One-line reason and suggested step for every open item.** [scope #6, brief]

Reasons and steps come from this fixed list; no other wording is generated. Where several apply, the reason lists them joined by "; " in the table's order and the step is that of the first.

| Condition | Reason | Suggested step |
|-----------|--------|---------------|
| Missing information | Missing information: <fields> | Check with lab |
| Pending past limit | Result overdue by <n> days | Rebook test |
| Abnormal, retest ordered | Abnormal result, retest ordered | Call patient to rebook |
| Abnormal | Abnormal result, no follow-up recorded | Ask clinician |
| Borderline | Borderline result, no follow-up recorded | Ask clinician |
| Reviewed, no action noted | Reviewed by clinician, no action recorded | Inform patient of the clinician's review |
| Unanswered contacts | Patient not reached <n> times | Call patient again |
| Free-text note only | Follow-up note needs checking | (adds to reason only) |
| Normal | Normal result | Mark No Action Needed |

### Worklist

**FR10 — Ranked worklist with clinician filter.** [scope #7]

- **FR10.1** The Open tab shows every open item ranked by FR8, with patient ID and name, test type, value and unit, band, lab, lab range, ordering clinician, days overdue, reason and step.
- **FR10.2** A clinician filter limits the list to one ordering clinician, or All; the ranking order is kept within the filter.
- **FR10.3** When the list is empty it says why: "Nothing open. Every item is marked." (link to Done) or "No open items for <clinician>." or "No results loaded yet." (link to Load).

### Marking and Done

**FR11 — Mark an item.** [scope #8, Q8, F5, wireframes]

- **FR11.1** Every open row offers four marks: No Action Needed, Booked, Contacted, No response. One tap, no confirmation.
- **FR11.2** No Action Needed, Booked and Contacted close the item: it moves to the Done tab with the mark, date and time, and a short "Marked <mark> — Undo" message appears.
- **FR11.3** No response does not close the item. It adds an unanswered-contact entry to the patient's ledger, and the item stays on the Open tab with its new score.
- **FR11.4** The app does not restrict which mark goes with which band; the coordinator decides.
- **FR11.5** Marking the same item twice in quick succession (double tap) records one mark.

**FR12 — Done tab and Undo.** [wireframes]

- **FR12.1** The Done tab lists closed items, newest mark first, each with an Undo button.
- **FR12.2** Undo removes the mark and the ledger entry it created; the item returns to the Open tab at its ranked position.
- **FR12.3** An unanswered-contact entry can be undone from the patient's ledger, which removes its +2.

### Ledger

**FR13 — Per-patient ledger.** [scope #9]

- **FR13.1** Each patient has a ledger listing every mark and every unanswered contact, with date and time, test type and mark.
- **FR13.2** Contact attempts in the file (`contact_attempts` with `contact_outcome` "no response") are added to the ledger as unanswered contacts when the file is loaded, so a patient contacted twice without response ranks higher from the first load. (UAT-7)
- **FR13.3** The ledger is opened from any row of that patient.

### Storage

**FR14 — Data is kept.** [scope #2]

- **FR14.1** Results, marks and ledgers are stored by the back end and survive closing the browser and restarting the back end.
- **FR14.2** Only Clear existing (FR2.2) removes stored data.

### Synthetic data and demo

**FR15 — Synthetic data file.** [scope #10, project rules]

- **FR15.1** A synthetic file of about four months and about 300 rows, across at least 3 labs and 4 clinicians, covering all 10 test types.
- **FR15.2** It plants every known data issue in the brief: labs printing different ranges for the same test, follow-ups only in free text, repeat tests ordered but not taken, results reviewed with no action noted.
- **FR15.3** It contains at least one planted row for each of UAT-1 to UAT-7, listed with their row numbers in a key file kept beside the data.
- **FR15.4** Dates in the file are generated relative to the day it is generated, so overdue counts stay meaningful on demo day.
- **FR15.5** Every name and ID is made up; no real patient data is used.

**FR16 — Synthetic data notice.** [Q12]

- **FR16.1** Every screen shows "Synthetic data — not real patients".
- **FR16.2** Items show the synthetic patient ID and made-up name.

**FR17 — Demo script.** [scope #12]

- **FR17.1** A written, timed walkthrough of the fixed synthetic file covering load, worklist, filter, each mark, No response, Undo, ledger and Clear, and showing each of the 7 UAT cases on screen.

**FR18 — AWS demo deployment.** [scope #11, team-practices]

- **FR18.1** Front end and back end run on the team's AWS `demo` environment, reachable over HTTPS, deployed from CI on merge to `main` as team-practices describe.

## 4. UAT Mapping

| UAT | Case | Covered by | Expected on screen |
|-----|------|-----------|--------------------|
| UAT-1 | Clearly normal result | FR5.3, FR8.1 | At the bottom of Open, "Normal result", step "Mark No Action Needed" |
| UAT-2 | Abnormal, no recorded action | FR5.1, FR9 | Near the top, "Abnormal result, no follow-up recorded", step "Ask clinician" |
| UAT-3 | Borderline near the edge | FR1.2, FR5.1 | Open, below comparable abnormal items, "Borderline result…" |
| UAT-4 | Repeat test ordered, not taken | FR5.2, FR8 | Open, "Result overdue by n days", step "Rebook test" |
| UAT-5 | Reviewed by clinician, no note | FR5.5 | Open, step "Inform patient of the clinician's review" |
| UAT-6 | Two labs, different ranges | FR3.2, FR3.3 | Same band for the same value; each lab's range shown |
| UAT-7 | Contacted twice, no response | FR11.3, FR13.2, FR8.4 | Ranked higher by +4, "Patient not reached 2 times" |

Each UAT case is an automated test (NFR7).

## 5. Non-Functional Requirements

**NFR1 — Devices.** Every screen works on a phone (360 px wide), a tablet (768 px) and a laptop (1280 px) in current Chrome, Safari and Edge, with no sideways scrolling; on a phone each worklist row becomes a card with its mark buttons. [scope, wireframes]

**NFR2 — Speed.** On the AWS demo environment, loading the 300-row synthetic file and showing the ranked worklist takes under 3 seconds; marking an item updates the list in under 1 second.

**NFR3 — Durability.** No accepted mark or loaded file is lost when the browser closes or the back end restarts (FR14); a failed write is reported to the coordinator and never shown as saved.

**NFR4 — Synthetic data only.** No real patient data is loaded, stored, logged or used in tests; the repos contain only synthetic files. [project rules]

**NFR5 — No clinical interpretation.** All on-screen reasons and steps come from the fixed list in FR9; the app never states a diagnosis or treatment. [project rules]

**NFR6 — Security for a single-user demo.** HTTPS only on AWS; no credentials or keys in either repo; every upload is checked on the back end (size, type, columns) whatever the front end checked; file text is shown as plain text, never run as markup. No sign-in (single user, synthetic data).

**NFR7 — Testing.** At least 80% line coverage in each repo, checked in CI before merge; the 7 UAT cases run as automated tests; lint, type check and tests block merge when red. [team-practices]

**NFR8 — Deployment.** Auto-deploy to the `demo` environment on merge to `main`, a smoke check after each deploy (load a small synthetic file, check the worklist responds), and rollback by redeploying the previous commit-tagged build, tried once before the demo. [team-practices]

**NFR9 — Observability.** The back end logs every request's path, status and duration, and every load's row counts and errors; logs carry patient IDs only, never names. The front end shows a plain error message when the back end cannot be reached and keeps the last loaded list on screen.

**NFR10 — Stable ranking.** The same stored data and as-of date always give the same order (FR8.2).

## 6. Success Targets

Stated goals, kept from intent capture. Not measured in the demo except where marked. [Q11, F6]

| Target | Status |
|--------|--------|
| 100% of planted missed follow-ups appear on the Open tab | Tested: the 7 UAT tests and the planted-row key (FR15.3) |
| At least 80% of flagged items the coordinator agrees with | Goal, not measured in the demo |
| Checking time from about 10 hours to under 4 hours (main goal) | Goal, not measured in the demo |
| Share of abnormal results followed up before going overdue | Goal, not measured in the demo |

## 7. Constraints

- Two weeks in total, including this planning; the pod builds from these documents.
- React with TypeScript front end in `lab-followup-fe`; Python FastAPI back end in a separate repo; the FastAPI-generated OpenAPI document is the shared contract, owned jointly. [team-practices]
- Trunk-based, PR with one reviewer, squash-merge to `main`. [team-practices]
- Walking skeleton first, run locally: load a small file, store it, show open items. [team-practices]
- Synthetic data only; no clinical interpretation. [project rules]
- One AWS `demo` environment on the team's account; hosting services decided in later stages. [team-practices]

## 8. Assumptions

- [assumption] Test-type weight counts only for Borderline, Abnormal or overdue items, so normal results score 0 and sit at the bottom, as the confirmed summary says (item 5). Without this, a normal potassium result would outrank an abnormal haemoglobin.
- [assumption] A pending result not yet past its limit is not shown; it has nothing for the coordinator to do yet.
- [assumption] Duplicate rows on Add on top are matched on patient ID, test type, date ordered and lab (FR2.3); a lab re-sending a corrected value updates the stored result.
- [assumption] Undo removes the ledger entry the mark created (FR12.2), so the ledger reflects what currently stands, not a full audit trail.
- [assumption] Contact attempts in the file seed the ledger (FR13.2); otherwise UAT-7 could not be shown from the file alone.
- [assumption] The as-of date is the browser's today; there is no time-travel setting.
- [assumption] File limits of 5 MB and 5,000 rows are well above the ~300-row demo file.
- [assumption] No accessibility target beyond a plain, readable layout, as decided at intent capture.

## 9. Out of Scope

- Interpreting results clinically or recommending treatment.
- Contacting patients or clinicians from the app.
- Connecting to a real lab system; real patient data.
- Sign-in, user accounts, roles, multiple clinics; showing the clinic.
- Measuring the time and agreement targets in the demo; success dashboards in the app.
- Excel or other file formats.
- Editing the test catalogue from the app.
- Accessibility compliance (WCAG).

## 10. Open Questions for Later Stages

- JSON field casing in the API (snake_case from FastAPI vs camelCase in TypeScript) — contract design.
- Back-end repository name and location — to record before Construction.
- AWS services for front end, back end and storage — infrastructure design.
- If time runs short, the cut order from scope (clinician filter, then ledger in ranking, then AWS) still needs the person's sign-off at that point.
