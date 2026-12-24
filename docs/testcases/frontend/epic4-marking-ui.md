# Epic 4: Mark and Undo - Frontend Test Cases

## Test Coverage Summary

This document contains **frontend-only** test cases for Epic 4: Mark and Undo. These tests focus on UI components, client-side interactions, display logic, and user interactions that do not require backend integration.

For end-to-end integration tests that require both frontend and backend repos running, see `epic4-marking.md` in the integration folder.

---

## US4.1 - Mark an Item Done

### TC-FE-4-001: Display Four Mark Buttons on Each Worklist Row

| Field               | Details                                                                                              |
| ------------------- | ---------------------------------------------------------------------------------------------------- |
| **Test Case ID**    | TC-FE-4-001                                                                                          |
| **Test Scenario**   | Verify each worklist row displays four mark buttons                                                  |
| **Preconditions**   | Worklist has at least one open item                                                                  |
| **Test Steps**      | 1. Navigate to Open tab<br>2. Observe each worklist row<br>3. Verify four mark buttons are displayed |
| **Test Data**       | Mock worklist item                                                                                   |
| **Expected Result** | Each row displays 4 buttons: "No Action Needed", "Booked", "Contacted", "No response"                |
| **Priority**        | High                                                                                                 |
| **Test Type**       | UI                                                                                                   |

### TC-FE-4-002: Mark Button Labels

| Field               | Details                                                                   |
| ------------------- | ------------------------------------------------------------------------- |
| **Test Case ID**    | TC-FE-4-002                                                               |
| **Test Scenario**   | Verify mark buttons have correct labels                                   |
| **Preconditions**   | Worklist row is displayed                                                 |
| **Test Steps**      | 1. Observe mark button labels                                             |
| **Test Data**       | None                                                                      |
| **Expected Result** | Buttons labeled: "No Action Needed", "Booked", "Contacted", "No response" |
| **Priority**        | High                                                                      |
| **Test Type**       | UI                                                                        |

### TC-FE-4-003: Mark Button Styling and Visual Hierarchy

| Field               | Details                                                                                                                                      |
| ------------------- | -------------------------------------------------------------------------------------------------------------------------------------------- |
| **Test Case ID**    | TC-FE-4-003                                                                                                                                  |
| **Test Scenario**   | Verify mark buttons have distinct, accessible styling                                                                                        |
| **Preconditions**   | Worklist row is displayed                                                                                                                    |
| **Test Steps**      | 1. Observe button styling<br>2. Verify color contrast meets accessibility standards<br>3. Verify button size is touch-friendly (min 44x44px) |
| **Test Data**       | None                                                                                                                                         |
| **Expected Result** | Buttons have distinct colors; sufficient contrast; touch-friendly size                                                                       |
| **Priority**        | Medium                                                                                                                                       |
| **Test Type**       | UI / Accessibility                                                                                                                           |

### TC-FE-4-004: Clicking Booked Button Shows Loading State

| Field               | Details                                                                  |
| ------------------- | ------------------------------------------------------------------------ |
| **Test Case ID**    | TC-FE-4-004                                                              |
| **Test Scenario**   | Verify clicking Booked button shows loading indicator                    |
| **Preconditions**   | Mock API will respond after delay                                        |
| **Test Steps**      | 1. Click "Booked" button<br>2. Observe button state during API call      |
| **Test Data**       | Mock delayed API response                                                |
| **Expected Result** | Button shows loading spinner or is disabled; loading indicator displayed |
| **Priority**        | High                                                                     |
| **Test Type**       | UI / UX                                                                  |

### TC-FE-4-005: Clicking Contacted Button Shows Loading State

| Field               | Details                                                  |
| ------------------- | -------------------------------------------------------- |
| **Test Case ID**    | TC-FE-4-005                                              |
| **Test Scenario**   | Verify clicking Contacted button shows loading indicator |
| **Preconditions**   | Mock API will respond after delay                        |
| **Test Steps**      | 1. Click "Contacted" button<br>2. Observe button state   |
| **Test Data**       | Mock delayed response                                    |
| **Expected Result** | Button shows loading state; other buttons disabled       |
| **Priority**        | High                                                     |
| **Test Type**       | UI / UX                                                  |

### TC-FE-4-006: Mark Buttons Disabled During Save

| Field               | Details                                                                                                |
| ------------------- | ------------------------------------------------------------------------------------------------------ |
| **Test Case ID**    | TC-FE-4-006                                                                                            |
| **Test Scenario**   | Verify all mark buttons are disabled while one is saving                                               |
| **Preconditions**   | User clicks a mark button                                                                              |
| **Test Steps**      | 1. Click "Booked" button<br>2. During save, attempt to click other buttons<br>3. Observe button states |
| **Test Data**       | Mock delayed API                                                                                       |
| **Expected Result** | All 4 mark buttons on that row are disabled during save operation                                      |
| **Priority**        | High                                                                                                   |
| **Test Type**       | Functional                                                                                             |

### TC-FE-4-007: Undo Snackbar Appears After Marking

| Field               | Details                                                                                 |
| ------------------- | --------------------------------------------------------------------------------------- |
| **Test Case ID**    | TC-FE-4-007                                                                             |
| **Test Scenario**   | Verify Undo snackbar appears after successful mark                                      |
| **Preconditions**   | Mock API returns successful mark response                                               |
| **Test Steps**      | 1. Click "Booked" button<br>2. Wait for success response<br>3. Observe snackbar display |
| **Test Data**       | Mock success response with mark_id                                                      |
| **Expected Result** | Snackbar appears with message "Marked Booked — Undo"                                    |
| **Priority**        | High                                                                                    |
| **Test Type**       | UI                                                                                      |

### TC-FE-4-008: Undo Snackbar Message for Each Mark Type

