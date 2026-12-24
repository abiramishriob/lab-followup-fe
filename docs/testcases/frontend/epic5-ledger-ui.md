# Epic 5: Patient Ledger - Frontend Test Cases

## Test Coverage Summary

This document contains **frontend-only** test cases for Epic 5: Patient Ledger. These tests focus on UI components, client-side interactions, display logic, and user interactions that do not require backend integration.

For end-to-end integration tests that require both frontend and backend repos running, see `epic5-ledger.md` in the integration folder.

---

## US5.1 - See a Patient's Ledger

### TC-FE-5-001: Ledger Button/Link on Each Worklist Row

| Field               | Details                                                                                              |
| ------------------- | ---------------------------------------------------------------------------------------------------- |
| **Test Case ID**    | TC-FE-5-001                                                                                          |
| **Test Scenario**   | Verify each worklist row displays a ledger button/link                                               |
| **Preconditions**   | Worklist has at least one item                                                                       |
| **Test Steps**      | 1. Navigate to Open tab<br>2. Observe each worklist row<br>3. Verify ledger button/link is displayed |
| **Test Data**       | Mock worklist item                                                                                   |
| **Expected Result** | Each row displays a "Ledger" button or link (e.g., icon or text)                                     |
| **Priority**        | High                                                                                                 |
| **Test Type**       | UI                                                                                                   |

### TC-FE-5-002: Ledger Button/Link Label and Icon

| Field               | Details                                                                                                         |
| ------------------- | --------------------------------------------------------------------------------------------------------------- |
| **Test Case ID**    | TC-FE-5-002                                                                                                     |
| **Test Scenario**   | Verify ledger button/link has clear label or icon                                                               |
| **Preconditions**   | Worklist row is displayed                                                                                       |
| **Test Steps**      | 1. Observe ledger button/link<br>2. Verify label (e.g., "Ledger", "History") or icon (e.g., list icon) is clear |
| **Test Data**       | None                                                                                                            |
| **Expected Result** | Button/link has clear label or icon indicating it opens patient ledger                                          |
| **Priority**        | High                                                                                                            |
| **Test Type**       | UI                                                                                                              |

### TC-FE-5-003: Clicking Ledger Button Opens Ledger Modal/Screen

| Field               | Details                                                                  |
| ------------------- | ------------------------------------------------------------------------ |
| **Test Case ID**    | TC-FE-5-003                                                              |
| **Test Scenario**   | Verify clicking ledger button opens ledger modal or screen               |
| **Preconditions**   | Worklist has item P001; mock /ledger API ready                           |
| **Test Steps**      | 1. Click "Ledger" button on P001 row<br>2. Observe modal/screen behavior |
| **Test Data**       | Mock ledger response with 3 entries                                      |
| **Expected Result** | Ledger modal/screen opens; displays P001's ledger entries                |
| **Priority**        | High                                                                     |
| **Test Type**       | UI                                                                       |

### TC-FE-5-004: Ledger Modal Header Shows Patient ID and Name

| Field               | Details                                                                  |
| ------------------- | ------------------------------------------------------------------------ |
| **Test Case ID**    | TC-FE-5-004                                                              |
| **Test Scenario**   | Verify ledger modal header displays patient ID and name                  |
| **Preconditions**   | Ledger modal is open for patient P001                                    |
| **Test Steps**      | 1. Observe modal header<br>2. Verify displays: "Patient P001" or similar |
| **Test Data**       | patient_id: "P001"                                                       |
| **Expected Result** | Header shows "Patient P001 Ledger" or similar clear label                |
| **Priority**        | High                                                                     |
| **Test Type**       | UI                                                                       |

### TC-FE-5-005: Ledger Entry List Display Format

| Field               | Details                                                                                                                      |
| ------------------- | ---------------------------------------------------------------------------------------------------------------------------- |
| **Test Case ID**    | TC-FE-5-005                                                                                                                  |
| **Test Scenario**   | Verify ledger entry list displays date, time, test type, mark, and source                                                    |
| **Preconditions**   | Mock ledger has 3 entries: 2 marks + 1 call                                                                                  |
| **Test Steps**      | 1. Open ledger<br>2. Observe entry display format<br>3. Verify each entry shows: date, time, test type, mark/outcome, source |
| **Test Data**       | Mock entries: {marked_at: "2024-01-15 14:30:00", test_type: "Glucose", mark_type: "Booked", source: "Coordinator"}           |
| **Expected Result** | Each entry displays: "15 Jan 14:30 - Glucose - Booked - Coordinator"                                                         |
| **Priority**        | High                                                                                                                         |
| **Test Type**       | UI                                                                                                                           |

### TC-FE-5-006: Ledger Entries Sorted Newest First

| Field               | Details                                                                   |
| ------------------- | ------------------------------------------------------------------------- |
| **Test Case ID**    | TC-FE-5-006                                                               |
| **Test Scenario**   | Verify ledger entries are displayed newest first (by marked_at timestamp) |
| **Preconditions**   | Mock ledger returns entries with timestamps: 14:30, 12:00, 16:00          |
| **Test Steps**      | 1. Open ledger<br>2. Observe entry order                                  |
| **Test Data**       | Mock entries with different timestamps                                    |
| **Expected Result** | Entries displayed in order: 16:00, 14:30, 12:00 (newest first)            |
| **Priority**        | High                                                                      |
| **Test Type**       | UI                                                                        |

