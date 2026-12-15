# User Stories — Story Plan and Questions

## Proposed plan

- **Personas:** one user persona, the care coordinator. The clinician and the patient appear as people the coordinator talks to outside the app, not as users.
- **Format:** "As a care coordinator, I want …, so that …", following INVEST, each with Given/When/Then acceptance criteria and a MoSCoW priority.
- **Breakdown:** by the coordinator's workflow, in epics: Load results → See the worklist → Mark and undo → Patient ledger → Demo readiness (synthetic data, notice, AWS, demo script).
- **Size:** about 16 stories, each small enough for one person in one to two days.
- **First story:** the walking-skeleton slice — load a small file and see its open items — so it can be built and verified first.

The questions below settle the plan, and four edge cases from the requirements review that the stories need a definite answer for.

## Q1. Is the coordinator the only persona?

A. Yes: one persona, the care coordinator; clinician and patient are described only as people contacted outside the app
B. Add the clinician as a second persona (for the clinician filter)
X. Other (please specify)

[Answer]: A

## Q2. How should the stories be grouped?

A. By the coordinator's workflow, in the five epics above
B. By feature, one epic per must-have in the scope document
X. Other (please specify)

[Answer]: A - but I also want stories for scaffolding the repo or base setup etc.

## Q3. Which priorities should the stories carry?

The scope says everything is must-have, with a cut order if time runs short (clinician filter, then ledger in ranking, then AWS).

A. All Must Have, and the three cut-order stories are marked "first to cut" so Delivery Planning can see them
B. The three cut-order items become Should Have; everything else Must Have
X. Other (please specify)

[Answer]: A

## Q4. Which suggested step shows when a patient has unanswered calls? (review finding R-01)

Today an abnormal result with two unanswered calls still shows "Ask clinician", because that row comes first in the list.

A. Once the patient has at least one unanswered call, the step is "Call patient again", whatever the band
B. Keep the clinician step first; the reason still says "Patient not reached n times"
X. Other (please specify)

[Answer]: A

## Q5. How are days overdue counted on the first overdue day? (review finding R-06)

A 3-day test is overdue from day 4. On day 4 the count today reads 0.

A. The first overdue day counts as 1 ("Result overdue by 1 day", +1 point)
B. Keep 0 and word it "Result overdue (today)"
X. Other (please specify)

[Answer]: A

## Q6. What happens to file contact attempts when the same file is loaded again with "Add on top"? (review finding R-02)

A. They are replaced, not added: the ledger keeps one set of file attempts per result, so reloading never doubles the score. Attempts the coordinator recorded in the app are kept
B. They are added again each time
X. Other (please specify)

[Answer]: A

## Q7. How are scan results written in the file? (review finding R-03)

A. Mammogram as a number 1–5 (also accepting "Category 3" or "BI-RADS 3"); CT as one of "No finding", "Indeterminate", "Suspicious" (any capitals). Anything else, or a value in the wrong unit, is flagged "Missing information: value"
B. Only the bare forms (a number 1–5, and the three CT words exactly); anything else is flagged
X. Other (please specify)

[Answer]: A

---

## Consolidated Summary Confirmation

What I will write the stories from:

1. **One persona:** the care coordinator. Clinicians and patients are people the coordinator talks to outside the app.
2. **Grouping by the coordinator's workflow**, in five epics (Load results, See the worklist, Mark and undo, Patient ledger, Demo readiness), **plus a sixth epic, Setup**, with stories for scaffolding both repos and the base setup (formatter, linter, tests, CI, the shared API contract). Setup stories are written from the pod's side ("As a pod developer…"), since the coordinator never sees them.
3. **All stories Must Have.** The clinician filter, the ledger feeding the ranking, and AWS deployment are marked "first to cut", in that order.
4. **Unanswered calls come first:** once a patient has at least one unanswered call, the step on every open item for that patient is "Call patient again", whatever the band.
5. **The first overdue day counts as 1:** "Result overdue by 1 day", +1 point.
6. **Contact attempts from the file are replaced, not added, on reload:** one set of file attempts per result. Attempts the coordinator records in the app are kept.
7. **Scan values:** mammogram as 1–5, also "Category 3" or "BI-RADS 3"; CT as "No finding", "Indeterminate" or "Suspicious", in any capitals. Anything else, or a value in the wrong unit, is flagged "Missing information: value".

Does this all look correct before I generate the artifact?

[Answer]: Looks correct