| Field               | Details                                                                                                                                                                                                                                                           |
| ------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Test Case ID**    | TC-FE-4-008                                                                                                                                                                                                                                                       |
| **Test Scenario**   | Verify Undo snackbar displays correct message for each mark type                                                                                                                                                                                                  |
| **Preconditions**   | Mock API returns success for each mark type                                                                                                                                                                                                                       |
| **Test Steps**      | 1. Click "No Action Needed" → verify snackbar: "Marked No Action Needed — Undo"<br>2. Click "Booked" → verify: "Marked Booked — Undo"<br>3. Click "Contacted" → verify: "Marked Contacted — Undo"<br>4. Click "No response" → verify: "Marked No response — Undo" |
| **Test Data**       | Mock responses for all mark types                                                                                                                                                                                                                                 |
| **Expected Result** | Snackbar message matches mark type                                                                                                                                                                                                                                |
| **Priority**        | High                                                                                                                                                                                                                                                              |
| **Test Type**       | UI                                                                                                                                                                                                                                                                |

### TC-FE-4-009: Undo Snackbar Auto-Dismiss Timer

| Field               | Details                                                                                      |
| ------------------- | -------------------------------------------------------------------------------------------- |
| **Test Case ID**    | TC-FE-4-009                                                                                  |
| **Test Scenario**   | Verify Undo snackbar auto-dismisses after set time (e.g., 5 seconds)                         |
| **Preconditions**   | Snackbar is displayed                                                                        |
| **Test Steps**      | 1. Mark an item<br>2. Observe snackbar<br>3. Wait 5 seconds<br>4. Verify snackbar disappears |
| **Test Data**       | None                                                                                         |
| **Expected Result** | Snackbar auto-dismisses after 5 seconds                                                      |
| **Priority**        | Medium                                                                                       |
| **Test Type**       | UI / UX                                                                                      |

### TC-FE-4-010: Undo Snackbar Manual Dismiss

| Field               | Details                                                                                                |
| ------------------- | ------------------------------------------------------------------------------------------------------ |
| **Test Case ID**    | TC-FE-4-010                                                                                            |
| **Test Scenario**   | Verify Undo snackbar can be manually dismissed via close button                                        |
| **Preconditions**   | Snackbar is displayed                                                                                  |
| **Test Steps**      | 1. Mark an item<br>2. Click snackbar close/dismiss button<br>3. Verify snackbar disappears immediately |
| **Test Data**       | None                                                                                                   |
| **Expected Result** | Snackbar dismisses immediately on close button click                                                   |
| **Priority**        | Low                                                                                                    |
| **Test Type**       | UI / UX                                                                                                |

### TC-FE-4-011: Undo Button in Snackbar

| Field               | Details                                                                      |
| ------------------- | ---------------------------------------------------------------------------- |
| **Test Case ID**    | TC-FE-4-011                                                                  |
| **Test Scenario**   | Verify Undo snackbar contains Undo button                                    |
| **Preconditions**   | Snackbar is displayed                                                        |
| **Test Steps**      | 1. Mark an item<br>2. Observe snackbar<br>3. Verify "Undo" button is present |
| **Test Data**       | None                                                                         |
| **Expected Result** | Snackbar displays clickable "Undo" button                                    |
| **Priority**        | High                                                                         |
| **Test Type**       | UI                                                                           |

### TC-FE-4-012: Multiple Snackbars Stacking Behavior

| Field               | Details                                                                                                    |
| ------------------- | ---------------------------------------------------------------------------------------------------------- |
| **Test Case ID**    | TC-FE-4-012                                                                                                |
| **Test Scenario**   | Verify multiple mark actions show snackbars appropriately (stacked or replaced)                            |
| **Preconditions**   | Multiple items on worklist                                                                                 |
| **Test Steps**      | 1. Mark first item (Booked)<br>2. Immediately mark second item (Contacted)<br>3. Observe snackbar behavior |
| **Test Data**       | Mock success responses                                                                                     |
| **Expected Result** | Snackbars either stack vertically or new snackbar replaces old one (design decision)                       |
| **Priority**        | Medium                                                                                                     |
| **Test Type**       | UI / UX                                                                                                    |

### TC-FE-4-013: Display "Not saved" Error Message

| Field               | Details                                                                            |
| ------------------- | ---------------------------------------------------------------------------------- |
| **Test Case ID**    | TC-FE-4-013                                                                        |
| **Test Scenario**   | Verify "Not saved — try again" error message displays on failure                   |
| **Preconditions**   | Mock API returns error response (500)                                              |
| **Test Steps**      | 1. Click "Booked" button<br>2. Wait for error response<br>3. Observe error message |
| **Test Data**       | Mock 500 error response                                                            |
| **Expected Result** | Error message "Not saved — try again" is displayed prominently                     |
| **Priority**        | High                                                                               |
| **Test Type**       | Error Handling                                                                     |

### TC-FE-4-014: Item Stays on Open Tab After Save Failure

| Field               | Details                                                                                                                   |
| ------------------- | ------------------------------------------------------------------------------------------------------------------------- |
| **Test Case ID**    | TC-FE-4-014                                                                                                               |
| **Test Scenario**   | Verify item remains on Open tab if save fails                                                                             |
| **Preconditions**   | Mock API returns error                                                                                                    |
| **Test Steps**      | 1. Note item count on Open tab<br>2. Click mark button<br>3. Wait for error<br>4. Verify item still displayed on Open tab |
| **Test Data**       | Mock error response                                                                                                       |
| **Expected Result** | Item remains on Open tab; no visual change except error message                                                           |
| **Priority**        | High                                                                                                                      |
| **Test Type**       | Functional                                                                                                                |

### TC-FE-4-015: Mark Buttons Re-enabled After Error

| Field               | Details                                                               |
| ------------------- | --------------------------------------------------------------------- |
| **Test Case ID**    | TC-FE-4-015                                                           |
| **Test Scenario**   | Verify mark buttons are re-enabled after save failure                 |
| **Preconditions**   | Save fails with error                                                 |
| **Test Steps**      | 1. Click mark button<br>2. Wait for error<br>3. Observe button states |
| **Test Data**       | Mock error response                                                   |
| **Expected Result** | All mark buttons are re-enabled; user can retry                       |
| **Priority**        | High                                                                  |
| **Test Type**       | Functional                                                            |

### TC-FE-4-016: Item Removed from Open Tab After Successful Closing Mark (UI Only)

