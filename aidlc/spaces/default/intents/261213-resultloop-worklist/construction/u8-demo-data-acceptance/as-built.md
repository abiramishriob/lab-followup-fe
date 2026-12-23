# As-built record: U8 Demo data and acceptance

> **Written after the build, on 2026-12-23, by reading the merged code and tests.** This is not an AI-DLC stage output. No AI-DLC questions, plan approval, review or gate took place for this work, and `aidlc-state.md` and the audit log are unchanged. See `../AS-BUILT-NOTE.md`.

**Stories:** US6.1, US6.4, US6.5
**Code:** `lab-followup-fe`, commits `bc43194` and `3a3483b`

## What was built

| Part | File |
| --- | --- |
| Demo data generator | `scripts/gen-demo-data.mjs`, tested in `scripts/gen-demo-data.test.ts` |
| Saved 300-row file and its key | `e2e/fixtures/demo-300.csv`, `demo-300.key.json` (dated 2026-12-22) |
| The seven UAT tests | `e2e/uat.spec.ts` |
| Demo script, about 8 minutes | `docs/demo-script.md` |

The generator sets its dates from the day it runs, so days overdue stay sensible. The same day and seed always give the same file. The UAT tests make a fresh file on every run and find the planted patients through the key.

## The seven UAT cases

All seven passed on 2026-12-23. They also run in front-end CI, in the "End-to-end check" step.

| UAT | Planted patient | What the test checks |
| --- | --- | --- |
| UAT-1 | SYN-9001 | Normal result, score 0, step "Mark No Action Needed" |
| UAT-2 | SYN-9002 | Abnormal, no follow-up recorded, step "Ask clinician" |
| UAT-3 | SYN-9003, SYN-9013 | The borderline result scores below the abnormal one |
| UAT-4 | SYN-9004 | Overdue, step "Rebook test" |
| UAT-5 | SYN-9005 | Reviewed with no action, stays open with the right step |
| UAT-6 | SYN-9006, SYN-9016 | Same band from two labs, each with its own range |
| UAT-7 | SYN-9007, SYN-9017 | Two unanswered calls rank exactly 4 points higher |

## Acceptance check

| Criterion | Status | Test or note |
| --- | --- | --- |
| AC6.1.1 Size and spread | Met | 300 rows over 119 days, 3 labs, 4 clinicians and 10 test types, measured on a file made on 2026-12-23. The generator's tests check all but the number of days. |
| AC6.1.2 Planted cases and key | Partly | Every UAT case is in the key. Rows with a follow-up only in free text are in the file (11 rows have a note) but not in the key. |
| AC6.1.3 Made-up people | Met | `uses only synthetic patient IDs` checks the IDs. The generator makes up every name. |
| AC6.4.1 Demo script | Partly | It has a time for each step and covers all seven UAT cases. No rehearsal is recorded. |
| AC6.5.1 Seven tests in CI | Met | `npm run verify` runs in `.github/workflows/ci.yml` |
| AC6.5.2 A missing case fails its test | Met, no test | Each test looks for its planted patient and fails if the row is missing. Nobody has recorded trying it. |

## Gaps

1. The demo script was written before the redesign. Marks on a row are now in the **Mark** menu, not separate buttons.
2. The generator's rows do not include a missing patient ID or an unknown test type. Those cases are not part of the demo file.
