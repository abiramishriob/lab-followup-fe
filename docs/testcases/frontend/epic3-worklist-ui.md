# Epic 3: Worklist - Frontend Test Cases

## Test Coverage Summary

This document contains **frontend-only** test cases for Epic 3: Worklist. These tests focus on UI components, client-side display logic, responsive layouts, and user interactions that do not require backend integration.

For end-to-end integration tests that require both frontend and backend repos running, see `epic3-worklist.md`.

---

## US3.1 - Band from Our Catalogue

### TC-FE-3-001: Display Band Chip for Normal Result

| Field               | Details                                                                                         |
| ------------------- | ----------------------------------------------------------------------------------------------- |
| **Test Case ID**    | TC-FE-3-001                                                                                     |
| **Test Scenario**   | Verify Normal band displays with green color chip                                               |
| **Preconditions**   | Mock result with band: "Normal" is in component state                                           |
| **Test Steps**      | 1. Render result item with band: "Normal"<br>2. Observe band chip/badge                         |
| **Test Data**       | Mock result: `{patientId: "P001", testType: "Haemoglobin", value: "12.0 g/dL", band: "Normal"}` |
| **Expected Result** | Green band chip displays with label "Normal"                                                    |
| **Priority**        | High                                                                                            |
| **Test Type**       | UI / Component                                                                                  |

### TC-FE-3-002: Display Band Chip for Borderline Result

| Field               | Details                                                                                         |
| ------------------- | ----------------------------------------------------------------------------------------------- |
| **Test Case ID**    | TC-FE-3-002                                                                                     |
| **Test Scenario**   | Verify Borderline band displays with yellow color chip                                          |
| **Preconditions**   | Mock result with band: "Borderline" is in component state                                       |
| **Test Steps**      | 1. Render result item with band: "Borderline"<br>2. Observe band chip/badge                     |
| **Test Data**       | Mock result: `{patientId: "P002", testType: "Glucose", value: "110 mg/dL", band: "Borderline"}` |
| **Expected Result** | Yellow band chip displays with label "Borderline"                                               |
| **Priority**        | High                                                                                            |
| **Test Type**       | UI / Component                                                                                  |

### TC-FE-3-003: Display Band Chip for Abnormal Result

| Field               | Details                                                                                          |
| ------------------- | ------------------------------------------------------------------------------------------------ |
| **Test Case ID**    | TC-FE-3-003                                                                                      |
| **Test Scenario**   | Verify Abnormal band displays with red color chip                                                |
| **Preconditions**   | Mock result with band: "Abnormal" is in component state                                          |
| **Test Steps**      | 1. Render result item with band: "Abnormal"<br>2. Observe band chip/badge                        |
| **Test Data**       | Mock result: `{patientId: "P003", testType: "Haemoglobin", value: "9.9 g/dL", band: "Abnormal"}` |
| **Expected Result** | Red band chip displays with label "Abnormal"                                                     |
| **Priority**        | High                                                                                             |
| **Test Type**       | UI / Component                                                                                   |

### TC-FE-3-004: Display Lab Range for Single Result

| Field               | Details                                                                         |
| ------------------- | ------------------------------------------------------------------------------- |
| **Test Case ID**    | TC-FE-3-004                                                                     |
| **Test Scenario**   | Verify lab's printed range is displayed below result value                      |
| **Preconditions**   | Mock result with lab_range field                                                |
| **Test Steps**      | 1. Render result with lab_range: "70-110 mg/dL"<br>2. Observe lab range display |
| **Test Data**       | Mock result: `{testType: "Glucose", value: "110 mg/dL", lab_range: "70-110"}`   |
| **Expected Result** | Lab range displays as "Lab range: 70-110" near value                            |
| **Priority**        | High                                                                            |
| **Test Type**       | UI / Display                                                                    |

### TC-FE-3-005: Display Different Lab Ranges for Same Patient

| Field               | Details                                                                                                                                                       |
| ------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Test Case ID**    | TC-FE-3-005                                                                                                                                                   |
| **Test Scenario**   | Verify different lab ranges display correctly for same test type from different labs                                                                          |
| **Preconditions**   | Two mock results for same patient, same test, different labs                                                                                                  |
| **Test Steps**      | 1. Render two Glucose results for same patient<br>2. Lab A shows "Lab range: 70-110"<br>3. Lab B shows "Lab range: 70-99"<br>4. Verify both display correctly |
| **Test Data**       | Mock results: Lab A `{lab_range: "70-110"}`, Lab B `{lab_range: "70-99"}`                                                                                     |
| **Expected Result** | Each result shows its own lab range; both are visible separately                                                                                              |
| **Priority**        | High                                                                                                                                                          |
| **Test Type**       | UI / Display                                                                                                                                                  |

### TC-FE-3-006: Display Result Without Band (Unknown Test Type)

| Field               | Details                                                                |
| ------------------- | ---------------------------------------------------------------------- |
| **Test Case ID**    | TC-FE-3-006                                                            |
| **Test Scenario**   | Verify result with no band does not display band chip                  |
| **Preconditions**   | Mock result with band: null or undefined                               |
| **Test Steps**      | 1. Render result with band: null<br>2. Observe band chip area          |
| **Test Data**       | Mock result: `{testType: "Vitamin D", value: "30 ng/mL", band: null}`  |
| **Expected Result** | No band chip is displayed; layout remains clean without band indicator |
| **Priority**        | High                                                                   |
| **Test Type**       | UI / Component                                                         |

### TC-FE-3-007: Band Chip Color Contrast (Accessibility)

| Field               | Details                                                                                                                                                                                            |
| ------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Test Case ID**    | TC-FE-3-007                                                                                                                                                                                        |
| **Test Scenario**   | Verify band chip colors meet WCAG AA contrast requirements                                                                                                                                         |
| **Preconditions**   | Band chips are rendered                                                                                                                                                                            |
| **Test Steps**      | 1. Inspect computed colors for Normal (green), Borderline (yellow), Abnormal (red) chips<br>2. Test contrast ratio of text against background<br>3. Verify contrast ratio >= 4.5:1 for normal text |
| **Test Data**       | None                                                                                                                                                                                               |
| **Expected Result** | All band chip colors meet WCAG AA contrast requirements (4.5:1 for text)                                                                                                                           |
| **Priority**        | Medium                                                                                                                                                                                             |
| **Test Type**       | Accessibility                                                                                                                                                                                      |

### TC-FE-3-008: Band Chip with Screen Reader

| Field               | Details                                                                                 |
| ------------------- | --------------------------------------------------------------------------------------- |
| **Test Case ID**    | TC-FE-3-008                                                                             |
| **Test Scenario**   | Verify band chip is announced correctly by screen reader                                |
| **Preconditions**   | Screen reader is active                                                                 |
| **Test Steps**      | 1. Navigate to result item with band chip<br>2. Listen to screen reader announcement    |
| **Test Data**       | Mock result with band: "Abnormal"                                                       |
| **Expected Result** | Screen reader announces "Abnormal" or "Band: Abnormal" with appropriate semantic markup |
| **Priority**        | Medium                                                                                  |
| **Test Type**       | Accessibility                                                                           |

### TC-FE-3-009: Lab Range Display Format Consistency