| Field               | Details                                                                                                                     |
| ------------------- | --------------------------------------------------------------------------------------------------------------------------- |
| **Test Case ID**    | TC-FE-4-016                                                                                                                 |
| **Test Scenario**   | Verify item is visually removed from Open tab after successful closing mark (Booked/Contacted/No Action Needed)             |
| **Preconditions**   | Mock API returns success                                                                                                    |
| **Test Steps**      | 1. Note item on Open tab<br>2. Click "Booked" button<br>3. Wait for success<br>4. Verify item disappears from Open tab list |
| **Test Data**       | Mock success response                                                                                                       |
| **Expected Result** | Item is removed from Open tab display; item count decrements                                                                |
| **Priority**        | High                                                                                                                        |
| **Test Type**       | UI                                                                                                                          |

### TC-FE-4-017: Item Stays on Open Tab After Non-Closing Mark (No response - UI)

| Field               | Details                                                                                    |
| ------------------- | ------------------------------------------------------------------------------------------ |
| **Test Case ID**    | TC-FE-4-017                                                                                |
| **Test Scenario**   | Verify item remains on Open tab after "No response" mark (non-closing)                     |
| **Preconditions**   | Mock API returns success for No response                                                   |
| **Test Steps**      | 1. Click "No response" button<br>2. Wait for success<br>3. Verify item remains on Open tab |
| **Test Data**       | Mock success response                                                                      |
| **Expected Result** | Item stays on Open tab; item count unchanged                                               |
| **Priority**        | High                                                                                       |
| **Test Type**       | UI                                                                                         |

### TC-FE-4-018: Smooth Animation for Item Removal

| Field               | Details                                                    |
| ------------------- | ---------------------------------------------------------- |
| **Test Case ID**    | TC-FE-4-018                                                |
| **Test Scenario**   | Verify item removal from Open tab has smooth animation     |
| **Preconditions**   | Item is marked with closing mark                           |
| **Test Steps**      | 1. Mark item with "Booked"<br>2. Observe removal animation |
| **Test Data**       | None                                                       |
| **Expected Result** | Item fades out or slides out smoothly; no jarring removal  |
| **Priority**        | Low                                                        |
| **Test Type**       | UI / UX                                                    |

### TC-FE-4-019: Double-Click Prevention on Mark Buttons

| Field               | Details                                                                                                                             |
| ------------------- | ----------------------------------------------------------------------------------------------------------------------------------- |
| **Test Case ID**    | TC-FE-4-019                                                                                                                         |
| **Test Scenario**   | Verify rapid double-clicks on mark button only trigger one save                                                                     |
| **Preconditions**   | Worklist item displayed                                                                                                             |
| **Test Steps**      | 1. Rapidly double-click "Booked" button<br>2. Observe API requests in network tab<br>3. Verify only one POST /marks request is sent |
| **Test Data**       | None                                                                                                                                |
| **Expected Result** | Only one mark request is sent; button disables after first click                                                                    |
| **Priority**        | High                                                                                                                                |
| **Test Type**       | Functional                                                                                                                          |

---

## US4.2 - Record a Patient Who Didn't Answer

### TC-FE-4-020: No Response Button on Each Row

| Field               | Details                                                               |
| ------------------- | --------------------------------------------------------------------- |
| **Test Case ID**    | TC-FE-4-020                                                           |
| **Test Scenario**   | Verify "No response" button is displayed on each worklist row         |
| **Preconditions**   | Open tab has items                                                    |
| **Test Steps**      | 1. Observe worklist rows<br>2. Verify "No response" button is present |
| **Test Data**       | None                                                                  |
| **Expected Result** | Each row has "No response" button (4th button)                        |
| **Priority**        | High                                                                  |
| **Test Type**       | UI                                                                    |

### TC-FE-4-021: Clicking No Response Shows Loading State

| Field               | Details                                                              |
| ------------------- | -------------------------------------------------------------------- |
| **Test Case ID**    | TC-FE-4-021                                                          |
| **Test Scenario**   | Verify clicking "No response" shows loading indicator                |
| **Preconditions**   | Mock API will respond after delay                                    |
| **Test Steps**      | 1. Click "No response" button<br>2. Observe button state during save |
| **Test Data**       | Mock delayed response                                                |
| **Expected Result** | Button shows loading state; all buttons disabled                     |
| **Priority**        | High                                                                 |
| **Test Type**       | UI / UX                                                              |

### TC-FE-4-022: No Response Snackbar Message

| Field               | Details                                                              |
| ------------------- | -------------------------------------------------------------------- |
| **Test Case ID**    | TC-FE-4-022                                                          |
| **Test Scenario**   | Verify snackbar displays "Marked No response — Undo"                 |
| **Preconditions**   | Mock API returns success                                             |
| **Test Steps**      | 1. Click "No response"<br>2. Wait for success<br>3. Observe snackbar |
| **Test Data**       | Mock success response                                                |
| **Expected Result** | Snackbar: "Marked No response — Undo"                                |
| **Priority**        | High                                                                 |
| **Test Type**       | UI                                                                   |

### TC-FE-4-023: Item Stays on Open Tab After No Response Mark

| Field               | Details                                                                              |
| ------------------- | ------------------------------------------------------------------------------------ |
| **Test Case ID**    | TC-FE-4-023                                                                          |
| **Test Scenario**   | Verify item remains on Open tab after "No response" mark                             |
| **Preconditions**   | Mock API returns success                                                             |
| **Test Steps**      | 1. Click "No response"<br>2. Wait for success<br>3. Verify item is still on Open tab |
| **Test Data**       | Mock success response                                                                |
| **Expected Result** | Item remains on Open tab; not moved to Done                                          |
| **Priority**        | High                                                                                 |
| **Test Type**       | UI                                                                                   |

### TC-FE-4-024: Reason Text Updates After No Response (Frontend Display)

| Field               | Details                                                                                           |
| ------------------- | ------------------------------------------------------------------------------------------------- |
| **Test Case ID**    | TC-FE-4-024                                                                                       |
| **Test Scenario**   | Verify reason text updates to show "Patient not reached X times" after No response mark           |
| **Preconditions**   | Mock API returns updated worklist with new reason                                                 |
| **Test Steps**      | 1. Mark item with "No response"<br>2. Wait for worklist refresh<br>3. Observe reason text on item |
| **Test Data**       | Mock updated worklist response with reason: "Patient not reached 1 times"                         |
| **Expected Result** | Reason text updates to "Patient not reached 1 times"                                              |
| **Priority**        | High                                                                                              |
| **Test Type**       | UI                                                                                                |

