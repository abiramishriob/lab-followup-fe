# Requirements Analysis — Questions

These turn the approved ideation and practices into testable rules. They settle what you asked for at intent capture (the 8–10 test types, their normal and abnormal values, turnaround days plus one buffer day, and priority weights) and the four decisions the brief leaves to the team.

All values below are typical adult reference values, rounded, for a demo on synthetic data. They are illustrative, not clinical guidance, and the app never interprets a result clinically (standing rule).

## Q1. [Product owner] Is this the test catalogue to build against?

Proposed 10 test types. "Borderline" is the band near the edge of normal. "Result time" is how long the result normally takes, before the one buffer day. "Weight" is how urgent the test type is when something is wrong (1 low, 5 high).

| # | Test type | Normal | Borderline | Abnormal | Result time | Weight |
|---|-----------|--------|-----------|----------|-------------|--------|
| 1 | Haemoglobin (blood count) | 12.0–17.0 g/dL | 10.0–11.9 or 17.1–18.0 | below 10.0 or above 18.0 | 1 day | 2 |
| 2 | Fasting blood glucose | 70–99 mg/dL | 100–125 | below 70 or 126 and above | 1 day | 3 |
| 3 | HbA1c (average blood sugar) | below 5.7% | 5.7–6.4% | 6.5% and above | 2 days | 3 |
| 4 | LDL cholesterol | below 130 mg/dL | 130–159 | 160 and above | 1 day | 2 |
| 5 | TSH (thyroid) | 0.4–4.0 mIU/L | 4.1–10.0 or 0.1–0.39 | above 10.0 or below 0.1 | 2 days | 2 |
| 6 | Creatinine (kidney) | 0.6–1.2 mg/dL | 1.3–1.5 | above 1.5 | 1 day | 4 |
| 7 | ALT (liver) | 7–56 U/L | 57–100 | above 100 | 1 day | 3 |
| 8 | Potassium | 3.5–5.0 mmol/L | 3.0–3.4 or 5.1–5.5 | below 3.0 or above 5.5 | 1 day | 5 |
| 9 | Screening mammogram | Category 1–2 (no finding / benign) | Category 3 (probably benign, short follow-up) | Category 4–5 (suspicious) | 5 days | 5 |
| 10 | Chest CT scan | No finding | Indeterminate finding | Suspicious finding | 3 days | 5 |

Blood pressure (your example) is measured in the clinic rather than sent by a lab, so it is not in the list. The two scans report a category, not a number.

A. Use this catalogue as it is
B. Use it with changes (please say which rows or values)
C. Use a different set of tests (please list them)
X. Other (please specify)

[Answer]: A

## Q2. [Product owner] Which range decides "abnormal" when the lab sends its own range?

The brief says each result comes with the lab's own reference range, and the data has labs with different ranges (UAT case 6). Your catalogue also has a range per test type.

A. The lab's range on the result decides; the catalogue is used only when the lab sent no range
B. The catalogue always decides; the lab's range is shown for information
C. Use the lab's range, and flag the item when the lab's range and the catalogue disagree by a lot
X. Other (please specify)

[Answer]: B. I dont understand the lab range actually but I like to have our app decides it. Do u mean the lab sent mean - report says abnormal?

## Q3. [Product owner] How are borderline results handled?

The brief leaves this to the team (UAT case 3).

A. A borderline result is an open item with a lower priority than an abnormal one; suggested step "Ask clinician"
B. A borderline result is treated as normal (No Action Needed candidate)
C. A borderline result is treated exactly like an abnormal one
X. Other (please specify)

[Answer]: A - It should be abnormal but less priority than actual abnormal

## Q4. [Product owner] What does the "result time plus one buffer day" clock measure?

Your rule says anything past a test's result time plus one day is overdue. There are two different delays it could catch.

A. Result overdue: a test ordered (including a repeat test) whose result has not come back within result time + 1 day of the order date. This catches the repeat test the patient never took (UAT case 4)
B. Follow-up overdue: an abnormal result with no follow-up recorded within result time + 1 day of the result date
C. Both clocks, each with the same result time + 1 day limit
X. Other (please specify)

[Answer]: Lets say if a test takes 3 days to get the result but it's already 4 days or more than 4 days then it is a delayed thing. 

## Q5. [Product owner] Do normal results appear in the worklist?

You said the coordinator marks normal results No Action Needed. Showing every normal result costs the coordinator time, which works against the 10-hours-to-under-4 target.

A. Yes, at the bottom of the worklist, each needing one click on No Action Needed
B. No: normal results with all information present are closed automatically as "Normal — no action needed" and listed in the Done tab, where the coordinator can reopen one
C. They appear in a separate "Normal" tab where the coordinator can mark them all at once
X. Other (please specify)