| Field               | Details                                                                    |
| ------------------- | -------------------------------------------------------------------------- |
| **Test Case ID**    | TC-FE-3-009                                                                |
| **Test Scenario**   | Verify lab range displays with consistent format across all results        |
| **Preconditions**   | Multiple results with lab_range values                                     |
| **Test Steps**      | 1. Render multiple results<br>2. Observe lab range display format          |
| **Test Data**       | Various lab ranges: "70-110", "0.5-5.0", "10-20"                           |
| **Expected Result** | All lab ranges display with consistent prefix "Lab range: " and formatting |
| **Priority**        | Low                                                                        |
| **Test Type**       | UI / Display                                                               |

---

## US3.2 - Find the Open Items

### TC-FE-3-010: Display Open Tab

| Field               | Details                                                        |
| ------------------- | -------------------------------------------------------------- |
| **Test Case ID**    | TC-FE-3-010                                                    |
| **Test Scenario**   | Verify Open tab is visible and can be selected                 |
| **Preconditions**   | User is on worklist page                                       |
| **Test Steps**      | 1. Observe tabs on worklist page<br>2. Click Open tab          |
| **Test Data**       | None                                                           |
| **Expected Result** | Open tab is visible and clickable; becomes active when clicked |
| **Priority**        | High                                                           |
| **Test Type**       | UI / Navigation                                                |

### TC-FE-3-011: Display Empty Open Tab State

| Field               | Details                                                                                             |
| ------------------- | --------------------------------------------------------------------------------------------------- |
| **Test Case ID**    | TC-FE-3-011                                                                                         |
| **Test Scenario**   | Verify empty state message when no open items exist                                                 |
| **Preconditions**   | Mock API returns empty array for open items                                                         |
| **Test Steps**      | 1. Render Open tab with empty data<br>2. Observe empty state display                                |
| **Test Data**       | Mock response: `{open_items: []}`                                                                   |
| **Expected Result** | Empty state message displays: "No open items for [selected clinician]." or "No results loaded yet." |
| **Priority**        | High                                                                                                |
| **Test Type**       | UI / Display                                                                                        |

### TC-FE-3-012: Display Loading State for Open Items

| Field               | Details                                                           |
| ------------------- | ----------------------------------------------------------------- |
| **Test Case ID**    | TC-FE-3-012                                                       |
| **Test Scenario**   | Verify loading indicator displays while fetching open items       |
| **Preconditions**   | Open tab is selected; API request is pending                      |
| **Test Steps**      | 1. Click Open tab<br>2. Observe loading state before data arrives |
| **Test Data**       | None                                                              |
| **Expected Result** | Loading spinner or skeleton UI displays while fetching data       |
| **Priority**        | High                                                              |
| **Test Type**       | UI / UX                                                           |

### TC-FE-3-013: Display Open Item Reason

| Field               | Details                                                                         |
| ------------------- | ------------------------------------------------------------------------------- |
| **Test Case ID**    | TC-FE-3-013                                                                     |
| **Test Scenario**   | Verify open item displays one-line reason                                       |
| **Preconditions**   | Mock open item with reason field                                                |
| **Test Steps**      | 1. Render open item with reason: "Abnormal result"<br>2. Observe reason display |
| **Test Data**       | Mock item: `{reason: "Abnormal result"}`                                        |
| **Expected Result** | Reason "Abnormal result" displays prominently on item row                       |
| **Priority**        | High                                                                            |
| **Test Type**       | UI / Display                                                                    |

### TC-FE-3-014: Display Open Item Suggested Step

| Field               | Details                                                                   |
| ------------------- | ------------------------------------------------------------------------- |
| **Test Case ID**    | TC-FE-3-014                                                               |
| **Test Scenario**   | Verify open item displays suggested next step                             |
| **Preconditions**   | Mock open item with step field                                            |
| **Test Steps**      | 1. Render open item with step: "Ask clinician"<br>2. Observe step display |
| **Test Data**       | Mock item: `{step: "Ask clinician"}`                                      |
| **Expected Result** | Step "Ask clinician" displays clearly on item row                         |
| **Priority**        | High                                                                      |
| **Test Type**       | UI / Display                                                              |

### TC-FE-3-015: Display "Result Overdue" Reason with Days

| Field               | Details                                                                     |
| ------------------- | --------------------------------------------------------------------------- |
| **Test Case ID**    | TC-FE-3-015                                                                 |
| **Test Scenario**   | Verify result overdue reason displays with number of days overdue           |
| **Preconditions**   | Mock item with reason including overdue days                                |
| **Test Steps**      | 1. Render item with reason: "Result overdue by 1 day"<br>2. Observe display |
| **Test Data**       | Mock item: `{reason: "Result overdue by 1 day"}`                            |
| **Expected Result** | Reason displays exactly as: "Result overdue by 1 day"                       |
| **Priority**        | High                                                                        |
| **Test Type**       | UI / Display                                                                |

### TC-FE-3-016: Display "Follow-up Overdue" Reason

| Field               | Details                                                                        |
| ------------------- | ------------------------------------------------------------------------------ |
| **Test Case ID**    | TC-FE-3-016                                                                    |
| **Test Scenario**   | Verify follow-up overdue reason displays correctly                             |
| **Preconditions**   | Mock item with follow-up overdue flag                                          |
| **Test Steps**      | 1. Render item with reason including "follow-up overdue"<br>2. Observe display |
| **Test Data**       | Mock item with follow-up overdue reason                                        |
| **Expected Result** | Follow-up overdue message displays clearly                                     |
| **Priority**        | High                                                                           |
| **Test Type**       | UI / Display                                                                   |

### TC-FE-3-017: Display "Reviewed by Clinician, No Action Recorded" Reason

| Field               | Details                                                                                                              |
| ------------------- | -------------------------------------------------------------------------------------------------------------------- |
| **Test Case ID**    | TC-FE-3-017                                                                                                          |
| **Test Scenario**   | Verify reviewed with no action reason displays                                                                       |
| **Preconditions**   | Mock item with reviewed-no-action flag                                                                               |
| **Test Steps**      | 1. Render item with reason: "Reviewed by clinician, no action recorded"<br>2. Observe display                        |
| **Test Data**       | Mock item: `{reason: "Reviewed by clinician, no action recorded", step: "Inform patient of the clinician's review"}` |
| **Expected Result** | Reason and step display correctly                                                                                    |
| **Priority**        | High                                                                                                                 |
| **Test Type**       | UI / Display                                                                                                         |

### TC-FE-3-018: Display "Normal Result" Reason at Bottom

| Field               | Details                                                                                    |
| ------------------- | ------------------------------------------------------------------------------------------ |
| **Test Case ID**    | TC-FE-3-018                                                                                |
| **Test Scenario**   | Verify normal result displays with "Normal result" reason and "Mark No Action Needed" step |
| **Preconditions**   | Mock normal result in open items                                                           |
| **Test Steps**      | 1. Render list with normal result at bottom<br>2. Observe reason and step                  |
| **Test Data**       | Mock item: `{band: "Normal", reason: "Normal result", step: "Mark No Action Needed"}`      |
| **Expected Result** | Normal result shows at bottom of list with correct reason and step                         |
| **Priority**        | Medium                                                                                     |
| **Test Type**       | UI / Display                                                                               |

### TC-FE-3-019: Display Multiple Reasons Joined

| Field               | Details                                                                                         |
| ------------------- | ----------------------------------------------------------------------------------------------- |
| **Test Case ID**    | TC-FE-3-019                                                                                     |
| **Test Scenario**   | Verify multiple reasons display joined with semicolon                                           |
| **Preconditions**   | Mock item with multiple reason conditions                                                       |
| **Test Steps**      | 1. Render item with reason: "Abnormal result; Patient not reached 1 time"<br>2. Observe display |
| **Test Data**       | Mock item: `{reason: "Abnormal result; Patient not reached 1 time"}`                            |
| **Expected Result** | Reasons display joined with "; " separator                                                      |
| **Priority**        | Medium                                                                                          |
| **Test Type**       | UI / Display                                                                                    |