### TC-FE-4-025: Worklist Re-ranking Animation After No Response

| Field               | Details                                                                                          |
| ------------------- | ------------------------------------------------------------------------------------------------ |
| **Test Case ID**    | TC-FE-4-025                                                                                      |
| **Test Scenario**   | Verify worklist re-ranks with smooth animation after No response mark                            |
| **Preconditions**   | Mock worklist returns with updated scores (+2)                                                   |
| **Test Steps**      | 1. Mark item with "No response"<br>2. Observe worklist re-ordering<br>3. Verify smooth animation |
| **Test Data**       | Mock updated worklist with changed order                                                         |
| **Expected Result** | Items re-order smoothly; no jarring jumps                                                        |
| **Priority**        | Medium                                                                                           |
| **Test Type**       | UI / UX                                                                                          |

### TC-FE-4-026: Multiple Items for Same Patient Update Together (Frontend Display)

| Field               | Details                                                                                                  |
| ------------------- | -------------------------------------------------------------------------------------------------------- |
| **Test Case ID**    | TC-FE-4-026                                                                                              |
| **Test Scenario**   | Verify all items for same patient update when one gets "No response" mark                                |
| **Preconditions**   | Mock worklist has 2 items for patient P001                                                               |
| **Test Steps**      | 1. Mark first P001 item with "No response"<br>2. Wait for worklist refresh<br>3. Observe both P001 items |
| **Test Data**       | Mock worklist with 2 P001 items, both updated with "Patient not reached 1 times"                         |
| **Expected Result** | Both P001 items show "Patient not reached 1 times"; both scores +2                                       |
| **Priority**        | High                                                                                                     |
| **Test Type**       | UI                                                                                                       |

---

## US4.3 - Done Tab and Undo

### TC-FE-4-027: Done Tab Navigation Button

| Field               | Details                                                                                  |
| ------------------- | ---------------------------------------------------------------------------------------- |
| **Test Case ID**    | TC-FE-4-027                                                                              |
| **Test Scenario**   | Verify Done tab navigation button is visible and clickable                               |
| **Preconditions**   | User is on application                                                                   |
| **Test Steps**      | 1. Observe tab navigation<br>2. Verify "Done" tab button is present<br>3. Click Done tab |
| **Test Data**       | None                                                                                     |
| **Expected Result** | Done tab button is visible and clickable; navigates to Done tab                          |
| **Priority**        | High                                                                                     |
| **Test Type**       | UI / Navigation                                                                          |

### TC-FE-4-028: Done Tab Displays Done Items List

| Field               | Details                                            |
| ------------------- | -------------------------------------------------- |
| **Test Case ID**    | TC-FE-4-028                                        |
| **Test Scenario**   | Verify Done tab displays list of done items        |
| **Preconditions**   | Mock /done API returns list of items               |
| **Test Steps**      | 1. Navigate to Done tab<br>2. Observe list display |
| **Test Data**       | Mock /done response with 3 items                   |
| **Expected Result** | List displays with 3 done items                    |
| **Priority**        | High                                               |
| **Test Type**       | UI                                                 |

### TC-FE-4-029: Done Item Display Format

| Field               | Details                                                                                                                             |
| ------------------- | ----------------------------------------------------------------------------------------------------------------------------------- |
| **Test Case ID**    | TC-FE-4-029                                                                                                                         |
| **Test Scenario**   | Verify each done item displays patient info, test type, band, mark type, and timestamp                                              |
| **Preconditions**   | Done tab has items                                                                                                                  |
| **Test Steps**      | 1. Observe done item display<br>2. Verify all required fields are shown                                                             |
| **Test Data**       | Mock done item: {patient_id: "P001", test_type: "Glucose", band: "Abnormal", mark_type: "Booked", marked_at: "2024-01-15 14:30:00"} |
| **Expected Result** | Item shows: P001, Glucose, Abnormal badge, "Booked", "14:30:00"                                                                     |
| **Priority**        | High                                                                                                                                |
| **Test Type**       | UI                                                                                                                                  |

### TC-FE-4-030: Done Items Sorted Newest First

| Field               | Details                                                                  |
| ------------------- | ------------------------------------------------------------------------ |
| **Test Case ID**    | TC-FE-4-030                                                              |
| **Test Scenario**   | Verify done items are displayed newest first (by marked_at timestamp)    |
| **Preconditions**   | Mock /done returns items with different timestamps                       |
| **Test Steps**      | 1. Navigate to Done tab<br>2. Observe item order                         |
| **Test Data**       | Mock items: [marked_at: "14:30", marked_at: "12:00", marked_at: "16:00"] |
| **Expected Result** | Items displayed in order: 16:00, 14:30, 12:00 (newest first)             |
| **Priority**        | High                                                                     |
| **Test Type**       | UI                                                                       |

### TC-FE-4-031: Done Item Shows Mark Type

| Field               | Details                                                                          |
| ------------------- | -------------------------------------------------------------------------------- |
| **Test Case ID**    | TC-FE-4-031                                                                      |
| **Test Scenario**   | Verify each done item displays its mark type (Booked/Contacted/No Action Needed) |
| **Preconditions**   | Done tab has items with different mark types                                     |
| **Test Steps**      | 1. Observe done items<br>2. Verify mark type is clearly labeled                  |
| **Test Data**       | Mock items with mark_type: "Booked", "Contacted", "No Action Needed"             |
| **Expected Result** | Each item clearly shows its mark type                                            |
| **Priority**        | High                                                                             |
| **Test Type**       | UI                                                                               |

### TC-FE-4-032: Done Item Shows Timestamp

