# As-built record: U6 Worklist and detail screens

> **Written after the build, on 2026-12-23, by reading the merged code and tests.** This is not an AI-DLC stage output. No AI-DLC questions, plan approval, review or gate took place for this work, and `aidlc-state.md` and the audit log are unchanged. See `../AS-BUILT-NOTE.md`.

**Stories:** US2.4, US3.1 to US3.6, US6.2 (front-end part)
**Code:** `lab-followup-fe`, commits `2949d6f`, `d1c9a4c`, `0bb37da`, `4f4529b` and `9cd9079`, redesigned in `139d127` and `6e41c9b`

## What was built

| Screen or part | File |
| --- | --- |
| Open tab: ranked table, phone cards, clinician filter, 10 rows a page, loading, empty and error states | `src/pages/WorklistPage.tsx` |
| Item detail: result, days overdue, unanswered contacts, next step, "Why this rank" | `src/pages/ItemDetailPage.tsx` |
| Band label, "Needs review" when there is no band | `src/components/BandChip.tsx` |
| Clinician dropdown with keyboard support | `src/components/Select.tsx` |
| Header with the synthetic data notice and theme switch | `src/components/Shell.tsx` |

## Design choices seen in the code

- The screen never sorts. It shows the back end's order, reasons and next steps as they arrive.
- The clinician filter works in the browser on the list already loaded. The back end's `clinician` parameter exists but the screen does not use it.
- If a refresh fails, the last list stays on screen with the error above it.
- Text from the file is shown as plain text, never as markup.

## Acceptance check

The rules behind these criteria are U3's and are tested in the back end. Tests below are in `src/pages/WorklistPage.test.tsx` unless another file is named.

| Criterion | Status | Test or note |
| --- | --- | --- |
| AC2.4.1 to AC2.4.6 Missing information | Met | `shows a band-less item as Needs review`. The reason text comes from the back end. |
| AC3.1.1 to AC3.1.3 Band and lab range | Met | UAT-6 in `e2e/uat.spec.ts` |
| AC3.2.1 to AC3.2.6 Open items | Met | UAT-1, UAT-2, UAT-4 and UAT-5 cover four of these on screen. The rest is U3's work. |
| AC3.3.1 to AC3.3.5 Rank and its reasons | Met | `lists the rows in the given order…`, UAT-3, and `shows the item, why it is here, the next step and why this rank` in `ItemDetailPage.test.tsx` |
| AC3.4.1 to AC3.4.4 Reason and step | Met | `shows only fixed strings from the allowed set besides file values` |
| AC3.5.1 Clinician filter | Met | `narrows the list to one clinician and keeps the order` |
| AC3.5.2 No items for a clinician | Met | `says so when the chosen clinician has no open items and offers all clinicians` |
| AC3.5.3 Nothing loaded | Met | The empty-list test in `WorklistPage.test.tsx` checks the message. |
| AC3.6.1 Phone cards with four mark buttons | Partly | Cards are built, with one Mark menu instead of four buttons. See U7. |
| AC3.6.2 Tablet and laptop | Partly | `e2e/layout.spec.ts` covers Load and Worklist in Chromium only. |
| AC6.2.1 Synthetic data notice | Met | `Shell.test.tsx`. It is in the header, where the design had a footer. |
| AC6.2.2 Patient ID and name | Partly | Open rows and item detail show both. The Done tab shows the name only. |

## Gaps

1. **Follow-up notes are not shown anywhere (AC2.3.4).** The API does not send the note text to the screens, so the coordinator sees "Follow-up note needs checking" but cannot read the note in the app.
2. The item detail screen does not show the result date or review date, because the API does not send them.
3. Item detail is not covered by the sideways-scroll test.