### TC-FE-3-020: Display Error State for Open Items

| Field               | Details                                                                     |
| ------------------- | --------------------------------------------------------------------------- |
| **Test Case ID**    | TC-FE-3-020                                                                 |
| **Test Scenario**   | Verify error message displays if fetching open items fails                  |
| **Preconditions**   | Mock API returns error response                                             |
| **Test Steps**      | 1. Trigger open items fetch with error response<br>2. Observe error display |
| **Test Data**       | Mock error: 500 Internal Server Error                                       |
| **Expected Result** | Error message displays: "Unable to load worklist. Please try again."        |
| **Priority**        | High                                                                        |
| **Test Type**       | Error Handling                                                              |

---

## US3.3 - Ranked by Priority with Reason for Rank

### TC-FE-3-021: Display Score on Item Row

| Field               | Details                                                                        |
| ------------------- | ------------------------------------------------------------------------------ |
| **Test Case ID**    | TC-FE-3-021                                                                    |
| **Test Scenario**   | Verify priority score displays on each item                                    |
| **Preconditions**   | Mock items with score field                                                    |
| **Test Steps**      | 1. Render items with scores: 14, 10, 7<br>2. Observe score display             |
| **Test Data**       | Mock items with scores                                                         |
| **Expected Result** | Each item displays its score (may be subtle/not prominent depending on design) |
| **Priority**        | Low                                                                            |
| **Test Type**       | UI / Display                                                                   |

### TC-FE-3-022: Display Items in Score Descending Order

| Field               | Details                                                               |
| ------------------- | --------------------------------------------------------------------- |
| **Test Case ID**    | TC-FE-3-022                                                           |
| **Test Scenario**   | Verify items are displayed in score descending order                  |
| **Preconditions**   | Mock items with varying scores                                        |
| **Test Steps**      | 1. Render items with scores: 14, 10, 7, 3, 0<br>2. Observe list order |
| **Test Data**       | Mock items: scores [14, 10, 7, 3, 0]                                  |
| **Expected Result** | Items display in exact order: 14 → 10 → 7 → 3 → 0                     |
| **Priority**        | High                                                                  |
| **Test Type**       | UI / Display                                                          |

### TC-FE-3-023: Display "Why This Rank" Expandable

| Field               | Details                                                                       |
| ------------------- | ----------------------------------------------------------------------------- |
| **Test Case ID**    | TC-FE-3-023                                                                   |
| **Test Scenario**   | Verify "Why this rank" expandable is visible on each item                     |
| **Preconditions**   | Open items list is displayed                                                  |
| **Test Steps**      | 1. Observe each item row<br>2. Look for "Why this rank" link or button        |
| **Test Data**       | None                                                                          |
| **Expected Result** | Each item has a "Why this rank" expandable trigger (link, button, or chevron) |
| **Priority**        | High                                                                          |
| **Test Type**       | UI                                                                            |

### TC-FE-3-024: Expand "Why This Rank" Details

| Field               | Details                                                                                              |
| ------------------- | ---------------------------------------------------------------------------------------------------- |
| **Test Case ID**    | TC-FE-3-024                                                                                          |
| **Test Scenario**   | Verify clicking "Why this rank" expands to show score breakdown                                      |
| **Preconditions**   | Open items list is displayed                                                                         |
| **Test Steps**      | 1. Click "Why this rank" on an item<br>2. Observe expanded content                                   |
| **Test Data**       | Mock item: `{score: 14, score_parts: {test_weight: 10, band: 4}}`                                    |
| **Expected Result** | Expanded section displays score breakdown: "Test weight × 2: 10", "Band (Abnormal): +4", "Total: 14" |
| **Priority**        | High                                                                                                 |
| **Test Type**       | UI / Functional                                                                                      |

### TC-FE-3-025: Collapse "Why This Rank" Details

| Field               | Details                                                                              |
| ------------------- | ------------------------------------------------------------------------------------ |
| **Test Case ID**    | TC-FE-3-025                                                                          |
| **Test Scenario**   | Verify clicking "Why this rank" again collapses details                              |
| **Preconditions**   | "Why this rank" details are expanded                                                 |
| **Test Steps**      | 1. Click "Why this rank" to expand<br>2. Click again to collapse<br>3. Observe state |
| **Test Data**       | None                                                                                 |
| **Expected Result** | Details collapse; only trigger link/button is visible                                |
| **Priority**        | Medium                                                                               |
| **Test Type**       | UI / Functional                                                                      |

### TC-FE-3-026: Display Score Parts Breakdown Format

| Field               | Details                                                                                                                          |
| ------------------- | -------------------------------------------------------------------------------------------------------------------------------- |
| **Test Case ID**    | TC-FE-3-026                                                                                                                      |
| **Test Scenario**   | Verify score breakdown displays all parts with labels                                                                            |
| **Preconditions**   | Mock item with complete score_parts                                                                                              |
| **Test Steps**      | 1. Expand "Why this rank"<br>2. Observe breakdown format                                                                         |
| **Test Data**       | Mock: `{test_weight: 10, band: 4, days_overdue: 2, unanswered_calls: 4, missing_info: 3}`                                        |
| **Expected Result** | Each part displays with label: "Test weight × 2: 10", "Band: +4", "Days overdue: +2", "Unanswered calls: +4", "Missing info: +3" |
| **Priority**        | Medium                                                                                                                           |
| **Test Type**       | UI / Display                                                                                                                     |

### TC-FE-3-027: "Why This Rank" Keyboard Accessibility

| Field               | Details                                                                                                                     |
| ------------------- | --------------------------------------------------------------------------------------------------------------------------- |
| **Test Case ID**    | TC-FE-3-027                                                                                                                 |
| **Test Scenario**   | Verify "Why this rank" can be expanded/collapsed via keyboard                                                               |
| **Preconditions**   | Open items list is displayed                                                                                                |
| **Test Steps**      | 1. Use Tab to navigate to "Why this rank"<br>2. Press Enter or Space to expand<br>3. Press Enter or Space again to collapse |
| **Test Data**       | None                                                                                                                        |
| **Expected Result** | "Why this rank" is keyboard accessible; expands and collapses with Enter/Space                                              |
| **Priority**        | Medium                                                                                                                      |
| **Test Type**       | Accessibility                                                                                                               |

### TC-FE-3-028: Display Score Zero for Normal Results

| Field               | Details                                                                   |
| ------------------- | ------------------------------------------------------------------------- |
| **Test Case ID**    | TC-FE-3-028                                                               |
| **Test Scenario**   | Verify normal results display score 0 and appear at bottom                |
| **Preconditions**   | Mock list with normal result (score 0) and other items                    |
| **Test Steps**      | 1. Render list with normal result at end<br>2. Observe position and score |
| **Test Data**       | Mock items: scores [14, 7, 0]                                             |
| **Expected Result** | Normal result with score 0 displays at bottom of list                     |
| **Priority**        | Medium                                                                    |
| **Test Type**       | UI / Display                                                              |

---

## US3.4 - One-Line Reason and Suggested Step

### TC-FE-3-029: Display Fixed Reason Text (No Custom Wording)