[Answer]: A - based on priority. Coordinator has to mark it as "No Action Needed"

## Q6. [Product owner] How are follow-up notes written only in free text treated?

The brief's data has follow-ups recorded only as free text, and a result with missing information must never be assumed handled. This is how the app tells "no follow-up note" apart from "no follow-up needed" (the brief's third team decision).

A. A free-text note is shown on the item, but never counts as a recorded follow-up; the item stays open with the reason "Follow-up note needs checking"
B. Simple keyword matching ("called", "booked", "referred") counts the note as a follow-up
C. Free-text notes are ignored
X. Other (please specify)

[Answer]: A and also these predefined categories should be there.

## Q7. [Product owner] What happens to a result a clinician reviewed but with no action noted?

UAT case 5.

A. It stays open with the reason "Reviewed by clinician, no action recorded" and the step "Ask clinician"
B. A clinician review counts as follow-up; the item closes
X. Other (please specify)

[Answer]: B and also inform the patient abt this.

## Q8. [Product owner] How should "contacted, no response" be recorded?

UAT case 7 is a patient contacted twice without response, and your ledger should push such a patient up. The three marks (No Action Needed, Booked, Contacted) cannot say "no response" today.

A. Add a fourth mark, "No response": the item stays open, the ledger records the attempt, and each unanswered attempt raises the priority
B. "Contacted" gets an optional "no response" tick; with it ticked, the item stays open and the attempt counts
C. Keep three marks; the coordinator writes "no response" in a note
X. Other (please specify)

[Answer]: I have a ques here - who is not responding? Patient?

## Q9. [Product owner] Is this the priority score?

The worklist is ranked by a score added up from your weightings. Higher score = higher on the list; ties go to the older result first.

- Test-type weight: 1–5 from the catalogue, multiplied by 2
- How far out: borderline +1, abnormal +4
- Retest ordered or overdue repeat test: +3
- Days overdue: +1 per day, up to +7
- Missing information: +3
- Each unanswered contact in the patient's ledger: +2

A. Use this score
B. Use it with different numbers (please say which)
X. Other (please specify)

[Answer]: A

## Q10. [Product owner] What format is the results file?

A. A CSV file in a template the team defines (one row per result: patient ID and name, test type, value, unit, lab range, lab, ordering clinician, dates ordered/resulted/reviewed, follow-up note, urgency note)
B. CSV or Excel, same columns
X. Other (please specify)

[Answer]: A

## Q11. [Product owner] How will the demo measure the 10-hours-to-under-4 target and the 80% agreement target?

The earlier review flagged that neither has a stated workload or judge.

A. One fixed synthetic file of about 4 months of results (around 300 rows). A pod member times a manual check of a sample and scales it up as the baseline, then times the same file in ResultLoop. A second pod member, acting as coordinator, judges each of the top 50 flagged items as "agree" or "disagree"
B. Same file, but the instructors act as coordinator for the agreement check
C. Skip measuring in the demo; describe the targets only
X. Other (please specify)

[Answer]: C

## Q12. [Product owner] Which patient details appear on screen?

The data is synthetic, but the app shows patient names and IDs.

A. Synthetic patient ID and made-up name on every screen, plus a "Synthetic data — not real patients" note
B. Synthetic patient ID only, no names
X. Other (please specify)

[Answer]: A

---

# Follow-up questions

A few answers need one more decision, and two of them asked me a question. My answer comes first in each one.

## F1 (from Q2). Which range does the app use?

Your question: the "lab range" is not the lab saying "abnormal". On a real report, next to each value, the lab prints the normal range it uses, for example "Haemoglobin 11.2 g/dL (ref 12.0–16.0)". Different labs print slightly different ranges for the same test, so a value can be inside one lab's range and outside another's. That is what UAT case 6 checks.

Your choice B means our catalogue always decides, whatever the lab printed. The question is what happens to the lab's printed range.

A. The app uses only the catalogue. The lab's range is not in the file and is not shown
B. The app uses only the catalogue. The file may carry the lab's range; it is shown on the item for information, but never changes the decision
X. Other (please specify)

[Answer]: then the catalogue and the lab material - both should be the same

## F2 (from Q4). Which delays count as overdue?

From your example, a test whose result usually takes 3 days is overdue once 4 days have passed **without the result coming back** (option A). Should the same limit also apply **after** an abnormal result arrives, if nobody has marked it Booked or Contacted?

A. Only the result clock: a test (or repeat test) whose result has not come back within result time + 1 day of the order date
B. Both clocks: the result clock above, plus an abnormal or borderline result not marked within result time + 1 day of the result date
X. Other (please specify)

[Answer]: B

## F3 (from Q6). Which predefined categories do you mean?

