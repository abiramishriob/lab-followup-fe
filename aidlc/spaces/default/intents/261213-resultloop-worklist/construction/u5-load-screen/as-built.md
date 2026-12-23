# As-built record: U5 Load screen

> **Written after the build, on 2026-12-23, by reading the merged code and tests.** This is not an AI-DLC stage output. No AI-DLC questions, plan approval, review or gate took place for this work, and `aidlc-state.md` and the audit log are unchanged. See `../AS-BUILT-NOTE.md`.

**Stories:** US2.2, US2.3, US3.6 (front-end part)
**Code:** `lab-followup-fe`, commits `1339f56` and `66d06d3`, restyled in `139d127` and `6e41c9b`

## What was built

The Load screen (S4), in `src/pages/LoadPage.tsx`, with the file size check in `src/lib/fileCheck.ts`.

1. The coordinator picks a CSV file and either **Add on top** or **Clear existing**. Load stays disabled until both are chosen.
2. Clear existing opens a dialog that says what will be removed. Cancel sends nothing.
3. While the file loads, the form is locked and shows progress. A double click sends the file once.
4. The summary shows rows read, added, updated, rejected and flagged. Each rejected row has its number and reason.
5. A refused or failed load shows the message and stays on the screen.

## Acceptance check

Tests are in `src/pages/LoadPage.test.tsx` unless another file is named. The storage half of these criteria belongs to U2.

| Criterion | Status | Test or note |
| --- | --- | --- |
| AC2.2.1 Confirm before clearing | Met | `asks before Clear existing: Cancel sends nothing, Clear and load sends clear_existing` |
| AC2.2.2, AC2.2.3 Add on top | Met | `sends Add on top without asking for confirmation`. Matching rows is U2's work. |
| AC2.2.4 Failed load message | Met | `shows the failure sentence when storing fails or the server is unreachable` |
| AC2.3.1 Summary and rejected rows | Met | `shows the counts and rejected rows, then goes to the Worklist on request` |
| AC2.3.2 Refused files | Met | `shows the back end's refusal message and stays` |
| AC2.3.3 Size limit | Met | `refuses an oversize file without calling fetch`. The back end checks the 5,000-row limit. |
| AC2.3.5 300 rows within 3 seconds on AWS | Not measured | There is no AWS environment. |
| AC3.6.1, AC3.6.2 Phone, tablet, laptop | Partly | `e2e/layout.spec.ts` checks 360, 768 and 1280 px, in Chromium only. |

## Gaps

1. The clear dialog has no Escape key handling and does not move keyboard focus into itself.
2. Safari and Edge are not tested.