| Field               | Details                                                                          |
| ------------------- | -------------------------------------------------------------------------------- |
| **Test Case ID**    | TC-FE-3-029                                                                      |
| **Test Scenario**   | Verify only FR9 fixed reasons appear; no custom wording outside FR9 list         |
| **Preconditions**   | Mock items with FR9-compliant reasons                                            |
| **Test Steps**      | 1. Render items with various reasons<br>2. Verify all reasons match FR9 table    |
| **Test Data**       | FR9 reasons only                                                                 |
| **Expected Result** | All displayed reasons exactly match FR9 fixed list; no variations or custom text |
| **Priority**        | High                                                                             |
| **Test Type**       | Display / Compliance                                                             |

### TC-FE-3-030: Display "Missing Information" Reason

| Field               | Details                                                                        |
| ------------------- | ------------------------------------------------------------------------------ |
| **Test Case ID**    | TC-FE-3-030                                                                    |
| **Test Scenario**   | Verify missing information reason displays with specific fields                |
| **Preconditions**   | Mock item with missing information                                             |
| **Test Steps**      | 1. Render item with reason: "Missing information: value"<br>2. Observe display |
| **Test Data**       | Mock: `{reason: "Missing information: value", step: "Check with lab"}`         |
| **Expected Result** | Reason "Missing information: value" displays; step "Check with lab" displays   |
| **Priority**        | High                                                                           |
| **Test Type**       | Display                                                                        |

### TC-FE-3-031: Display "Patient Not Reached N Times" Reason

| Field               | Details                                                                         |
| ------------------- | ------------------------------------------------------------------------------- |
| **Test Case ID**    | TC-FE-3-031                                                                     |
| **Test Scenario**   | Verify patient not reached reason displays with count                           |
| **Preconditions**   | Mock item with unanswered calls                                                 |
| **Test Steps**      | 1. Render item with reason: "Patient not reached 2 times"<br>2. Observe display |
| **Test Data**       | Mock: `{reason: "Patient not reached 2 times", step: "Call patient again"}`     |
| **Expected Result** | Reason displays with exact count; step "Call patient again" displays            |
| **Priority**        | High                                                                            |
| **Test Type**       | Display                                                                         |

### TC-FE-3-032: Display "Abnormal Result, Retest Ordered" Reason

| Field               | Details                                                                             |
| ------------------- | ----------------------------------------------------------------------------------- |
| **Test Case ID**    | TC-FE-3-032                                                                         |
| **Test Scenario**   | Verify abnormal result with retest ordered reason and step                          |
| **Preconditions**   | Mock item with retest ordered flag                                                  |
| **Test Steps**      | 1. Render item with reason: "Abnormal result, retest ordered"<br>2. Observe step    |
| **Test Data**       | Mock: `{reason: "Abnormal result, retest ordered", step: "Call patient to rebook"}` |
| **Expected Result** | Reason and step display correctly                                                   |
| **Priority**        | High                                                                                |
| **Test Type**       | Display                                                                             |

### TC-FE-3-033: Display Suggested Step Prominently

| Field               | Details                                                                      |
| ------------------- | ---------------------------------------------------------------------------- |
| **Test Case ID**    | TC-FE-3-033                                                                  |
| **Test Scenario**   | Verify suggested step is visually distinct from reason                       |
| **Preconditions**   | Mock items with reason and step                                              |
| **Test Steps**      | 1. Render items<br>2. Observe visual distinction between reason and step     |
| **Test Data**       | Various items                                                                |
| **Expected Result** | Step is visually distinct (different color, icon, or formatting) from reason |
| **Priority**        | Medium                                                                       |
| **Test Type**       | UI / UX                                                                      |

### TC-FE-3-034: Display Step "Ask Clinician"

| Field               | Details                                                                           |
| ------------------- | --------------------------------------------------------------------------------- |
| **Test Case ID**    | TC-FE-3-034                                                                       |
| **Test Scenario**   | Verify "Ask clinician" step displays for abnormal/borderline with no follow-up    |
| **Preconditions**   | Mock item with no follow-up recorded                                              |
| **Test Steps**      | 1. Render item with step: "Ask clinician"<br>2. Observe display                   |
| **Test Data**       | Mock: `{reason: "Abnormal result, no follow-up recorded", step: "Ask clinician"}` |
| **Expected Result** | Step "Ask clinician" displays clearly                                             |
| **Priority**        | High                                                                              |
| **Test Type**       | Display                                                                           |

### TC-FE-3-035: Display Step "Mark No Action Needed"

| Field               | Details                                                          |
| ------------------- | ---------------------------------------------------------------- |
| **Test Case ID**    | TC-FE-3-035                                                      |
| **Test Scenario**   | Verify "Mark No Action Needed" step displays for normal results  |
| **Preconditions**   | Mock normal result                                               |
| **Test Steps**      | 1. Render normal result<br>2. Observe step                       |
| **Test Data**       | Mock: `{reason: "Normal result", step: "Mark No Action Needed"}` |
| **Expected Result** | Step "Mark No Action Needed" displays                            |
| **Priority**        | High                                                             |
| **Test Type**       | Display                                                          |

### TC-FE-3-036: Display Step "Rebook Test"

| Field               | Details                                                           |
| ------------------- | ----------------------------------------------------------------- |
| **Test Case ID**    | TC-FE-3-036                                                       |
| **Test Scenario**   | Verify "Rebook test" step displays for result overdue             |
| **Preconditions**   | Mock item with result overdue                                     |
| **Test Steps**      | 1. Render item with step: "Rebook test"<br>2. Observe display     |
| **Test Data**       | Mock: `{reason: "Result overdue by 2 days", step: "Rebook test"}` |
| **Expected Result** | Step "Rebook test" displays                                       |
| **Priority**        | High                                                              |
| **Test Type**       | Display                                                           |

---

## US3.5 - Filter by Clinician

### TC-FE-3-037: Display Clinician Filter Dropdown

| Field               | Details                                                                 |
| ------------------- | ----------------------------------------------------------------------- |
| **Test Case ID**    | TC-FE-3-037                                                             |
| **Test Scenario**   | Verify clinician filter dropdown is visible at top of worklist          |
| **Preconditions**   | User is on worklist page                                                |
| **Test Steps**      | 1. Observe top of worklist page<br>2. Look for clinician filter control |
| **Test Data**       | None                                                                    |
| **Expected Result** | Clinician filter dropdown or select is visible and accessible           |
| **Priority**        | High                                                                    |
| **Test Type**       | UI                                                                      |

### TC-FE-3-038: Display "All" Option in Clinician Filter

| Field               | Details                                                  |
| ------------------- | -------------------------------------------------------- |
| **Test Case ID**    | TC-FE-3-038                                              |
| **Test Scenario**   | Verify "All" option is available and selected by default |
| **Preconditions**   | Clinician filter is displayed                            |
| **Test Steps**      | 1. Click clinician filter dropdown<br>2. Observe options |
| **Test Data**       | None                                                     |
| **Expected Result** | "All" option is first in list and selected by default    |
| **Priority**        | High                                                     |
| **Test Type**       | UI / Functional                                          |

### TC-FE-3-039: Display List of Unique Clinicians