### TC-FE-5-007: Ledger Source Column - Coordinator vs File

| Field               | Details                                                                                                                                             |
| ------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Test Case ID**    | TC-FE-5-007                                                                                                                                         |
| **Test Scenario**   | Verify ledger displays source column showing "Coordinator" vs "File"                                                                                |
| **Preconditions**   | Mock ledger has mixed entries: 2 coordinator marks + 1 file attempt                                                                                 |
| **Test Steps**      | 1. Open ledger<br>2. Observe source column for each entry<br>3. Verify coordinator entries show "Coordinator"<br>4. Verify file entries show "File" |
| **Test Data**       | Mock entries: source="Coordinator", source="File"                                                                                                   |
| **Expected Result** | Source column clearly displays "Coordinator" or "File" for each entry                                                                               |
| **Priority**        | High                                                                                                                                                |
| **Test Type**       | UI                                                                                                                                                  |

### TC-FE-5-008: Ledger Close Button

| Field               | Details                                                                                                                 |
| ------------------- | ----------------------------------------------------------------------------------------------------------------------- |
| **Test Case ID**    | TC-FE-5-008                                                                                                             |
| **Test Scenario**   | Verify ledger modal has close button and closes on click                                                                |
| **Preconditions**   | Ledger modal is open                                                                                                    |
| **Test Steps**      | 1. Observe modal<br>2. Verify close button (X or "Close") is visible<br>3. Click close button<br>4. Verify modal closes |
| **Test Data**       | None                                                                                                                    |
| **Expected Result** | Close button closes modal; returns to worklist                                                                          |
| **Priority**        | High                                                                                                                    |
| **Test Type**       | UI                                                                                                                      |

### TC-FE-5-009: Ledger Closes on Backdrop Click

| Field               | Details                                                        |
| ------------------- | -------------------------------------------------------------- |
| **Test Case ID**    | TC-FE-5-009                                                    |
| **Test Scenario**   | Verify clicking modal backdrop closes ledger                   |
| **Preconditions**   | Ledger modal is open                                           |
| **Test Steps**      | 1. Click outside modal (on backdrop)<br>2. Verify modal closes |
| **Test Data**       | None                                                           |
| **Expected Result** | Clicking backdrop dismisses ledger modal                       |
| **Priority**        | Medium                                                         |
| **Test Type**       | UI / UX                                                        |

### TC-FE-5-010: Ledger Closes on Escape Key

| Field               | Details                                        |
| ------------------- | ---------------------------------------------- |
| **Test Case ID**    | TC-FE-5-010                                    |
| **Test Scenario**   | Verify pressing Escape key closes ledger modal |
| **Preconditions**   | Ledger modal is open                           |
| **Test Steps**      | 1. Press Escape key<br>2. Verify modal closes  |
| **Test Data**       | None                                           |
| **Expected Result** | Escape key dismisses ledger modal              |
| **Priority**        | High                                           |
| **Test Type**       | UI / Accessibility                             |

### TC-FE-5-011: Ledger Empty State - No Entries

| Field               | Details                                                                |
| ------------------- | ---------------------------------------------------------------------- |
| **Test Case ID**    | TC-FE-5-011                                                            |
| **Test Scenario**   | Verify empty ledger displays "No marks or calls recorded yet." message |
| **Preconditions**   | Mock /ledger returns empty array                                       |
| **Test Steps**      | 1. Open ledger for patient with no entries<br>2. Observe display       |
| **Test Data**       | Mock empty ledger response                                             |
| **Expected Result** | Message: "No marks or calls recorded yet." displayed                   |
| **Priority**        | High                                                                   |
| **Test Type**       | UI                                                                     |

### TC-FE-5-012: Ledger Empty State Styling

| Field               | Details                                                                     |
| ------------------- | --------------------------------------------------------------------------- |
| **Test Case ID**    | TC-FE-5-012                                                                 |
| **Test Scenario**   | Verify empty ledger state has appropriate styling (not error state)         |
| **Preconditions**   | Empty ledger displayed                                                      |
| **Test Steps**      | 1. Observe styling<br>2. Verify neutral/informative styling (not red/error) |
| **Test Data**       | None                                                                        |
| **Expected Result** | Empty state uses neutral styling; clear message                             |
| **Priority**        | Low                                                                         |
| **Test Type**       | UI                                                                          |

### TC-FE-5-013: Ledger Loading State

| Field               | Details                                                                                                        |
| ------------------- | -------------------------------------------------------------------------------------------------------------- |
| **Test Case ID**    | TC-FE-5-013                                                                                                    |
| **Test Scenario**   | Verify ledger shows loading indicator while fetching entries                                                   |
| **Preconditions**   | Mock /ledger API delayed                                                                                       |
| **Test Steps**      | 1. Click ledger button<br>2. Observe modal during API fetch<br>3. Verify loading spinner or skeleton displayed |
| **Test Data**       | Mock delayed response                                                                                          |
| **Expected Result** | Loading indicator displayed while fetching; replaced by entries when loaded                                    |
| **Priority**        | Medium                                                                                                         |
| **Test Type**       | UI / UX                                                                                                        |

### TC-FE-5-014: Ledger Entry List Scrollable