| Field               | Details                                                             |
| ------------------- | ------------------------------------------------------------------- |
| **Test Case ID**    | TC-FE-4-032                                                         |
| **Test Scenario**   | Verify each done item displays marking timestamp                    |
| **Preconditions**   | Done tab has items                                                  |
| **Test Steps**      | 1. Observe done item<br>2. Verify timestamp is displayed            |
| **Test Data**       | Mock item with marked_at: "2024-01-15 14:30:00"                     |
| **Expected Result** | Timestamp displayed in readable format (e.g., "14:30" or "2:30 PM") |
| **Priority**        | Medium                                                              |
| **Test Type**       | UI                                                                  |

### TC-FE-4-033: Undo Button on Each Done Item

| Field               | Details                                                           |
| ------------------- | ----------------------------------------------------------------- |
| **Test Case ID**    | TC-FE-4-033                                                       |
| **Test Scenario**   | Verify each done item has an Undo button                          |
| **Preconditions**   | Done tab has items                                                |
| **Test Steps**      | 1. Observe done items<br>2. Verify Undo button is present on each |
| **Test Data**       | Mock done items                                                   |
| **Expected Result** | Each done item displays an Undo button                            |
| **Priority**        | High                                                              |
| **Test Type**       | UI                                                                |

### TC-FE-4-034: Clicking Undo Button Shows Loading State

| Field               | Details                                                         |
| ------------------- | --------------------------------------------------------------- |
| **Test Case ID**    | TC-FE-4-034                                                     |
| **Test Scenario**   | Verify clicking Undo button shows loading indicator             |
| **Preconditions**   | Done item is displayed; mock API delayed                        |
| **Test Steps**      | 1. Click Undo button<br>2. Observe button state during API call |
| **Test Data**       | Mock delayed DELETE /marks response                             |
| **Expected Result** | Undo button shows loading state; button disabled                |
| **Priority**        | High                                                            |
| **Test Type**       | UI / UX                                                         |

### TC-FE-4-035: Item Removed from Done Tab After Undo (UI Only)

| Field               | Details                                                                  |
| ------------------- | ------------------------------------------------------------------------ |
| **Test Case ID**    | TC-FE-4-035                                                              |
| **Test Scenario**   | Verify done item disappears from Done tab after successful undo          |
| **Preconditions**   | Mock DELETE /marks returns success                                       |
| **Test Steps**      | 1. Click Undo on done item<br>2. Wait for success<br>3. Observe Done tab |
| **Test Data**       | Mock success response                                                    |
| **Expected Result** | Item is removed from Done tab list; item count decrements                |
| **Priority**        | High                                                                     |
| **Test Type**       | UI                                                                       |

### TC-FE-4-036: Undo Success Feedback (Optional Snackbar)

| Field               | Details                                                                     |
| ------------------- | --------------------------------------------------------------------------- |
| **Test Case ID**    | TC-FE-4-036                                                                 |
| **Test Scenario**   | Verify undo success shows feedback (optional snackbar: "Undone" or similar) |
| **Preconditions**   | Undo completes successfully                                                 |
| **Test Steps**      | 1. Click Undo<br>2. Wait for success<br>3. Observe feedback                 |
| **Test Data**       | Mock success                                                                |
| **Expected Result** | Optional: snackbar shows "Undone" or similar confirmation                   |
| **Priority**        | Low                                                                         |
| **Test Type**       | UI / UX                                                                     |

### TC-FE-4-037: Undo Error Message

| Field               | Details                                                                 |
| ------------------- | ----------------------------------------------------------------------- |
| **Test Case ID**    | TC-FE-4-037                                                             |
| **Test Scenario**   | Verify error message displays if undo fails                             |
| **Preconditions**   | Mock DELETE /marks returns error                                        |
| **Test Steps**      | 1. Click Undo<br>2. Wait for error response<br>3. Observe error message |
| **Test Data**       | Mock 500 error                                                          |
| **Expected Result** | Error message: "Undo failed — try again" or similar                     |
| **Priority**        | High                                                                    |
| **Test Type**       | Error Handling                                                          |

### TC-FE-4-038: Item Stays on Done Tab After Undo Failure

| Field               | Details                                                                |
| ------------------- | ---------------------------------------------------------------------- |
| **Test Case ID**    | TC-FE-4-038                                                            |
| **Test Scenario**   | Verify done item remains on Done tab if undo fails                     |
| **Preconditions**   | Undo request fails                                                     |
| **Test Steps**      | 1. Click Undo<br>2. Wait for error<br>3. Verify item still on Done tab |
| **Test Data**       | Mock error response                                                    |
| **Expected Result** | Item remains on Done tab; Undo button re-enabled                       |
| **Priority**        | High                                                                   |
| **Test Type**       | Functional                                                             |

### TC-FE-4-039: Empty Open Tab Message

| Field               | Details                                                                      |
| ------------------- | ---------------------------------------------------------------------------- |
| **Test Case ID**    | TC-FE-4-039                                                                  |
| **Test Scenario**   | Verify empty Open tab displays "Nothing open. Every item is marked." message |
| **Preconditions**   | Mock /worklist returns empty array                                           |
| **Test Steps**      | 1. Navigate to Open tab with no items<br>2. Observe empty state message      |
| **Test Data**       | Mock empty worklist                                                          |
| **Expected Result** | Message: "Nothing open. Every item is marked." with link to Done tab         |
| **Priority**        | High                                                                         |
| **Test Type**       | UI                                                                           |

### TC-FE-4-040: Empty Open Tab Link to Done

| Field               | Details                                                                                    |
| ------------------- | ------------------------------------------------------------------------------------------ |
| **Test Case ID**    | TC-FE-4-040                                                                                |
| **Test Scenario**   | Verify empty Open tab message includes clickable link to Done tab                          |
| **Preconditions**   | Open tab is empty                                                                          |
| **Test Steps**      | 1. Observe empty state message<br>2. Click "Done" link<br>3. Verify navigation to Done tab |
| **Test Data**       | None                                                                                       |
| **Expected Result** | Link navigates to Done tab                                                                 |
| **Priority**        | Medium                                                                                     |
| **Test Type**       | UI / Navigation                                                                            |

### TC-FE-4-041: Empty Done Tab Message