| Field               | Details                                                                                                       |
| ------------------- | ------------------------------------------------------------------------------------------------------------- |
| **Test Case ID**    | TC-FE-3-039                                                                                                   |
| **Test Scenario**   | Verify clinician filter dropdown lists all unique clinicians from results                                     |
| **Preconditions**   | Mock worklist data has 4 unique clinicians                                                                    |
| **Test Steps**      | 1. Render worklist with clinicians: Dr A, Dr B, Dr C, Dr D<br>2. Click clinician filter<br>3. Observe options |
| **Test Data**       | Mock data with 4 clinicians                                                                                   |
| **Expected Result** | Dropdown shows: "All", "Dr A", "Dr B", "Dr C", "Dr D"                                                         |
| **Priority**        | High                                                                                                          |
| **Test Type**       | UI / Functional                                                                                               |

### TC-FE-3-040: Select Specific Clinician from Dropdown

| Field               | Details                                                        |
| ------------------- | -------------------------------------------------------------- |
| **Test Case ID**    | TC-FE-3-040                                                    |
| **Test Scenario**   | Verify selecting a clinician updates the filter selection      |
| **Preconditions**   | Clinician filter dropdown is open                              |
| **Test Steps**      | 1. Click "Dr B" from dropdown<br>2. Observe selected value     |
| **Test Data**       | None                                                           |
| **Expected Result** | Dropdown closes; "Dr B" is now displayed as selected clinician |
| **Priority**        | High                                                           |
| **Test Type**       | UI / Functional                                                |

### TC-FE-3-041: Display Filtered Results for Selected Clinician

| Field               | Details                                                                     |
| ------------------- | --------------------------------------------------------------------------- |
| **Test Case ID**    | TC-FE-3-041                                                                 |
| **Test Scenario**   | Verify selecting clinician filters list to show only that clinician's items |
| **Preconditions**   | Mock data: Dr A has 3 items, Dr B has 2 items, Dr C has 1 item              |
| **Test Steps**      | 1. Select "Dr B" from filter<br>2. Observe displayed items                  |
| **Test Data**       | Mock data with clinician assignments                                        |
| **Expected Result** | Only Dr B's 2 items display; other clinicians' items are hidden             |
| **Priority**        | High                                                                        |
| **Test Type**       | UI / Functional                                                             |

### TC-FE-3-042: Display "No Open Items for [Clinician]" Empty State

| Field               | Details                                                              |
| ------------------- | -------------------------------------------------------------------- |
| **Test Case ID**    | TC-FE-3-042                                                          |
| **Test Scenario**   | Verify empty state message when selected clinician has no open items |
| **Preconditions**   | Mock data: Dr D has zero open items                                  |
| **Test Steps**      | 1. Select "Dr D" from filter<br>2. Observe empty state               |
| **Test Data**       | Mock: Dr D has no items                                              |
| **Expected Result** | Empty state displays: "No open items for Dr D."                      |
| **Priority**        | High                                                                 |
| **Test Type**       | UI / Display                                                         |

### TC-FE-3-043: Display "No Results Loaded Yet" Empty State

| Field               | Details                                                                      |
| ------------------- | ---------------------------------------------------------------------------- |
| **Test Case ID**    | TC-FE-3-043                                                                  |
| **Test Scenario**   | Verify empty state when no results are loaded at all                         |
| **Preconditions**   | No data has been loaded (fresh state)                                        |
| **Test Steps**      | 1. Navigate to worklist before loading any results<br>2. Observe empty state |
| **Test Data**       | None                                                                         |
| **Expected Result** | Empty state displays: "No results loaded yet." with link to Load page        |
| **Priority**        | High                                                                         |
| **Test Type**       | UI / Display                                                                 |

### TC-FE-3-044: Link to Load Page from Empty State

| Field               | Details                                               |
| ------------------- | ----------------------------------------------------- |
| **Test Case ID**    | TC-FE-3-044                                           |
| **Test Scenario**   | Verify empty state includes working link to Load page |
| **Preconditions**   | "No results loaded yet" empty state is displayed      |
| **Test Steps**      | 1. Click link to Load page<br>2. Observe navigation   |
| **Test Data**       | None                                                  |
| **Expected Result** | Navigation to Load page succeeds                      |
| **Priority**        | Medium                                                |
| **Test Type**       | Functional                                            |

### TC-FE-3-045: Clinician Filter Keyboard Navigation

| Field               | Details                                                                                                                                            |
| ------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Test Case ID**    | TC-FE-3-045                                                                                                                                        |
| **Test Scenario**   | Verify clinician filter is accessible via keyboard                                                                                                 |
| **Preconditions**   | User is on worklist page                                                                                                                           |
| **Test Steps**      | 1. Use Tab to navigate to clinician filter<br>2. Press Enter or Space to open<br>3. Use arrow keys to navigate options<br>4. Press Enter to select |
| **Test Data**       | None                                                                                                                                               |
| **Expected Result** | Clinician filter is fully keyboard accessible; can open, navigate, and select via keyboard                                                         |
| **Priority**        | Medium                                                                                                                                             |
| **Test Type**       | Accessibility                                                                                                                                      |

### TC-FE-3-046: Clinician Filter Screen Reader Label

| Field               | Details                                                                         |
| ------------------- | ------------------------------------------------------------------------------- |
| **Test Case ID**    | TC-FE-3-046                                                                     |
| **Test Scenario**   | Verify clinician filter has accessible label for screen readers                 |
| **Preconditions**   | Screen reader is active                                                         |
| **Test Steps**      | 1. Navigate to clinician filter with screen reader<br>2. Listen to announcement |
| **Test Data**       | None                                                                            |
| **Expected Result** | Screen reader announces "Filter by clinician" or similar clear label            |
| **Priority**        | Medium                                                                          |
| **Test Type**       | Accessibility                                                                   |

---

## US3.6 - Works on Phone, Tablet and Laptop

### TC-FE-3-047: Mobile Layout (360px) - Card View

| Field               | Details                                                                                                                  |
| ------------------- | ------------------------------------------------------------------------------------------------------------------------ |
| **Test Case ID**    | TC-FE-3-047                                                                                                              |
| **Test Scenario**   | Verify worklist displays as cards on 360px viewport with no horizontal scrolling                                         |
| **Preconditions**   | Browser viewport set to 360px width                                                                                      |
| **Test Steps**      | 1. Resize viewport to 360px × 640px<br>2. Navigate to worklist<br>3. Observe layout<br>4. Check for horizontal scrolling |
| **Test Data**       | Mock worklist with 5 items                                                                                               |
| **Expected Result** | Worklist displays as vertical cards; each card shows all info; no horizontal scrolling                                   |
| **Priority**        | High                                                                                                                     |
| **Test Type**       | Responsive                                                                                                               |

### TC-FE-3-048: Mobile Layout - Mark Buttons Visible on Card

| Field               | Details                                                                                    |
| ------------------- | ------------------------------------------------------------------------------------------ |
| **Test Case ID**    | TC-FE-3-048                                                                                |
| **Test Scenario**   | Verify all 4 mark buttons are visible on each mobile card                                  |
| **Preconditions**   | Browser viewport set to 360px width                                                        |
| **Test Steps**      | 1. Render worklist in mobile view<br>2. Observe each card<br>3. Count visible mark buttons |
| **Test Data**       | Mock worklist items                                                                        |
| **Expected Result** | Each card displays all 4 mark buttons (arranged vertically or in grid); all are tappable   |
| **Priority**        | High                                                                                       |
| **Test Type**       | Responsive / UI                                                                            |

### TC-FE-3-049: Mobile Layout - Band Chip Visible