You chose A (free text is shown but never counts as a follow-up) "and also these predefined categories should be there".

A. The coordinator's marks (No Action Needed, Booked, Contacted) are the only way an item is recorded as followed up; the free text just sits beside them
B. The file itself should have a follow-up column with fixed choices (for example Called, Booked, Referred, None), and a value there counts as a recorded follow-up; free text alone still does not
X. Other (please specify)

[Answer]: A

## F4 (from Q7). Reviewed by a clinician, no action noted

You chose B (a clinician review closes the item) "and also inform the patient". If the item closes on its own, nothing in the app reminds the coordinator to inform the patient. Which do you mean?

A. The item stays open with the step "Inform patient of the clinician's review"; it closes when the coordinator marks Contacted
B. The item closes automatically as reviewed; informing the patient happens outside the app and is not tracked
X. Other (please specify)

[Answer]: We only contact clinician if resutls are border-lined or abnormal. Clinician can say go to retest or skip. Anything should be informed to patient. 

## F5 (from Q8). Contacted, no response

Your question: yes, the patient. The coordinator calls the patient (outside the app) to tell them the clinician's advice or ask them to rebook, and the patient doesn't answer. How should the coordinator record that?

A. A fourth mark, "No response": the item stays open, the patient's ledger records the attempt, and each unanswered attempt raises the priority
B. "Contacted" gets a "no response" tick: with it ticked, the item stays open and the attempt counts
C. Keep three marks; the coordinator writes "no response" in a note
X. Other (please specify)

[Answer]: A

## F6 (from Q11). The success targets

At intent capture you set four targets: find 100% of planted missed follow-ups, at least 80% coordinator agreement, about 10 hours of checking down to under 4 (the main one), and the share of abnormal results followed up before going overdue. You chose not to measure in the demo.

A. Keep all four as stated goals in the requirements, marked "not measured in the demo". Only the 100% planted-cases check is tested, because the 7 UAT cases already cover it
B. Drop the time and agreement targets; keep the 100% planted-cases check and the overdue share
X. Other (please specify)

[Answer]: A

## F1b (from F1). Lab ranges in the synthetic file

Asked in chat, because "both should be the same" would remove UAT case 6 (results from two labs with different ranges).

A. Keep lab ranges, catalogue decides: the file carries each lab's own range (some differ from the catalogue, to cover UAT case 6); the catalogue alone decides abnormal; the lab's range is shown for information
B. Same ranges everywhere
X. Other (please specify)

[Answer]: A

---

## Consolidated Summary Confirmation

What I will write the requirements from:

1. **Test catalogue:** the 10 test types in Q1, as proposed, with their bands, result times and weights (demo values, synthetic data, never clinical advice).
2. **Abnormal is decided by the catalogue only.** Each result in the file carries the lab's own printed range; it is shown for information and never changes the decision. Some labs in the synthetic file print ranges that differ from the catalogue, to cover UAT case 6.
3. **Borderline** results are open items, ranked below abnormal ones, with the step "Ask clinician".
4. **Two overdue clocks, both result time + 1 buffer day:** a test or repeat test whose result is not back by then (a 3-day test is overdue from day 4); and a borderline or abnormal result not yet marked by then, counted from the result date.
5. **Normal results** appear in the worklist, ranked by priority (so at the bottom), and the coordinator marks each "No Action Needed".
6. **Follow-up is recorded only by the coordinator's marks** (No Action Needed, Booked, Contacted, No response). Free-text notes in the file are shown on the item but never count; such items carry the reason "Follow-up note needs checking".
7. **The clinician is involved only for borderline or abnormal results**, and says either retest or no retest. Either way the patient must be told, so a result a clinician reviewed with no action noted stays open with the step "Inform patient of the clinician's review", and closes when the coordinator marks it Contacted (or Booked when a retest was ordered).
8. **"No response" is a fourth mark:** the patient did not answer. The item stays open, the patient's ledger records the attempt, and each unanswered attempt adds +2 to that patient's priority.
9. **Priority score:** test-type weight × 2; borderline +1, abnormal +4; retest ordered or repeat test overdue +3; +1 per overdue day, up to +7; missing information +3; +2 per unanswered contact. Highest first; ties go to the older result.
10. **Results file:** CSV in a team-defined template (patient ID and name, test type, value, unit, lab range, lab, ordering clinician, dates ordered, resulted and reviewed, follow-up note, urgency note).
11. **Success targets:** all four stay as stated goals, marked "not measured in the demo". Only the 100% planted-cases check is tested, through the 7 UAT cases.
12. **Screens show** a synthetic patient ID and made-up name, plus the note "Synthetic data — not real patients".

Does this all look correct before I generate the artifact?

[Answer]: Looks correct