| Field               | Details                                                                                          |
| ------------------- | ------------------------------------------------------------------------------------------------ |
| **Test Case ID**    | TC-FE-5-014                                                                                      |
| **Test Scenario**   | Verify ledger entry list is scrollable if many entries                                           |
| **Preconditions**   | Mock ledger has 20 entries                                                                       |
| **Test Steps**      | 1. Open ledger<br>2. Observe entry list<br>3. Verify list is scrollable (doesn't overflow modal) |
| **Test Data**       | Mock 20 ledger entries                                                                           |
| **Expected Result** | Entry list scrolls within modal; modal height constrained; all entries accessible                |
| **Priority**        | Medium                                                                                           |
| **Test Type**       | UI / UX                                                                                          |

### TC-FE-5-015: Ledger Modal Overlay and Backdrop

| Field               | Details                                                                                                                              |
| ------------------- | ------------------------------------------------------------------------------------------------------------------------------------ |
| **Test Case ID**    | TC-FE-5-015                                                                                                                          |
| **Test Scenario**   | Verify ledger modal displays with overlay/backdrop                                                                                   |
| **Preconditions**   | Ledger modal is open                                                                                                                 |
| **Test Steps**      | 1. Observe modal display<br>2. Verify semi-transparent backdrop behind modal<br>3. Verify worklist content is dimmed/not interactive |
| **Test Data**       | None                                                                                                                                 |
| **Expected Result** | Modal displays with backdrop; worklist dimmed; focus on modal                                                                        |
| **Priority**        | Medium                                                                                                                               |
| **Test Type**       | UI                                                                                                                                   |

### TC-FE-5-016: Ledger Date and Time Format

| Field               | Details                                                                     |
| ------------------- | --------------------------------------------------------------------------- |
| **Test Case ID**    | TC-FE-5-016                                                                 |
| **Test Scenario**   | Verify ledger displays date and time in readable format                     |
| **Preconditions**   | Mock entry has marked_at: "2024-01-15T14:30:00Z"                            |
| **Test Steps**      | 1. Open ledger<br>2. Observe date/time display                              |
| **Test Data**       | marked_at: "2024-01-15T14:30:00Z"                                           |
| **Expected Result** | Date displayed as "15 Jan 2024" or "01/15/24"; time as "14:30" or "2:30 PM" |
| **Priority**        | Medium                                                                      |
| **Test Type**       | UI                                                                          |

### TC-FE-5-017: Ledger Test Type Display

| Field               | Details                                              |
| ------------------- | ---------------------------------------------------- |
| **Test Case ID**    | TC-FE-5-017                                          |
| **Test Scenario**   | Verify ledger displays test type for each entry      |
| **Preconditions**   | Mock entry has test_type: "Glucose"                  |
| **Test Steps**      | 1. Open ledger<br>2. Observe test type column        |
| **Test Data**       | test_type: "Glucose"                                 |
| **Expected Result** | Test type "Glucose" displayed clearly for each entry |
| **Priority**        | High                                                 |
| **Test Type**       | UI                                                   |

### TC-FE-5-018: Ledger Mark/Outcome Display

| Field               | Details                                                                                               |
| ------------------- | ----------------------------------------------------------------------------------------------------- |
| **Test Case ID**    | TC-FE-5-018                                                                                           |
| **Test Scenario**   | Verify ledger displays mark type or outcome for each entry                                            |
| **Preconditions**   | Mock entries: mark_type="Booked", mark_type="No response"                                             |
| **Test Steps**      | 1. Open ledger<br>2. Observe mark/outcome column<br>3. Verify displays: "Booked", "No response", etc. |
| **Test Data**       | mark_type: "Booked"                                                                                   |
| **Expected Result** | Mark type or outcome displayed clearly: "Booked", "Contacted", "No response"                          |
| **Priority**        | High                                                                                                  |
| **Test Type**       | UI                                                                                                    |

### TC-FE-5-019: Ledger Displays Both Marks and Calls

| Field               | Details                                                                                                                                                      |
| ------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| **Test Case ID**    | TC-FE-5-019                                                                                                                                                  |
| **Test Scenario**   | Verify ledger displays both coordinator marks and unanswered calls                                                                                           |
| **Preconditions**   | Mock ledger has 2 coordinator marks + 1 unanswered call                                                                                                      |
| **Test Steps**      | 1. Open ledger<br>2. Verify all 3 entries displayed<br>3. Verify marks show mark_type (e.g., "Booked")<br>4. Verify calls show outcome (e.g., "No response") |
| **Test Data**       | Mock mixed entries                                                                                                                                           |
| **Expected Result** | All entries displayed; marks and calls both visible; differentiated by content or styling                                                                    |
| **Priority**        | High                                                                                                                                                         |
| **Test Type**       | UI                                                                                                                                                           |

### TC-FE-5-020: Ledger Undo Button on Coordinator Entries

| Field               | Details                                                                            |
| ------------------- | ---------------------------------------------------------------------------------- |
| **Test Case ID**    | TC-FE-5-020                                                                        |
| **Test Scenario**   | Verify ledger displays Undo button on coordinator-marked entries                   |
| **Preconditions**   | Mock ledger has coordinator entry: source="Coordinator", mark_id="abc123"          |
| **Test Steps**      | 1. Open ledger<br>2. Observe coordinator entry<br>3. Verify Undo button is present |
| **Test Data**       | Coordinator entry with mark_id                                                     |
| **Expected Result** | Undo button displayed on coordinator entries; allows undo from ledger              |
| **Priority**        | High                                                                               |
| **Test Type**       | UI                                                                                 |

### TC-FE-5-021: Ledger No Undo Button on File Entries

| Field               | Details                                                                                                                   |
| ------------------- | ------------------------------------------------------------------------------------------------------------------------- |
| **Test Case ID**    | TC-FE-5-021                                                                                                               |
| **Test Scenario**   | Verify ledger does NOT display Undo button on file attempt entries                                                        |
| **Preconditions**   | Mock ledger has file entry: source="File"                                                                                 |
| **Test Steps**      | 1. Open ledger<br>2. Observe file entry<br>3. Verify Undo button is NOT present (file attempts cannot be undone manually) |
| **Test Data**       | File entry                                                                                                                |
| **Expected Result** | No Undo button on file entries; only coordinator entries can be undone                                                    |
| **Priority**        | High                                                                                                                      |
| **Test Type**       | UI                                                                                                                        |

### TC-FE-5-022: Ledger Undo Button Click Interaction

| Field               | Details                                                                                       |
| ------------------- | --------------------------------------------------------------------------------------------- |
| **Test Case ID**    | TC-FE-5-022                                                                                   |
| **Test Scenario**   | Verify clicking Undo button in ledger triggers undo action (UI only)                          |
| **Preconditions**   | Ledger has coordinator entry with Undo button; mock undo API ready                            |
| **Test Steps**      | 1. Open ledger<br>2. Click Undo button on entry<br>3. Observe button state (loading/disabled) |
| **Test Data**       | Mock delayed undo response                                                                    |
| **Expected Result** | Undo button shows loading state; button disabled during API call                              |
| **Priority**        | High                                                                                          |
| **Test Type**       | UI                                                                                            |

### TC-FE-5-023: Ledger Entry Removed After Undo (UI Only)

| Field               | Details                                                                                                                                        |
| ------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------- |
| **Test Case ID**    | TC-FE-5-023                                                                                                                                    |
| **Test Scenario**   | Verify ledger entry is removed from display after successful undo                                                                              |
| **Preconditions**   | Mock undo succeeds; ledger refreshes                                                                                                           |
| **Test Steps**      | 1. Open ledger (3 entries)<br>2. Click Undo on one entry<br>3. Wait for success<br>4. Verify ledger now shows 2 entries (undone entry removed) |
| **Test Data**       | Mock undo success                                                                                                                              |
| **Expected Result** | Undone entry disappears from ledger; remaining entries still displayed                                                                         |
| **Priority**        | High                                                                                                                                           |
| **Test Type**       | UI                                                                                                                                             |

### TC-FE-5-024: Ledger Remains Open After Undo

| Field               | Details                                                                                                 |
| ------------------- | ------------------------------------------------------------------------------------------------------- |
| **Test Case ID**    | TC-FE-5-024                                                                                             |
| **Test Scenario**   | Verify ledger modal remains open after undo (doesn't auto-close)                                        |
| **Preconditions**   | Undo is performed from ledger                                                                           |
| **Test Steps**      | 1. Open ledger<br>2. Click Undo on entry<br>3. Wait for success<br>4. Verify ledger modal is still open |
| **Test Data**       | None                                                                                                    |
| **Expected Result** | Ledger remains open after undo; user can see updated ledger or close manually                           |
| **Priority**        | Medium                                                                                                  |
| **Test Type**       | UI / UX                                                                                                 |

### TC-FE-5-025: Ledger Modal Z-Index and Focus Trap

| Field               | Details                                                                                                              |
| ------------------- | -------------------------------------------------------------------------------------------------------------------- |
| **Test Case ID**    | TC-FE-5-025                                                                                                          |
| **Test Scenario**   | Verify ledger modal has correct z-index and traps focus                                                              |
| **Preconditions**   | Ledger modal is open                                                                                                 |
| **Test Steps**      | 1. Open ledger<br>2. Use Tab key to navigate<br>3. Verify focus stays within modal (doesn't jump to worklist behind) |
| **Test Data**       | None                                                                                                                 |
| **Expected Result** | Modal has high z-index; focus trapped within modal; Tab cycles through modal elements                                |
| **Priority**        | High                                                                                                                 |
| **Test Type**       | Accessibility                                                                                                        |

---

## Responsive Design and Layout

### TC-FE-5-026: Ledger Button on Mobile (Phone Cards)

| Field               | Details                                                                                                                                    |
| ------------------- | ------------------------------------------------------------------------------------------------------------------------------------------ |
| **Test Case ID**    | TC-FE-5-026                                                                                                                                |
| **Test Scenario**   | Verify ledger button displays correctly on mobile phone cards                                                                              |
| **Preconditions**   | Viewport set to mobile size (375px)                                                                                                        |
| **Test Steps**      | 1. Resize to mobile viewport<br>2. Observe ledger button on phone cards<br>3. Verify button is accessible and touch-friendly (min 44x44px) |
| **Test Data**       | None                                                                                                                                       |
| **Expected Result** | Ledger button visible and accessible on mobile; touch-friendly size                                                                        |
| **Priority**        | High                                                                                                                                       |
| **Test Type**       | Responsive / UI                                                                                                                            |

### TC-FE-5-027: Ledger Modal on Mobile

| Field               | Details                                                                                                                             |
| ------------------- | ----------------------------------------------------------------------------------------------------------------------------------- |
| **Test Case ID**    | TC-FE-5-027                                                                                                                         |
| **Test Scenario**   | Verify ledger modal adapts to mobile screen size                                                                                    |
| **Preconditions**   | Viewport set to mobile size (375px)                                                                                                 |
| **Test Steps**      | 1. Open ledger on mobile<br>2. Verify modal fills screen or adapts appropriately<br>3. Verify entry list is readable and scrollable |
| **Test Data**       | None                                                                                                                                |
| **Expected Result** | Modal adapts to mobile; full-screen or near-full-screen; entries readable; scrollable                                               |
| **Priority**        | High                                                                                                                                |
| **Test Type**       | Responsive / UI                                                                                                                     |

### TC-FE-5-028: Ledger Modal on Tablet

| Field               | Details                                                                                                                       |
| ------------------- | ----------------------------------------------------------------------------------------------------------------------------- |
| **Test Case ID**    | TC-FE-5-028                                                                                                                   |
| **Test Scenario**   | Verify ledger modal displays correctly on tablet (768px)                                                                      |
| **Preconditions**   | Viewport set to tablet size (768px)                                                                                           |
| **Test Steps**      | 1. Open ledger on tablet<br>2. Verify modal size is appropriate (not too small or too large)<br>3. Verify content is readable |
| **Test Data**       | None                                                                                                                          |
| **Expected Result** | Modal displays at appropriate size; content readable; well-centered                                                           |
| **Priority**        | Medium                                                                                                                        |
| **Test Type**       | Responsive / UI                                                                                                               |

### TC-FE-5-029: Ledger Modal on Desktop (Laptop)

| Field               | Details                                                                                                                                          |
| ------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------ |
| **Test Case ID**    | TC-FE-5-029                                                                                                                                      |
| **Test Scenario**   | Verify ledger modal displays correctly on desktop (1200px+)                                                                                      |
| **Preconditions**   | Viewport set to desktop size (1200px+)                                                                                                           |
| **Test Steps**      | 1. Open ledger on desktop<br>2. Verify modal is centered and reasonably sized (not full screen)<br>3. Verify content is well-spaced and readable |
| **Test Data**       | None                                                                                                                                             |
| **Expected Result** | Modal centered on screen; appropriate width (e.g., 600-800px); content well-spaced                                                               |
| **Priority**        | High                                                                                                                                             |
| **Test Type**       | Responsive / UI                                                                                                                                  |

### TC-FE-5-030: Ledger Entry List Layout on Mobile

| Field               | Details                                                                                                                                                              |
| ------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Test Case ID**    | TC-FE-5-030                                                                                                                                                          |
| **Test Scenario**   | Verify ledger entry list layout adapts to mobile (stacked or compact format)                                                                                         |
| **Preconditions**   | Ledger open on mobile with 5 entries                                                                                                                                 |
| **Test Steps**      | 1. Observe entry layout<br>2. Verify entries are stacked vertically or use compact card format<br>3. Verify all fields (date, time, test, mark, source) are readable |
| **Test Data**       | Mock 5 entries                                                                                                                                                       |
| **Expected Result** | Entries displayed in mobile-friendly format; all fields visible; no overflow                                                                                         |
| **Priority**        | High                                                                                                                                                                 |
| **Test Type**       | Responsive / UI                                                                                                                                                      |

### TC-FE-5-031: Ledger Entry List Table on Desktop

| Field               | Details                                                                                                                             |
| ------------------- | ----------------------------------------------------------------------------------------------------------------------------------- |
| **Test Case ID**    | TC-FE-5-031                                                                                                                         |
| **Test Scenario**   | Verify ledger entry list displays as table on desktop                                                                               |
| **Preconditions**   | Ledger open on desktop                                                                                                              |
| **Test Steps**      | 1. Observe entry layout<br>2. Verify entries displayed in table format with columns: Date, Time, Test Type, Mark, Source, (Actions) |
| **Test Data**       | Mock entries                                                                                                                        |
| **Expected Result** | Entries displayed in table format; columns aligned; headers visible                                                                 |
| **Priority**        | Medium                                                                                                                              |
| **Test Type**       | Responsive / UI                                                                                                                     |

---

## Accessibility

### TC-FE-5-032: Keyboard Navigation - Ledger Button Focus

| Field               | Details                                                                                                                  |
| ------------------- | ------------------------------------------------------------------------------------------------------------------------ |
| **Test Case ID**    | TC-FE-5-032                                                                                                              |
| **Test Scenario**   | Verify ledger button is accessible via keyboard (Tab to focus, Enter to open)                                            |
| **Preconditions**   | Worklist has items                                                                                                       |
| **Test Steps**      | 1. Use Tab to navigate to ledger button<br>2. Verify focus indicator visible<br>3. Press Enter<br>4. Verify ledger opens |
| **Test Data**       | None                                                                                                                     |
| **Expected Result** | Ledger button can be focused and activated via keyboard                                                                  |
| **Priority**        | High                                                                                                                     |
| **Test Type**       | Accessibility                                                                                                            |

### TC-FE-5-033: Keyboard Navigation - Ledger Modal Focus Trap

| Field               | Details                                                                                                                                                                      |
| ------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Test Case ID**    | TC-FE-5-033                                                                                                                                                                  |
| **Test Scenario**   | Verify keyboard focus is trapped within ledger modal                                                                                                                         |
| **Preconditions**   | Ledger modal is open                                                                                                                                                         |
| **Test Steps**      | 1. Open ledger<br>2. Use Tab to navigate forward<br>3. Use Shift+Tab to navigate backward<br>4. Verify focus cycles through modal elements only (doesn't escape to worklist) |
| **Test Data**       | None                                                                                                                                                                         |
| **Expected Result** | Focus trapped within modal; cycles through close button, Undo buttons, scrollable area                                                                                       |
| **Priority**        | High                                                                                                                                                                         |
| **Test Type**       | Accessibility                                                                                                                                                                |

### TC-FE-5-034: Keyboard Navigation - Undo Buttons in Ledger

| Field               | Details                                                                                                    |
| ------------------- | ---------------------------------------------------------------------------------------------------------- |
| **Test Case ID**    | TC-FE-5-034                                                                                                |
| **Test Scenario**   | Verify Undo buttons in ledger are keyboard accessible                                                      |
| **Preconditions**   | Ledger has 2 coordinator entries with Undo buttons                                                         |
| **Test Steps**      | 1. Open ledger<br>2. Use Tab to focus on Undo button<br>3. Press Enter to undo<br>4. Verify undo triggered |
| **Test Data**       | Mock undo response                                                                                         |
| **Expected Result** | Undo buttons can be focused and activated via keyboard                                                     |
| **Priority**        | High                                                                                                       |
| **Test Type**       | Accessibility                                                                                              |

### TC-FE-5-035: Screen Reader - Ledger Button Announcement

| Field               | Details                                                                             |
| ------------------- | ----------------------------------------------------------------------------------- |
| **Test Case ID**    | TC-FE-5-035                                                                         |
| **Test Scenario**   | Verify ledger button has accessible label for screen readers                        |
| **Preconditions**   | Screen reader active; worklist displayed                                            |
| **Test Steps**      | 1. Navigate to ledger button with screen reader<br>2. Listen to announced label     |
| **Test Data**       | patient_id: "P001"                                                                  |
| **Expected Result** | Screen reader announces: "View ledger for patient P001" or similar contextual label |
| **Priority**        | High                                                                                |
| **Test Type**       | Accessibility                                                                       |

### TC-FE-5-036: Screen Reader - Ledger Modal Announcement

| Field               | Details                                                                                                |
| ------------------- | ------------------------------------------------------------------------------------------------------ |
| **Test Case ID**    | TC-FE-5-036                                                                                            |
| **Test Scenario**   | Verify screen reader announces ledger modal opening                                                    |
| **Preconditions**   | Screen reader active                                                                                   |
| **Test Steps**      | 1. Click ledger button<br>2. Listen for modal announcement                                             |
| **Test Data**       | None                                                                                                   |
| **Expected Result** | Screen reader announces: "Patient P001 Ledger dialog opened" or similar (via ARIA live region or role) |
| **Priority**        | High                                                                                                   |
| **Test Type**       | Accessibility                                                                                          |

### TC-FE-5-037: Screen Reader - Ledger Entries Announcement

| Field               | Details                                                                                                                             |
| ------------------- | ----------------------------------------------------------------------------------------------------------------------------------- |
| **Test Case ID**    | TC-FE-5-037                                                                                                                         |
| **Test Scenario**   | Verify screen reader can navigate and announce ledger entries                                                                       |
| **Preconditions**   | Ledger has 3 entries; screen reader active                                                                                          |
| **Test Steps**      | 1. Open ledger<br>2. Use screen reader to navigate entries<br>3. Verify each entry is announced with date, time, test, mark, source |
| **Test Data**       | Mock entries                                                                                                                        |
| **Expected Result** | Screen reader announces each entry clearly: "15 Jan 14:30 Glucose Booked Coordinator"                                               |
| **Priority**        | High                                                                                                                                |
| **Test Type**       | Accessibility                                                                                                                       |

### TC-FE-5-038: Screen Reader - Empty Ledger Announcement

| Field               | Details                                                    |
| ------------------- | ---------------------------------------------------------- |
| **Test Case ID**    | TC-FE-5-038                                                |
| **Test Scenario**   | Verify screen reader announces empty ledger state          |
| **Preconditions**   | Empty ledger displayed; screen reader active               |
| **Test Steps**      | 1. Open empty ledger<br>2. Listen for announcement         |
| **Test Data**       | None                                                       |
| **Expected Result** | Screen reader announces: "No marks or calls recorded yet." |
| **Priority**        | Medium                                                     |
| **Test Type**       | Accessibility                                              |

### TC-FE-5-039: ARIA Labels for Ledger Modal

| Field               | Details                                                                                                                                                      |
| ------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| **Test Case ID**    | TC-FE-5-039                                                                                                                                                  |
| **Test Scenario**   | Verify ledger modal has proper ARIA attributes (role="dialog", aria-labelledby, aria-modal)                                                                  |
| **Preconditions**   | Ledger modal is open                                                                                                                                         |
| **Test Steps**      | 1. Inspect modal element<br>2. Verify role="dialog" or role="alertdialog"<br>3. Verify aria-labelledby points to modal header<br>4. Verify aria-modal="true" |
| **Test Data**       | None                                                                                                                                                         |
| **Expected Result** | Modal has proper ARIA attributes for accessibility                                                                                                           |
| **Priority**        | High                                                                                                                                                         |
| **Test Type**       | Accessibility                                                                                                                                                |

### TC-FE-5-040: Focus Moves to Modal on Open

| Field               | Details                                                                                                          |
| ------------------- | ---------------------------------------------------------------------------------------------------------------- |
| **Test Case ID**    | TC-FE-5-040                                                                                                      |
| **Test Scenario**   | Verify focus automatically moves into ledger modal when opened                                                   |
| **Preconditions**   | User clicks ledger button                                                                                        |
| **Test Steps**      | 1. Click ledger button<br>2. Observe focus<br>3. Verify focus moves to modal (e.g., close button or first entry) |
| **Test Data**       | None                                                                                                             |
| **Expected Result** | Focus automatically moves into modal; keyboard user can immediately interact                                     |
| **Priority**        | High                                                                                                             |
| **Test Type**       | Accessibility                                                                                                    |

### TC-FE-5-041: Focus Returns to Ledger Button on Close

| Field               | Details                                                                                                               |
| ------------------- | --------------------------------------------------------------------------------------------------------------------- |
| **Test Case ID**    | TC-FE-5-041                                                                                                           |
| **Test Scenario**   | Verify focus returns to ledger button when modal is closed                                                            |
| **Preconditions**   | Ledger modal is open                                                                                                  |
| **Test Steps**      | 1. Close ledger (via button or Escape)<br>2. Observe focus<br>3. Verify focus returns to ledger button that opened it |
| **Test Data**       | None                                                                                                                  |
| **Expected Result** | Focus returns to ledger button; keyboard user knows where they are                                                    |
| **Priority**        | High                                                                                                                  |
| **Test Type**       | Accessibility                                                                                                         |

---

## Edge Cases and Error Handling

### TC-FE-5-042: Ledger Opens for Different Patients

| Field               | Details                                                                                                                                                                                 |
| ------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Test Case ID**    | TC-FE-5-042                                                                                                                                                                             |
| **Test Scenario**   | Verify clicking ledger button on different patient rows opens correct ledger                                                                                                            |
| **Preconditions**   | Worklist has 3 patients: P001, P002, P003                                                                                                                                               |
| **Test Steps**      | 1. Click ledger for P001 → verify P001 header and entries<br>2. Close ledger<br>3. Click ledger for P002 → verify P002 header and entries<br>4. Verify no data leakage between patients |
| **Test Data**       | 3 patients with different ledgers                                                                                                                                                       |
| **Expected Result** | Each ledger displays correct patient's data; no cross-patient data display                                                                                                              |
| **Priority**        | High                                                                                                                                                                                    |
| **Test Type**       | Functional                                                                                                                                                                              |

### TC-FE-5-043: Ledger Error State - API Failure

| Field               | Details                                                                                            |
| ------------------- | -------------------------------------------------------------------------------------------------- |
| **Test Case ID**    | TC-FE-5-043                                                                                        |
| **Test Scenario**   | Verify ledger displays error message if API fails                                                  |
| **Preconditions**   | Mock /ledger API returns 500 error                                                                 |
| **Test Steps**      | 1. Click ledger button<br>2. Wait for error response<br>3. Verify error message displayed in modal |
| **Test Data**       | Mock 500 error                                                                                     |
| **Expected Result** | Error message: "Could not load ledger. Please try again." displayed in modal                       |
| **Priority**        | High                                                                                               |
| **Test Type**       | Error Handling                                                                                     |

### TC-FE-5-044: Ledger Error State - Network Timeout

| Field               | Details                                                                            |
| ------------------- | ---------------------------------------------------------------------------------- |
| **Test Case ID**    | TC-FE-5-044                                                                        |
| **Test Scenario**   | Verify ledger displays error if API times out                                      |
| **Preconditions**   | Mock /ledger API does not respond                                                  |
| **Test Steps**      | 1. Click ledger button<br>2. Wait for timeout<br>3. Verify timeout error displayed |
| **Test Data**       | Mock timeout                                                                       |
| **Expected Result** | Timeout error message displayed; option to retry or close                          |
| **Priority**        | High                                                                               |
| **Test Type**       | Error Handling                                                                     |

### TC-FE-5-045: Ledger Retry After Error

| Field               | Details                                                                                                                       |
| ------------------- | ----------------------------------------------------------------------------------------------------------------------------- |
| **Test Case ID**    | TC-FE-5-045                                                                                                                   |
| **Test Scenario**   | Verify user can retry loading ledger after error                                                                              |
| **Preconditions**   | Ledger load failed with error                                                                                                 |
| **Test Steps**      | 1. Ledger displays error<br>2. Click "Retry" button (if available) or close and reopen<br>3. Verify ledger loads successfully |
| **Test Data**       | Mock error then success                                                                                                       |
| **Expected Result** | Retry succeeds; ledger displays entries                                                                                       |
| **Priority**        | Medium                                                                                                                        |
| **Test Type**       | Error Recovery                                                                                                                |

### TC-FE-5-046: Multiple Ledgers Open (Edge Case)

| Field               | Details                                                                                                             |
| ------------------- | ------------------------------------------------------------------------------------------------------------------- |
| **Test Case ID**    | TC-FE-5-046                                                                                                         |
| **Test Scenario**   | Verify only one ledger modal can be open at a time (or multiple if design allows)                                   |
| **Preconditions**   | Worklist has 2 patients                                                                                             |
| **Test Steps**      | 1. Click ledger for P001 (opens)<br>2. Attempt to click ledger for P002 without closing P001<br>3. Observe behavior |
| **Test Data**       | None                                                                                                                |
| **Expected Result** | Either: (1) P001 ledger closes and P002 opens, OR (2) P002 click ignored until P001 closed (design decision)        |
| **Priority**        | Low                                                                                                                 |
| **Test Type**       | Edge Case                                                                                                           |

### TC-FE-5-047: Ledger Opens During Worklist Refresh

| Field               | Details                                                                                                     |
| ------------------- | ----------------------------------------------------------------------------------------------------------- |
| **Test Case ID**    | TC-FE-5-047                                                                                                 |
| **Test Scenario**   | Verify clicking ledger button during worklist refresh works correctly                                       |
| **Preconditions**   | Worklist is refreshing                                                                                      |
| **Test Steps**      | 1. Trigger worklist refresh<br>2. Click ledger button during refresh<br>3. Verify ledger opens successfully |
| **Test Data**       | None                                                                                                        |
| **Expected Result** | Ledger opens successfully; refresh does not block ledger                                                    |
| **Priority**        | Low                                                                                                         |
| **Test Type**       | Edge Case                                                                                                   |

### TC-FE-5-048: Ledger Entry Count Display

| Field               | Details                                                                                                          |
| ------------------- | ---------------------------------------------------------------------------------------------------------------- |
| **Test Case ID**    | TC-FE-5-048                                                                                                      |
| **Test Scenario**   | Verify ledger displays entry count (optional: "3 entries" in header)                                             |
| **Preconditions**   | Ledger has 3 entries                                                                                             |
| **Test Steps**      | 1. Open ledger<br>2. Observe header or subheader<br>3. Verify count displayed: "3 entries" or similar (optional) |
| **Test Data**       | 3 entries                                                                                                        |
| **Expected Result** | (Optional) Entry count displayed in header or subheader                                                          |
| **Priority**        | Low                                                                                                              |
| **Test Type**       | UI                                                                                                               |

### TC-FE-5-049: Ledger with Large Number of Entries (Performance)

| Field               | Details                                                                                              |
| ------------------- | ---------------------------------------------------------------------------------------------------- |
| **Test Case ID**    | TC-FE-5-049                                                                                          |
| **Test Scenario**   | Verify ledger displays smoothly with large number of entries (e.g., 50)                              |
| **Preconditions**   | Mock ledger has 50 entries                                                                           |
| **Test Steps**      | 1. Click ledger button<br>2. Observe load time and scrolling performance<br>3. Verify no jank or lag |
| **Test Data**       | Mock 50 entries                                                                                      |
| **Expected Result** | Ledger loads quickly; scrolling is smooth; no performance issues                                     |
| **Priority**        | Low                                                                                                  |
| **Test Type**       | Performance / UI                                                                                     |

### TC-FE-5-050: Console Error Check During Ledger Flow

| Field               | Details                                                                                |
| ------------------- | -------------------------------------------------------------------------------------- |
| **Test Case ID**    | TC-FE-5-050                                                                            |
| **Test Scenario**   | Verify no console errors during ledger open/close flow                                 |
| **Preconditions**   | Browser console is open                                                                |
| **Test Steps**      | 1. Open ledger<br>2. Navigate entries<br>3. Close ledger<br>4. Observe browser console |
| **Test Data**       | None                                                                                   |
| **Expected Result** | No JavaScript errors or warnings in console                                            |
| **Priority**        | High                                                                                   |
| **Test Type**       | Functional                                                                             |

---

## Browser Compatibility

### TC-FE-5-051: Ledger Flow in Chrome

| Field               | Details                                                                        |
| ------------------- | ------------------------------------------------------------------------------ |
| **Test Case ID**    | TC-FE-5-051                                                                    |
| **Test Scenario**   | Verify ledger open/close flow works in Chrome                                  |
| **Preconditions**   | Latest Chrome browser                                                          |
| **Test Steps**      | 1. Open ledger<br>2. Observe entries<br>3. Close ledger<br>4. Verify no errors |
| **Test Data**       | None                                                                           |
| **Expected Result** | All features work correctly; no console errors                                 |
| **Priority**        | High                                                                           |
| **Test Type**       | Compatibility                                                                  |

### TC-FE-5-052: Ledger Flow in Firefox

| Field               | Details                                           |
| ------------------- | ------------------------------------------------- |
| **Test Case ID**    | TC-FE-5-052                                       |
| **Test Scenario**   | Verify ledger open/close flow works in Firefox    |
| **Preconditions**   | Latest Firefox browser                            |
| **Test Steps**      | 1. Perform ledger flow<br>2. Verify functionality |
| **Test Data**       | None                                              |
| **Expected Result** | All features work correctly                       |
| **Priority**        | High                                              |
| **Test Type**       | Compatibility                                     |

### TC-FE-5-053: Ledger Flow in Safari

| Field               | Details                                           |
| ------------------- | ------------------------------------------------- |
| **Test Case ID**    | TC-FE-5-053                                       |
| **Test Scenario**   | Verify ledger open/close flow works in Safari     |
| **Preconditions**   | Latest Safari browser                             |
| **Test Steps**      | 1. Perform ledger flow<br>2. Verify functionality |
| **Test Data**       | None                                              |
| **Expected Result** | All features work correctly                       |
| **Priority**        | Medium                                            |
| **Test Type**       | Compatibility                                     |

---

## Summary Statistics

- **Total Frontend Test Cases**: 53
- **High Priority**: 39
- **Medium Priority**: 11
- **Low Priority**: 3
- **Coverage Areas**:
  - Ledger Modal UI: 25 test cases
  - Responsive Design: 6 test cases
  - Accessibility: 10 test cases
  - Edge Cases: 9 test cases
  - Browser Compatibility: 3 test cases