| Field               | Details                                                                     |
| ------------------- | --------------------------------------------------------------------------- |
| **Test Case ID**    | TC-FE-3-049                                                                 |
| **Test Scenario**   | Verify band chip is visible and readable on mobile cards                    |
| **Preconditions**   | Browser viewport set to 360px width                                         |
| **Test Steps**      | 1. Render items with bands in mobile view<br>2. Observe band chips          |
| **Test Data**       | Mock items with Normal, Borderline, Abnormal bands                          |
| **Expected Result** | Band chips display clearly with correct colors and labels; text is readable |
| **Priority**        | High                                                                        |
| **Test Type**       | Responsive                                                                  |

### TC-FE-3-050: Mobile Layout - Clinician Filter Usable

| Field               | Details                                                                                                              |
| ------------------- | -------------------------------------------------------------------------------------------------------------------- |
| **Test Case ID**    | TC-FE-3-050                                                                                                          |
| **Test Scenario**   | Verify clinician filter dropdown is usable on mobile viewport                                                        |
| **Preconditions**   | Browser viewport set to 360px width                                                                                  |
| **Test Steps**      | 1. Navigate to worklist in mobile view<br>2. Tap clinician filter<br>3. Select an option<br>4. Verify filter applies |
| **Test Data**       | None                                                                                                                 |
| **Expected Result** | Clinician filter is tappable, opens cleanly, and applies selection without layout issues                             |
| **Priority**        | High                                                                                                                 |
| **Test Type**       | Responsive / Functional                                                                                              |

### TC-FE-3-051: Mobile Layout - "Why This Rank" Expandable Works

| Field               | Details                                                                                                                   |
| ------------------- | ------------------------------------------------------------------------------------------------------------------------- |
| **Test Case ID**    | TC-FE-3-051                                                                                                               |
| **Test Scenario**   | Verify "Why this rank" expandable works on mobile                                                                         |
| **Preconditions**   | Browser viewport set to 360px width                                                                                       |
| **Test Steps**      | 1. Render worklist in mobile view<br>2. Tap "Why this rank" on a card<br>3. Observe expansion<br>4. Tap again to collapse |
| **Test Data**       | None                                                                                                                      |
| **Expected Result** | Expandable opens and closes smoothly; score breakdown is readable                                                         |
| **Priority**        | Medium                                                                                                                    |
| **Test Type**       | Responsive / Functional                                                                                                   |

### TC-FE-3-052: Tablet Layout (768px) - Table View

| Field               | Details                                                                                                                   |
| ------------------- | ------------------------------------------------------------------------------------------------------------------------- |
| **Test Case ID**    | TC-FE-3-052                                                                                                               |
| **Test Scenario**   | Verify worklist displays as table on 768px viewport with no horizontal scrolling                                          |
| **Preconditions**   | Browser viewport set to 768px width                                                                                       |
| **Test Steps**      | 1. Resize viewport to 768px × 1024px<br>2. Navigate to worklist<br>3. Observe layout<br>4. Check for horizontal scrolling |
| **Test Data**       | Mock worklist with 5 items                                                                                                |
| **Expected Result** | Worklist displays as table with rows; all columns fit; no horizontal scrolling                                            |
| **Priority**        | High                                                                                                                      |
| **Test Type**       | Responsive                                                                                                                |

### TC-FE-3-053: Tablet Layout - Mark Buttons Horizontal

| Field               | Details                                                                  |
| ------------------- | ------------------------------------------------------------------------ |
| **Test Case ID**    | TC-FE-3-053                                                              |
| **Test Scenario**   | Verify mark buttons are arranged horizontally on tablet view             |
| **Preconditions**   | Browser viewport set to 768px width                                      |
| **Test Steps**      | 1. Render worklist in tablet view<br>2. Observe mark buttons on each row |
| **Test Data**       | Mock worklist items                                                      |
| **Expected Result** | Mark buttons are arranged horizontally on each row; all 4 are visible    |
| **Priority**        | High                                                                     |
| **Test Type**       | Responsive / UI                                                          |

### TC-FE-3-054: Tablet Layout - All Columns Visible

| Field               | Details                                                                                             |
| ------------------- | --------------------------------------------------------------------------------------------------- |
| **Test Case ID**    | TC-FE-3-054                                                                                         |
| **Test Scenario**   | Verify all important columns are visible on tablet table layout                                     |
| **Preconditions**   | Browser viewport set to 768px width                                                                 |
| **Test Steps**      | 1. Render worklist in tablet view<br>2. Observe table columns                                       |
| **Test Data**       | None                                                                                                |
| **Expected Result** | Table shows: patient ID, test type, value, band, reason, step, marks (or similar essential columns) |
| **Priority**        | Medium                                                                                              |
| **Test Type**       | Responsive                                                                                          |

### TC-FE-3-055: Laptop Layout (1280px) - Full Table

| Field               | Details                                                                                                                   |
| ------------------- | ------------------------------------------------------------------------------------------------------------------------- |
| **Test Case ID**    | TC-FE-3-055                                                                                                               |
| **Test Scenario**   | Verify full table layout displays on 1280px viewport with no horizontal scrolling                                         |
| **Preconditions**   | Browser viewport set to 1280px width                                                                                      |
| **Test Steps**      | 1. Resize viewport to 1280px × 800px<br>2. Navigate to worklist<br>3. Observe layout<br>4. Check for horizontal scrolling |
| **Test Data**       | Mock worklist with 10 items                                                                                               |
| **Expected Result** | Full table layout displays; all columns visible; no horizontal scrolling                                                  |
| **Priority**        | High                                                                                                                      |
| **Test Type**       | Responsive                                                                                                                |

### TC-FE-3-056: Laptop Layout - All Columns and Details Visible

| Field               | Details                                                                                                             |
| ------------------- | ------------------------------------------------------------------------------------------------------------------- |
| **Test Case ID**    | TC-FE-3-056                                                                                                         |
| **Test Scenario**   | Verify all columns and details are visible on laptop layout                                                         |
| **Preconditions**   | Browser viewport set to 1280px width                                                                                |
| **Test Steps**      | 1. Render worklist in laptop view<br>2. Observe all columns                                                         |
| **Test Data**       | None                                                                                                                |
| **Expected Result** | Table shows all columns: patient ID, test type, value, band, lab range, reason, step, score, marks, "Why this rank" |
| **Priority**        | Medium                                                                                                              |
| **Test Type**       | Responsive                                                                                                          |

### TC-FE-3-057: Laptop Layout - Mark Buttons in Action Column

| Field               | Details                                                                               |
| ------------------- | ------------------------------------------------------------------------------------- |
| **Test Case ID**    | TC-FE-3-057                                                                           |
| **Test Scenario**   | Verify mark buttons are arranged in action column on laptop layout                    |
| **Preconditions**   | Browser viewport set to 1280px width                                                  |
| **Test Steps**      | 1. Render worklist in laptop view<br>2. Observe mark buttons placement                |
| **Test Data**       | None                                                                                  |
| **Expected Result** | Mark buttons are in a dedicated action column (right side); all 4 visible and aligned |
| **Priority**        | High                                                                                  |
| **Test Type**       | Responsive / UI                                                                       |

### TC-FE-3-058: Responsive Breakpoint Transition (360px to 768px)