| Field               | Details                                                                          |
| ------------------- | -------------------------------------------------------------------------------- |
| **Test Case ID**    | TC-FE-4-041                                                                      |
| **Test Scenario**   | Verify empty Done tab displays appropriate message (e.g., "No items marked yet") |
| **Preconditions**   | Mock /done returns empty array                                                   |
| **Test Steps**      | 1. Navigate to Done tab with no items<br>2. Observe empty state                  |
| **Test Data**       | Mock empty done list                                                             |
| **Expected Result** | Message: "No items marked yet" or similar                                        |
| **Priority**        | Medium                                                                           |
| **Test Type**       | UI                                                                               |

### TC-FE-4-042: Done Tab Loading State

| Field               | Details                                                          |
| ------------------- | ---------------------------------------------------------------- |
| **Test Case ID**    | TC-FE-4-042                                                      |
| **Test Scenario**   | Verify Done tab shows loading indicator while fetching items     |
| **Preconditions**   | Mock /done API delayed                                           |
| **Test Steps**      | 1. Navigate to Done tab<br>2. Observe loading state during fetch |
| **Test Data**       | Mock delayed response                                            |
| **Expected Result** | Loading spinner or skeleton displayed while fetching             |
| **Priority**        | Medium                                                           |
| **Test Type**       | UI / UX                                                          |

---

## Responsive Design and Layout

### TC-FE-4-043: Mark Buttons on Mobile (Phone Cards)

| Field               | Details                                                                                                                 |
| ------------------- | ----------------------------------------------------------------------------------------------------------------------- |
| **Test Case ID**    | TC-FE-4-043                                                                                                             |
| **Test Scenario**   | Verify mark buttons display correctly on mobile phone cards                                                             |
| **Preconditions**   | Viewport set to mobile size (375px)                                                                                     |
| **Test Steps**      | 1. Resize to mobile viewport<br>2. Observe mark buttons layout on phone cards<br>3. Verify all 4 buttons are accessible |
| **Test Data**       | None                                                                                                                    |
| **Expected Result** | 4 mark buttons fit on card; buttons are touch-friendly (min 44x44px); no overflow                                       |
| **Priority**        | High                                                                                                                    |
| **Test Type**       | Responsive / UI                                                                                                         |

### TC-FE-4-044: Mark Buttons on Desktop (Table Layout)

| Field               | Details                                                               |
| ------------------- | --------------------------------------------------------------------- |
| **Test Case ID**    | TC-FE-4-044                                                           |
| **Test Scenario**   | Verify mark buttons display correctly in desktop table layout         |
| **Preconditions**   | Viewport set to desktop size (1200px+)                                |
| **Test Steps**      | 1. Observe worklist table<br>2. Verify mark buttons in actions column |
| **Test Data**       | None                                                                  |
| **Expected Result** | 4 buttons displayed in actions column or as row overlay; well-aligned |
| **Priority**        | High                                                                  |
| **Test Type**       | Responsive / UI                                                       |

### TC-FE-4-045: Done Tab Responsive Layout

| Field               | Details                                                                                                                                 |
| ------------------- | --------------------------------------------------------------------------------------------------------------------------------------- |
| **Test Case ID**    | TC-FE-4-045                                                                                                                             |
| **Test Scenario**   | Verify Done tab layout adapts to different screen sizes                                                                                 |
| **Preconditions**   | Done tab has items                                                                                                                      |
| **Test Steps**      | 1. View Done tab on mobile (375px)<br>2. View on tablet (768px)<br>3. View on desktop (1200px)<br>4. Verify layout adapts appropriately |
| **Test Data**       | Mock done items                                                                                                                         |
| **Expected Result** | Layout adapts: cards on mobile, table on desktop; all content readable                                                                  |
| **Priority**        | Medium                                                                                                                                  |
| **Test Type**       | Responsive / UI                                                                                                                         |

### TC-FE-4-046: Snackbar Position on Different Screen Sizes

| Field               | Details                                                                                                                             |
| ------------------- | ----------------------------------------------------------------------------------------------------------------------------------- |
| **Test Case ID**    | TC-FE-4-046                                                                                                                         |
| **Test Scenario**   | Verify Undo snackbar is positioned correctly on different screen sizes                                                              |
| **Preconditions**   | Snackbar is displayed                                                                                                               |
| **Test Steps**      | 1. Trigger snackbar on mobile<br>2. Trigger on tablet<br>3. Trigger on desktop<br>4. Verify consistent, non-obstructive positioning |
| **Test Data**       | None                                                                                                                                |
| **Expected Result** | Snackbar appears at bottom-center or top-center consistently; doesn't obscure content                                               |
| **Priority**        | Low                                                                                                                                 |
| **Test Type**       | Responsive / UI                                                                                                                     |

---

## Accessibility

### TC-FE-4-047: Keyboard Navigation - Mark Buttons

| Field               | Details                                                                                                                                 |
| ------------------- | --------------------------------------------------------------------------------------------------------------------------------------- |
| **Test Case ID**    | TC-FE-4-047                                                                                                                             |
| **Test Scenario**   | Verify mark buttons are accessible via keyboard                                                                                         |
| **Preconditions**   | Open tab has items                                                                                                                      |
| **Test Steps**      | 1. Use Tab to navigate to mark buttons<br>2. Use arrow keys to move between buttons (if applicable)<br>3. Press Enter/Space to activate |
| **Test Data**       | None                                                                                                                                    |
| **Expected Result** | All mark buttons can be focused and activated using keyboard only                                                                       |
| **Priority**        | High                                                                                                                                    |
| **Test Type**       | Accessibility                                                                                                                           |

### TC-FE-4-048: Keyboard Navigation - Undo Button in Snackbar

| Field               | Details                                                                              |
| ------------------- | ------------------------------------------------------------------------------------ |
| **Test Case ID**    | TC-FE-4-048                                                                          |
| **Test Scenario**   | Verify Undo button in snackbar is keyboard accessible                                |
| **Preconditions**   | Snackbar is displayed                                                                |
| **Test Steps**      | 1. Trigger snackbar<br>2. Use Tab to focus Undo button<br>3. Press Enter to activate |
| **Test Data**       | None                                                                                 |
| **Expected Result** | Undo button in snackbar can be focused and activated via keyboard                    |
| **Priority**        | High                                                                                 |
| **Test Type**       | Accessibility                                                                        |

