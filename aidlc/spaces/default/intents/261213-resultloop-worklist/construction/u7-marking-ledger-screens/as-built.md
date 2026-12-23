# As-built record: U7 Marking, Done and ledger screens

> **Written after the build, on 2026-12-23, by reading the merged code and tests.** This is not an AI-DLC stage output. No AI-DLC questions, plan approval, review or gate took place for this work, and `aidlc-state.md` and the audit log are unchanged. See `../AS-BUILT-NOTE.md`.

**Stories:** US3.6, US4.1, US4.2, US4.3, US5.1, US5.2 (front-end part)
**Code:** `lab-followup-fe`, commits `3a56121`, `cada352`, `e9f0aff` and `1f356eb`, changed in `6e41c9b`

## What was built

| Part | File |
| --- | --- |
| Mark menu on worklist rows, mark buttons on item detail | `src/components/MarkButtons.tsx` |
| Message with Undo, shown for 6 seconds | `src/components/Snackbar.tsx` |
| Done tab with Undo | `src/pages/WorklistPage.tsx` |
| Patient ledger, with Undo on coordinator entries only | `src/pages/LedgerPage.tsx` |

Only the marks that fit the item's next step are offered, with the suggested one first:

| Next step | Marks offered |
| --- | --- |
| Call patient again | Contacted, Booked, No response |
| Call patient to rebook | Booked, Contacted, No response |
| Rebook test | Booked, Contacted |
| Ask clinician, or Check with lab | Contacted |
| Inform patient of the clinician's review | Contacted, No response |
| Mark No Action Needed | No Action Needed |
| Any other step | All four |

## Acceptance check

Tests are in `src/pages/Marking.test.tsx` unless another file is named.

| Criterion | Status | Test or note |
| --- | --- | --- |
| AC4.1.1 Mark and move to Done | Met | `sends the mark, refreshes the list and offers Undo`, and `e2e/verify.spec.ts`. The 1-second target was not measured. |
| AC4.1.2 Contacted on a normal item | Partly | The API accepts it. The screen offers only No Action Needed. |
| AC4.1.3 Double tap | Met | The buttons lock while saving, and U4 tests the back end's check. |
| AC4.1.4 Not saved | Met | `says Not saved when the mark fails and leaves the row` |
| AC4.2.1 No response | Met | `names the patient for No response and keeps the row`. The +2 is tested in U4. |
| AC4.2.2 Two unanswered calls | Met | UAT-7 in `e2e/uat.spec.ts` |
| AC4.3.1 Done tab | Met | `lists closed items with a count and undoes one` |
| AC4.3.2 Undo a mark | Met | `marking a row Contacted moves it to Done, and Undo brings it back` in `e2e/verify.spec.ts` |
| AC4.3.3 Undo from the ledger | Met, no test | The Undo button is built, and U4 tests the score change. No screen test presses it. |
| AC4.3.4 Nothing open | Met | The empty-list test in `WorklistPage.test.tsx` checks the message. No test presses the "See Done" button. |
| AC5.1.1 Ledger opened from a row | Partly | The ledger opens from item detail, not from the row itself. |
| AC5.1.2 Empty ledger | Met | `shows the empty message for a patient with no entries` |
| AC5.2.1 File calls in the ledger | Met | `shows Undo only on coordinator entries` |
| AC5.2.2 "Reached" contact in the ledger | Not met | It does not appear. See U4, gap 2. |

## Differences from the requirements

1. **FR11.1 and FR11.4:** the requirements give every row four marks and leave the choice to the coordinator. Commit `e9f0aff` limits the marks to those that fit the next step, and `6e41c9b` puts them in a menu, so marking a row takes two clicks instead of one. This change has no recorded approval in AI-DLC.
2. **FR13.3:** the ledger should open from any of the patient's rows. It takes one more step, through item detail, and there is no link from the Done tab.
3. **AC3.6.1:** on a phone, the ledger table is wider than the screen and scrolls sideways inside its box.