| Field               | Details                                                                                   |
| ------------------- | ----------------------------------------------------------------------------------------- |
| **Test Case ID**    | TC-FE-3-058                                                                               |
| **Test Scenario**   | Verify smooth layout transition from mobile to tablet viewport                            |
| **Preconditions**   | Browser viewport starts at 360px                                                          |
| **Test Steps**      | 1. Start at 360px<br>2. Gradually resize to 768px<br>3. Observe layout transition         |
| **Test Data**       | None                                                                                      |
| **Expected Result** | Layout transitions smoothly from cards to table at defined breakpoint; no layout breaking |
| **Priority**        | Medium                                                                                    |
| **Test Type**       | Responsive                                                                                |

### TC-FE-3-059: Responsive Breakpoint Transition (768px to 1280px)

| Field               | Details                                                                         |
| ------------------- | ------------------------------------------------------------------------------- |
| **Test Case ID**    | TC-FE-3-059                                                                     |
| **Test Scenario**   | Verify smooth layout transition from tablet to laptop viewport                  |
| **Preconditions**   | Browser viewport starts at 768px                                                |
| **Test Steps**      | 1. Start at 768px<br>2. Gradually resize to 1280px<br>3. Observe layout changes |
| **Test Data**       | None                                                                            |
| **Expected Result** | Layout expands to show additional columns as space allows; no layout breaking   |
| **Priority**        | Medium                                                                          |
| **Test Type**       | Responsive                                                                      |

### TC-FE-3-060: Touch Target Size on Mobile (Min 44x44px)

| Field               | Details                                                                                     |
| ------------------- | ------------------------------------------------------------------------------------------- |
| **Test Case ID**    | TC-FE-3-060                                                                                 |
| **Test Scenario**   | Verify all interactive elements on mobile meet minimum touch target size                    |
| **Preconditions**   | Browser viewport set to 360px width                                                         |
| **Test Steps**      | 1. Inspect touch targets: mark buttons, "Why this rank", filter dropdown<br>2. Measure size |
| **Test Data**       | None                                                                                        |
| **Expected Result** | All interactive elements are at least 44×44 pixels (WCAG guideline)                         |
| **Priority**        | Medium                                                                                      |
| **Test Type**       | Accessibility / Responsive                                                                  |

### TC-FE-3-061: Browser Compatibility - Chrome (All Viewports)

| Field               | Details                                                                                   |
| ------------------- | ----------------------------------------------------------------------------------------- |
| **Test Case ID**    | TC-FE-3-061                                                                               |
| **Test Scenario**   | Verify responsive layouts work in current Chrome across all viewports                     |
| **Preconditions**   | Current version of Chrome browser                                                         |
| **Test Steps**      | 1. Open in Chrome<br>2. Test 360px, 768px, 1280px viewports<br>3. Verify no layout issues |
| **Test Data**       | None                                                                                      |
| **Expected Result** | All layouts display correctly in Chrome; no console errors; no visual issues              |
| **Priority**        | High                                                                                      |
| **Test Type**       | Compatibility                                                                             |

### TC-FE-3-062: Browser Compatibility - Safari (All Viewports)

| Field               | Details                                                                                   |
| ------------------- | ----------------------------------------------------------------------------------------- |
| **Test Case ID**    | TC-FE-3-062                                                                               |
| **Test Scenario**   | Verify responsive layouts work in current Safari across all viewports                     |
| **Preconditions**   | Current version of Safari browser                                                         |
| **Test Steps**      | 1. Open in Safari<br>2. Test 360px, 768px, 1280px viewports<br>3. Verify no layout issues |
| **Test Data**       | None                                                                                      |
| **Expected Result** | All layouts display correctly in Safari; no console errors; no visual issues              |
| **Priority**        | High                                                                                      |
| **Test Type**       | Compatibility                                                                             |

### TC-FE-3-063: Browser Compatibility - Edge (All Viewports)

| Field               | Details                                                                                 |
| ------------------- | --------------------------------------------------------------------------------------- |
| **Test Case ID**    | TC-FE-3-063                                                                             |
| **Test Scenario**   | Verify responsive layouts work in current Edge across all viewports                     |
| **Preconditions**   | Current version of Edge browser                                                         |
| **Test Steps**      | 1. Open in Edge<br>2. Test 360px, 768px, 1280px viewports<br>3. Verify no layout issues |
| **Test Data**       | None                                                                                    |
| **Expected Result** | All layouts display correctly in Edge; no console errors; no visual issues              |
| **Priority**        | High                                                                                    |
| **Test Type**       | Compatibility                                                                           |

### TC-FE-3-064: Portrait vs Landscape on Mobile

| Field               | Details                                                                                                                |
| ------------------- | ---------------------------------------------------------------------------------------------------------------------- |
| **Test Case ID**    | TC-FE-3-064                                                                                                            |
| **Test Scenario**   | Verify layout adapts correctly when rotating mobile device                                                             |
| **Preconditions**   | Mobile device or viewport at 360px                                                                                     |
| **Test Steps**      | 1. View worklist in portrait (360px × 640px)<br>2. Rotate to landscape (640px × 360px)<br>3. Observe layout adaptation |
| **Test Data**       | None                                                                                                                   |
| **Expected Result** | Layout adapts appropriately; remains usable in both orientations; no horizontal scrolling in landscape                 |
| **Priority**        | Medium                                                                                                                 |
| **Test Type**       | Responsive                                                                                                             |

### TC-FE-3-065: Zoom Level 200% (Accessibility)

| Field               | Details                                                                                                                             |
| ------------------- | ----------------------------------------------------------------------------------------------------------------------------------- |
| **Test Case ID**    | TC-FE-3-065                                                                                                                         |
| **Test Scenario**   | Verify worklist remains usable at 200% browser zoom (WCAG requirement)                                                              |
| **Preconditions**   | Browser viewport at 1280px                                                                                                          |
| **Test Steps**      | 1. Set browser zoom to 200%<br>2. Navigate to worklist<br>3. Verify all content is accessible and usable                            |
| **Test Data**       | None                                                                                                                                |
| **Expected Result** | All content remains readable and functional at 200% zoom; horizontal scrolling is acceptable; no content is cut off or inaccessible |
| **Priority**        | Medium                                                                                                                              |
| **Test Type**       | Accessibility                                                                                                                       |

---

## Cross-Cutting Frontend Tests

### TC-FE-3-066: Console Error Check

| Field               | Details                                                                                              |
| ------------------- | ---------------------------------------------------------------------------------------------------- |
| **Test Case ID**    | TC-FE-3-066                                                                                          |
| **Test Scenario**   | Verify no console errors during normal worklist usage                                                |
| **Preconditions**   | Browser console is open                                                                              |
| **Test Steps**      | 1. Navigate to worklist<br>2. Filter by clinician<br>3. Expand "Why this rank"<br>4. Observe console |
| **Test Data**       | None                                                                                                 |
| **Expected Result** | No JavaScript errors or warnings in console                                                          |
| **Priority**        | High                                                                                                 |
| **Test Type**       | Functional                                                                                           |

### TC-FE-3-067: Screen Reader Announcement for Filter Change

| Field               | Details                                                                              |
| ------------------- | ------------------------------------------------------------------------------------ |
| **Test Case ID**    | TC-FE-3-067                                                                          |
| **Test Scenario**   | Verify screen reader announces when filter is applied                                |
| **Preconditions**   | Screen reader is active                                                              |
| **Test Steps**      | 1. Select a clinician from filter<br>2. Listen for screen reader announcement        |
| **Test Data**       | None                                                                                 |
| **Expected Result** | Screen reader announces "Showing results for Dr B" or similar (via ARIA live region) |
| **Priority**        | Medium                                                                               |
| **Test Type**       | Accessibility                                                                        |