### TC-FE-4-049: Keyboard Navigation - Done Tab Undo Buttons

| Field               | Details                                                                                     |
| ------------------- | ------------------------------------------------------------------------------------------- |
| **Test Case ID**    | TC-FE-4-049                                                                                 |
| **Test Scenario**   | Verify Undo buttons on Done tab items are keyboard accessible                               |
| **Preconditions**   | Done tab has items                                                                          |
| **Test Steps**      | 1. Navigate to Done tab<br>2. Use Tab to navigate to Undo buttons<br>3. Press Enter to undo |
| **Test Data**       | None                                                                                        |
| **Expected Result** | All Undo buttons can be focused and activated via keyboard                                  |
| **Priority**        | High                                                                                        |
| **Test Type**       | Accessibility                                                                               |

### TC-FE-4-050: Screen Reader - Mark Button Labels

| Field               | Details                                                                       |
| ------------------- | ----------------------------------------------------------------------------- |
| **Test Case ID**    | TC-FE-4-050                                                                   |
| **Test Scenario**   | Verify mark buttons have accessible labels for screen readers                 |
| **Preconditions**   | Screen reader active                                                          |
| **Test Steps**      | 1. Navigate to mark button with screen reader<br>2. Listen to announced label |
| **Test Data**       | None                                                                          |
| **Expected Result** | Screen reader announces: "Mark as Booked button" or similar clear label       |
| **Priority**        | High                                                                          |
| **Test Type**       | Accessibility                                                                 |

### TC-FE-4-051: Screen Reader - Snackbar Announcement

| Field               | Details                                                                |
| ------------------- | ---------------------------------------------------------------------- |
| **Test Case ID**    | TC-FE-4-051                                                            |
| **Test Scenario**   | Verify snackbar message is announced to screen readers                 |
| **Preconditions**   | Screen reader active                                                   |
| **Test Steps**      | 1. Mark an item<br>2. Listen for screen reader announcement            |
| **Test Data**       | None                                                                   |
| **Expected Result** | Screen reader announces: "Marked Booked — Undo" (via ARIA live region) |
| **Priority**        | High                                                                   |
| **Test Type**       | Accessibility                                                          |

### TC-FE-4-052: Screen Reader - Loading State Announcement

| Field               | Details                                                    |
| ------------------- | ---------------------------------------------------------- |
| **Test Case ID**    | TC-FE-4-052                                                |
| **Test Scenario**   | Verify loading state is announced during mark save         |
| **Preconditions**   | Screen reader active; mark button clicked                  |
| **Test Steps**      | 1. Click mark button<br>2. Listen for loading announcement |
| **Test Data**       | Mock delayed API                                           |
| **Expected Result** | Screen reader announces: "Saving" or "Loading"             |
| **Priority**        | Medium                                                     |
| **Test Type**       | Accessibility                                              |

### TC-FE-4-053: Focus Management - After Mark Success

| Field               | Details                                                                                                     |
| ------------------- | ----------------------------------------------------------------------------------------------------------- |
| **Test Case ID**    | TC-FE-4-053                                                                                                 |
| **Test Scenario**   | Verify keyboard focus moves appropriately after successful mark (item removed)                              |
| **Preconditions**   | User is using keyboard; item is marked                                                                      |
| **Test Steps**      | 1. Focus on mark button<br>2. Press Enter to mark<br>3. Wait for success (item removed)<br>4. Observe focus |
| **Test Data**       | None                                                                                                        |
| **Expected Result** | Focus moves to next item or logical element (not lost)                                                      |
| **Priority**        | Medium                                                                                                      |
| **Test Type**       | Accessibility                                                                                               |

### TC-FE-4-054: ARIA Labels for Mark Buttons

| Field               | Details                                                                          |
| ------------------- | -------------------------------------------------------------------------------- |
| **Test Case ID**    | TC-FE-4-054                                                                      |
| **Test Scenario**   | Verify mark buttons have proper ARIA labels with context (patient ID, test type) |
| **Preconditions**   | Worklist item displayed                                                          |
| **Test Steps**      | 1. Inspect mark button ARIA attributes<br>2. Verify aria-label includes context  |
| **Test Data**       | Item: P001, Glucose                                                              |
| **Expected Result** | aria-label: "Mark P001 Glucose as Booked" or similar contextual label            |
| **Priority**        | Medium                                                                           |
| **Test Type**       | Accessibility                                                                    |

---

## Edge Cases and Error Handling

### TC-FE-4-055: Rapid Mark and Undo

| Field               | Details                                                                                    |
| ------------------- | ------------------------------------------------------------------------------------------ |
| **Test Case ID**    | TC-FE-4-055                                                                                |
| **Test Scenario**   | Verify rapid mark then undo (before snackbar dismisses) works correctly                    |
| **Preconditions**   | Item on Open tab                                                                           |
| **Test Steps**      | 1. Mark item with "Booked"<br>2. Immediately click Undo in snackbar<br>3. Observe behavior |
| **Test Data**       | Mock quick responses                                                                       |
| **Expected Result** | Item is marked then immediately undone; returns to Open tab; no errors                     |
| **Priority**        | High                                                                                       |
| **Test Type**       | Edge Case                                                                                  |

### TC-FE-4-056: Mark Button Click During Worklist Refresh

| Field               | Details                                                                                              |
| ------------------- | ---------------------------------------------------------------------------------------------------- |
| **Test Case ID**    | TC-FE-4-056                                                                                          |
| **Test Scenario**   | Verify mark button click during worklist auto-refresh is handled                                     |
| **Preconditions**   | Worklist is refreshing                                                                               |
| **Test Steps**      | 1. Trigger worklist refresh<br>2. Attempt to click mark button during refresh<br>3. Observe behavior |
| **Test Data**       | None                                                                                                 |
| **Expected Result** | Either: button disabled during refresh, OR mark succeeds despite refresh                             |
| **Priority**        | Medium                                                                                               |
| **Test Type**       | Edge Case                                                                                            |

### TC-FE-4-057: Snackbar During Tab Switch