### TC-FE-3-068: Keyboard Navigation Through Worklist Items

| Field               | Details                                                                                                                  |
| ------------------- | ------------------------------------------------------------------------------------------------------------------------ |
| **Test Case ID**    | TC-FE-3-068                                                                                                              |
| **Test Scenario**   | Verify user can navigate through worklist items via keyboard                                                             |
| **Preconditions**   | Worklist is displayed with multiple items                                                                                |
| **Test Steps**      | 1. Use Tab key to navigate through items<br>2. Verify focus moves to interactive elements: mark buttons, "Why this rank" |
| **Test Data**       | None                                                                                                                     |
| **Expected Result** | Tab navigation moves focus through all interactive elements in logical order                                             |
| **Priority**        | High                                                                                                                     |
| **Test Type**       | Accessibility                                                                                                            |

### TC-FE-3-069: Focus Visible Indicator

| Field               | Details                                                                                           |
| ------------------- | ------------------------------------------------------------------------------------------------- |
| **Test Case ID**    | TC-FE-3-069                                                                                       |
| **Test Scenario**   | Verify keyboard focus indicator is clearly visible on all interactive elements                    |
| **Preconditions**   | User navigates via keyboard                                                                       |
| **Test Steps**      | 1. Use Tab to navigate through worklist<br>2. Observe focus indicator on each interactive element |
| **Test Data**       | None                                                                                              |
| **Expected Result** | Clear focus indicator (outline or highlight) is visible on all focused elements; meets WCAG 2.4.7 |
| **Priority**        | Medium                                                                                            |
| **Test Type**       | Accessibility                                                                                     |

### TC-FE-3-070: Color Not Only Differentiator for Band

| Field               | Details                                                                                                                        |
| ------------------- | ------------------------------------------------------------------------------------------------------------------------------ |
| **Test Case ID**    | TC-FE-3-070                                                                                                                    |
| **Test Scenario**   | Verify band chips use text label in addition to color (not color alone)                                                        |
| **Preconditions**   | Worklist displays items with bands                                                                                             |
| **Test Steps**      | 1. Observe band chips<br>2. Verify text label is present on each chip                                                          |
| **Test Data**       | None                                                                                                                           |
| **Expected Result** | Each band chip displays text label ("Normal", "Borderline", "Abnormal") in addition to color; passes WCAG 1.4.1 (Use of Color) |
| **Priority**        | High                                                                                                                           |
| **Test Type**       | Accessibility                                                                                                                  |

### TC-FE-3-071: Empty State Link Keyboard Accessible

| Field               | Details                                                                              |
| ------------------- | ------------------------------------------------------------------------------------ |
| **Test Case ID**    | TC-FE-3-071                                                                          |
| **Test Scenario**   | Verify link to Load page in empty state is keyboard accessible                       |
| **Preconditions**   | "No results loaded yet" empty state is displayed                                     |
| **Test Steps**      | 1. Use Tab to navigate to link<br>2. Press Enter to activate<br>3. Verify navigation |
| **Test Data**       | None                                                                                 |
| **Expected Result** | Link is keyboard focusable and activates with Enter key                              |
| **Priority**        | Medium                                                                               |
| **Test Type**       | Accessibility                                                                        |

### TC-FE-3-072: Performance - Large Worklist Rendering (100 Items)

| Field               | Details                                                                 |
| ------------------- | ----------------------------------------------------------------------- |
| **Test Case ID**    | TC-FE-3-072                                                             |
| **Test Scenario**   | Verify worklist renders quickly with 100 items                          |
| **Preconditions**   | Mock data with 100 items                                                |
| **Test Steps**      | 1. Measure time to render 100 items<br>2. Observe scrolling performance |
| **Test Data**       | Mock 100 items                                                          |
| **Expected Result** | Initial render completes in under 1 second; scrolling is smooth (60fps) |
| **Priority**        | Medium                                                                  |
| **Test Type**       | Performance                                                             |

### TC-FE-3-073: Performance - Filtering Large Worklist

| Field               | Details                                                            |
| ------------------- | ------------------------------------------------------------------ |
| **Test Case ID**    | TC-FE-3-073                                                        |
| **Test Scenario**   | Verify filtering 100 items is instantaneous                        |
| **Preconditions**   | Worklist with 100 items is displayed                               |
| **Test Steps**      | 1. Select a clinician filter<br>2. Measure time for list to update |
| **Test Data**       | Mock 100 items                                                     |
| **Expected Result** | Filter applies in under 100ms; no noticeable lag                   |
| **Priority**        | Medium                                                             |
| **Test Type**       | Performance                                                        |

### TC-FE-3-074: Long Patient ID Display

| Field               | Details                                                                                           |
| ------------------- | ------------------------------------------------------------------------------------------------- |
| **Test Case ID**    | TC-FE-3-074                                                                                       |
| **Test Scenario**   | Verify long patient ID displays without breaking layout                                           |
| **Preconditions**   | Mock item with long patient ID                                                                    |
| **Test Steps**      | 1. Render item with patient ID: "PATIENT-ID-123456789"<br>2. Observe display across all viewports |
| **Test Data**       | Mock: `{patientId: "PATIENT-ID-123456789"}`                                                       |
| **Expected Result** | Long patient ID wraps or truncates appropriately; does not break layout                           |
| **Priority**        | Low                                                                                               |
| **Test Type**       | UI / Edge Case                                                                                    |

### TC-FE-3-075: Long Reason Text Display

| Field               | Details                                                                                                                   |
| ------------------- | ------------------------------------------------------------------------------------------------------------------------- |
| **Test Case ID**    | TC-FE-3-075                                                                                                               |
| **Test Scenario**   | Verify long reason text (e.g., with multiple conditions) displays clearly                                                 |
| **Preconditions**   | Mock item with long reason                                                                                                |
| **Test Steps**      | 1. Render item with reason: "Missing information: value, date_ordered; Patient not reached 3 times"<br>2. Observe display |
| **Test Data**       | Mock with long reason                                                                                                     |
| **Expected Result** | Long reason wraps onto multiple lines if needed; remains readable                                                         |
| **Priority**        | Low                                                                                                                       |
| **Test Type**       | UI / Display                                                                                                              |

---

## Summary Statistics

- **Total Frontend Test Cases**: 75
- **High Priority**: 50
- **Medium Priority**: 20
- **Low Priority**: 5
- **Coverage Areas**:
  - Band Display: 9 test cases
  - Open Items Display: 11 test cases
  - Ranking Display: 8 test cases
  - Reason & Step Display: 8 test cases
  - Clinician Filter: 10 test cases
  - Responsive Layouts: 18 test cases
  - Accessibility: 11 test cases

---

## Test Execution Notes

### Prerequisites

- Component testing framework (React Testing Library or similar)
- Mock data generators for worklist items
- Browser dev tools for responsive testing
- Screen reader for accessibility testing (NVDA, JAWS, or VoiceOver)

### Test Data Location

- Mock worklist data should be in: `/tests/mock-data/epic3/`
- Include: various band types, reason/step combinations, clinician assignments
- Include: edge cases (long text, missing fields, empty states)

### Automation Recommendations

- **High priority** test cases should be automated first
- Use React Testing Library for component tests
- Use Storybook for visual regression testing of responsive layouts
- Group tests by US for parallel execution

### Manual Testing Focus

- Responsive layouts across actual devices
- Cross-browser compatibility on physical devices
- Screen reader testing
- Touch interaction on actual mobile devices