| Field               | Details                                                                         |
| ------------------- | ------------------------------------------------------------------------------- |
| **Test Case ID**    | TC-FE-4-057                                                                     |
| **Test Scenario**   | Verify snackbar behavior when switching tabs                                    |
| **Preconditions**   | Snackbar is displayed on Open tab                                               |
| **Test Steps**      | 1. Mark item (snackbar appears)<br>2. Switch to Done tab<br>3. Observe snackbar |
| **Test Data**       | None                                                                            |
| **Expected Result** | Snackbar remains visible or dismisses gracefully (design decision)              |
| **Priority**        | Low                                                                             |
| **Test Type**       | Edge Case                                                                       |

### TC-FE-4-058: Undo from Snackbar vs Done Tab

| Field               | Details                                                                                                                     |
| ------------------- | --------------------------------------------------------------------------------------------------------------------------- |
| **Test Case ID**    | TC-FE-4-058                                                                                                                 |
| **Test Scenario**   | Verify both undo paths work (snackbar Undo and Done tab Undo)                                                               |
| **Preconditions**   | Item is marked                                                                                                              |
| **Test Steps**      | 1. Mark item → Undo from snackbar → verify works<br>2. Mark item → let snackbar dismiss → undo from Done tab → verify works |
| **Test Data**       | Mock responses                                                                                                              |
| **Expected Result** | Both undo paths function correctly; item returns to Open tab                                                                |
| **Priority**        | High                                                                                                                        |
| **Test Type**       | Functional                                                                                                                  |

### TC-FE-4-059: Multiple No Response Marks on Same Patient

| Field               | Details                                                                                                                                                                                                                 |
| ------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Test Case ID**    | TC-FE-4-059                                                                                                                                                                                                             |
| **Test Scenario**   | Verify UI updates correctly after multiple "No response" marks on same patient                                                                                                                                          |
| **Preconditions**   | Patient P001 has 2 items on worklist                                                                                                                                                                                    |
| **Test Steps**      | 1. Mark first P001 item "No response"<br>2. Verify reason updates to "Patient not reached 1 times"<br>3. Mark second P001 item "No response"<br>4. Verify reason updates to "Patient not reached 2 times" on both items |
| **Test Data**       | Mock updated worklist responses                                                                                                                                                                                         |
| **Expected Result** | Reason text updates incrementally; both items show correct count                                                                                                                                                        |
| **Priority**        | High                                                                                                                                                                                                                    |
| **Test Type**       | Functional                                                                                                                                                                                                              |

### TC-FE-4-060: Browser Back Button After Marking

| Field               | Details                                                                                                             |
| ------------------- | ------------------------------------------------------------------------------------------------------------------- |
| **Test Case ID**    | TC-FE-4-060                                                                                                         |
| **Test Scenario**   | Verify browser back button behavior after marking (if app has routes)                                               |
| **Preconditions**   | App uses routing; item is marked                                                                                    |
| **Test Steps**      | 1. Mark item<br>2. Navigate to another route<br>3. Press browser back button<br>4. Verify worklist state is correct |
| **Test Data**       | None                                                                                                                |
| **Expected Result** | Worklist reflects current state (marked item not on Open tab)                                                       |
| **Priority**        | Low                                                                                                                 |
| **Test Type**       | Edge Case                                                                                                           |

### TC-FE-4-061: Console Error Check During Mark Flow

| Field               | Details                                                           |
| ------------------- | ----------------------------------------------------------------- |
| **Test Case ID**    | TC-FE-4-061                                                       |
| **Test Scenario**   | Verify no console errors during normal mark and undo flow         |
| **Preconditions**   | Browser console is open                                           |
| **Test Steps**      | 1. Mark an item<br>2. Undo the mark<br>3. Observe browser console |
| **Test Data**       | None                                                              |
| **Expected Result** | No JavaScript errors or warnings in console                       |
| **Priority**        | High                                                              |
| **Test Type**       | Functional                                                        |

---

## Browser Compatibility

### TC-FE-4-062: Mark Flow in Chrome

| Field               | Details                                                                    |
| ------------------- | -------------------------------------------------------------------------- |
| **Test Case ID**    | TC-FE-4-062                                                                |
| **Test Scenario**   | Verify mark and undo flow works in Chrome                                  |
| **Preconditions**   | Latest Chrome browser                                                      |
| **Test Steps**      | 1. Mark item<br>2. Observe snackbar<br>3. Undo mark<br>4. Verify no errors |
| **Test Data**       | None                                                                       |
| **Expected Result** | All features work correctly; no console errors                             |
| **Priority**        | High                                                                       |
| **Test Type**       | Compatibility                                                              |

### TC-FE-4-063: Mark Flow in Firefox

| Field               | Details                                                  |
| ------------------- | -------------------------------------------------------- |
| **Test Case ID**    | TC-FE-4-063                                              |
| **Test Scenario**   | Verify mark and undo flow works in Firefox               |
| **Preconditions**   | Latest Firefox browser                                   |
| **Test Steps**      | 1. Perform mark and undo flow<br>2. Verify functionality |
| **Test Data**       | None                                                     |
| **Expected Result** | All features work correctly                              |
| **Priority**        | High                                                     |
| **Test Type**       | Compatibility                                            |

### TC-FE-4-064: Mark Flow in Safari

| Field               | Details                                                  |
| ------------------- | -------------------------------------------------------- |
| **Test Case ID**    | TC-FE-4-064                                              |
| **Test Scenario**   | Verify mark and undo flow works in Safari                |
| **Preconditions**   | Latest Safari browser                                    |
| **Test Steps**      | 1. Perform mark and undo flow<br>2. Verify functionality |
| **Test Data**       | None                                                     |
| **Expected Result** | All features work correctly                              |
| **Priority**        | Medium                                                   |
| **Test Type**       | Compatibility                                            |

---

## Summary Statistics

- **Total Frontend Test Cases**: 64
- **High Priority**: 46
- **Medium Priority**: 13
- **Low Priority**: 5
- **Coverage Areas**:
  - Mark Buttons UI: 19 test cases
  - No Response UI: 7 test cases
  - Done Tab UI: 16 test cases
  - Responsive Design: 4 test cases
  - Accessibility: 8 test cases
  - Edge Cases: 7 test cases
  - Browser Compatibility: 3 test cases
