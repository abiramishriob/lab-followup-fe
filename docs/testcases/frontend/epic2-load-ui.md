# Epic 2: Load Results - Frontend Test Cases

## Test Coverage Summary

This document contains **frontend-only** test cases for Epic 2: Load Results. These tests focus on UI components, client-side validation, display logic, and user interactions that do not require backend integration.

For end-to-end integration tests that require both frontend and backend repos running, see `Epic2-Integration-TestCases.md`.

---

## US2.1 - Walking Skeleton: Load a File and See Open Items

### TC-FE-2-001: Display File Upload Control

| Field               | Details                                                                                     |
| ------------------- | ------------------------------------------------------------------------------------------- |
| **Test Case ID**    | TC-FE-2-001                                                                                 |
| **Test Scenario**   | Verify file upload control is displayed and accessible                                      |
| **Preconditions**   | User is on the application page                                                             |
| **Test Steps**      | 1. Navigate to the results load page<br>2. Observe the file upload control                  |
| **Test Data**       | None                                                                                        |
| **Expected Result** | File upload control is visible with appropriate label (e.g., "Choose File" or "Upload CSV") |
| **Priority**        | High                                                                                        |
| **Test Type**       | UI / Functional                                                                             |

### TC-FE-2-002: File Input Accepts CSV Files

| Field               | Details                                                                                                    |
| ------------------- | ---------------------------------------------------------------------------------------------------------- |
| **Test Case ID**    | TC-FE-2-002                                                                                                |
| **Test Scenario**   | Verify file input accepts CSV files                                                                        |
| **Preconditions**   | User is on the results load page                                                                           |
| **Test Steps**      | 1. Click on the file upload control<br>2. Attempt to select a CSV file<br>3. Observe file selection dialog |
| **Test Data**       | Valid CSV file (e.g., `results.csv`)                                                                       |
| **Expected Result** | CSV file can be selected without restriction                                                               |
| **Priority**        | High                                                                                                       |
| **Test Type**       | Functional                                                                                                 |

### TC-FE-2-003: Display Selected File Name

| Field               | Details                                                                                                   |
| ------------------- | --------------------------------------------------------------------------------------------------------- |
| **Test Case ID**    | TC-FE-2-003                                                                                               |
| **Test Scenario**   | Verify selected file name is displayed after selection                                                    |
| **Preconditions**   | User is on the results load page                                                                          |
| **Test Steps**      | 1. Select a CSV file using the file upload control<br>2. Observe the display area near the upload control |
| **Test Data**       | File: `test-results.csv`                                                                                  |
| **Expected Result** | Selected file name "test-results.csv" is displayed clearly                                                |
| **Priority**        | Medium                                                                                                    |
| **Test Type**       | UI                                                                                                        |

### TC-FE-2-004: Display Loading State During Upload

| Field               | Details                                                                                              |
| ------------------- | ---------------------------------------------------------------------------------------------------- |
| **Test Case ID**    | TC-FE-2-004                                                                                          |
| **Test Scenario**   | Verify loading indicator is shown during file upload                                                 |
| **Preconditions**   | User has selected a valid CSV file                                                                   |
| **Test Steps**      | 1. Select a CSV file<br>2. Click the upload/submit button<br>3. Observe the UI during upload process |
| **Test Data**       | Valid CSV file                                                                                       |
| **Expected Result** | Loading spinner or progress indicator is displayed; upload button is disabled during upload          |
| **Priority**        | High                                                                                                 |
| **Test Type**       | UI / UX                                                                                              |

### TC-FE-2-005: Display Open Items List Component

| Field               | Details                                                                               |
| ------------------- | ------------------------------------------------------------------------------------- |
| **Test Case ID**    | TC-FE-2-005                                                                           |
| **Test Scenario**   | Verify Open tab displays list of items                                                |
| **Preconditions**   | None                                                                                  |
| **Test Steps**      | 1. Navigate to the Open tab                                                           |
| **Test Data**       | None                                                                                  |
| **Expected Result** | Open tab is visible with an empty list or placeholder message (e.g., "No open items") |
| **Priority**        | High                                                                                  |
| **Test Type**       | UI                                                                                    |

### TC-FE-2-006: Display Result Item with Required Fields

| Field               | Details                                                                                                           |
| ------------------- | ----------------------------------------------------------------------------------------------------------------- |
| **Test Case ID**    | TC-FE-2-006                                                                                                       |
| **Test Scenario**   | Verify result item displays patient ID, test type, and value                                                      |
| **Preconditions**   | Mock data with result items is available in component state                                                       |
| **Test Steps**      | 1. Render Open items list with mock data containing patient ID, test type, and value<br>2. Observe each list item |
| **Test Data**       | Mock result: `{patientId: "P001", testType: "Glucose", value: "150 mg/dL"}`                                       |
| **Expected Result** | Each item displays patient ID "P001", test type "Glucose", and value "150 mg/dL"                                  |
| **Priority**        | High                                                                                                              |
| **Test Type**       | Component                                                                                                         |

---

## US2.2 - Clear Existing or Add On Top

### TC-FE-2-007: Display Load Mode Options

| Field               | Details                                                                              |
| ------------------- | ------------------------------------------------------------------------------------ |
| **Test Case ID**    | TC-FE-2-007                                                                          |
| **Test Scenario**   | Verify load mode options are displayed (Clear existing / Add on top)                 |
| **Preconditions**   | User is on the results load page                                                     |
| **Test Steps**      | 1. Observe the file upload section<br>2. Look for load mode options                  |
| **Test Data**       | None                                                                                 |
| **Expected Result** | Two radio buttons or dropdown options: "Clear existing" and "Add on top" are visible |
| **Priority**        | High                                                                                 |
| **Test Type**       | UI                                                                                   |

### TC-FE-2-008: Default Load Mode Selection

| Field               | Details                                             |
| ------------------- | --------------------------------------------------- |
| **Test Case ID**    | TC-FE-2-008                                         |
| **Test Scenario**   | Verify default load mode is "Add on top"            |
| **Preconditions**   | User is on the results load page for the first time |
| **Test Steps**      | 1. Observe the load mode selection controls         |
| **Test Data**       | None                                                |
| **Expected Result** | "Add on top" option is selected by default          |
| **Priority**        | Medium                                              |
| **Test Type**       | Functional                                          |

### TC-FE-2-009: User Can Switch Between Load Modes

| Field               | Details                                                                                                                        |
| ------------------- | ------------------------------------------------------------------------------------------------------------------------------ |
| **Test Case ID**    | TC-FE-2-009                                                                                                                    |
| **Test Scenario**   | Verify user can toggle between load modes                                                                                      |
| **Preconditions**   | User is on the results load page                                                                                               |
| **Test Steps**      | 1. Select "Clear existing" option<br>2. Observe selection state<br>3. Select "Add on top" option<br>4. Observe selection state |
| **Test Data**       | None                                                                                                                           |
| **Expected Result** | User can switch between options; only one option is selected at a time                                                         |
| **Priority**        | High                                                                                                                           |
| **Test Type**       | Functional                                                                                                                     |

### TC-FE-2-010: Display Clear Existing Confirmation Dialog

| Field               | Details                                                                                                       |
| ------------------- | ------------------------------------------------------------------------------------------------------------- |
| **Test Case ID**    | TC-FE-2-010                                                                                                   |
| **Test Scenario**   | Verify confirmation dialog appears when "Clear existing" is selected and file is uploaded                     |
| **Preconditions**   | User has selected "Clear existing" mode and a CSV file                                                        |
| **Test Steps**      | 1. Select "Clear existing" mode<br>2. Select a CSV file<br>3. Click upload/submit button<br>4. Observe dialog |
| **Test Data**       | Valid CSV file                                                                                                |
| **Expected Result** | Confirmation dialog appears with message "This removes all results, marks and patient ledgers. Continue?"     |
| **Priority**        | High                                                                                                          |
| **Test Type**       | UI / Functional                                                                                               |

### TC-FE-2-011: Clear Dialog Shows Continue Button

| Field               | Details                                                   |
| ------------------- | --------------------------------------------------------- |
| **Test Case ID**    | TC-FE-2-011                                               |
| **Test Scenario**   | Verify Clear confirmation dialog contains Continue button |
| **Preconditions**   | Clear confirmation dialog is displayed                    |
| **Test Steps**      | 1. Observe dialog buttons                                 |
| **Test Data**       | None                                                      |
| **Expected Result** | Dialog displays a "Continue" button                       |
| **Priority**        | High                                                      |
| **Test Type**       | UI                                                        |

### TC-FE-2-012: Clear Dialog Shows Cancel Button

| Field               | Details                                                 |
| ------------------- | ------------------------------------------------------- |
| **Test Case ID**    | TC-FE-2-012                                             |
| **Test Scenario**   | Verify Clear confirmation dialog contains Cancel button |
| **Preconditions**   | Clear confirmation dialog is displayed                  |
| **Test Steps**      | 1. Observe dialog buttons                               |
| **Test Data**       | None                                                    |
| **Expected Result** | Dialog displays a "Cancel" button                       |
| **Priority**        | High                                                    |
| **Test Type**       | UI                                                      |

### TC-FE-2-013: Cancel Button Closes Dialog Without Action

| Field               | Details                                                                          |
| ------------------- | -------------------------------------------------------------------------------- |
| **Test Case ID**    | TC-FE-2-013                                                                      |
| **Test Scenario**   | Verify Cancel button closes dialog and aborts upload                             |
| **Preconditions**   | Clear confirmation dialog is displayed                                           |
| **Test Steps**      | 1. Click "Cancel" button<br>2. Observe dialog state<br>3. Observe upload state   |
| **Test Data**       | None                                                                             |
| **Expected Result** | Dialog closes; no upload request is sent; file remains selected but not uploaded |
| **Priority**        | High                                                                             |
| **Test Type**       | Functional                                                                       |

### TC-FE-2-014: Continue Button Initiates Upload

| Field               | Details                                                                             |
| ------------------- | ----------------------------------------------------------------------------------- |
| **Test Case ID**    | TC-FE-2-014                                                                         |
| **Test Scenario**   | Verify Continue button closes dialog and proceeds with upload (frontend state only) |
| **Preconditions**   | Clear confirmation dialog is displayed                                              |
| **Test Steps**      | 1. Click "Continue" button<br>2. Observe dialog state<br>3. Observe upload state    |
| **Test Data**       | None                                                                                |
| **Expected Result** | Dialog closes; loading state is displayed; upload request is initiated              |
| **Priority**        | High                                                                                |
| **Test Type**       | Functional                                                                          |

### TC-FE-2-015: No Dialog for Add On Top Mode

| Field               | Details                                                                                                       |
| ------------------- | ------------------------------------------------------------------------------------------------------------- |
| **Test Case ID**    | TC-FE-2-015                                                                                                   |
| **Test Scenario**   | Verify no confirmation dialog appears for "Add on top" mode                                                   |
| **Preconditions**   | User has selected "Add on top" mode and a CSV file                                                            |
| **Test Steps**      | 1. Select "Add on top" mode<br>2. Select a CSV file<br>3. Click upload/submit button<br>4. Observe for dialog |
| **Test Data**       | Valid CSV file                                                                                                |
| **Expected Result** | No confirmation dialog appears; upload proceeds immediately with loading state                                |
| **Priority**        | High                                                                                                          |
| **Test Type**       | Functional                                                                                                    |

### TC-FE-2-016: Display Partial Load Failure Message

| Field               | Details                                                                                     |
| ------------------- | ------------------------------------------------------------------------------------------- |
| **Test Case ID**    | TC-FE-2-016                                                                                 |
| **Test Scenario**   | Verify error message is displayed when load fails part-way                                  |
| **Preconditions**   | Mock API returns a 5xx error during upload                                                  |
| **Test Steps**      | 1. Trigger upload with mocked failure response<br>2. Observe error message display          |
| **Test Data**       | Mock API response: `500 Internal Server Error`                                              |
| **Expected Result** | Error message "The file could not be loaded. Nothing was changed." is displayed prominently |
| **Priority**        | High                                                                                        |
| **Test Type**       | Error Handling                                                                              |

---

## US2.3 - Load Summary and Refused Files

### TC-FE-2-017: Client-Side File Size Validation (Under Limit)

| Field               | Details                                                                         |
| ------------------- | ------------------------------------------------------------------------------- |
| **Test Case ID**    | TC-FE-2-017                                                                     |
| **Test Scenario**   | Verify files under 5 MB pass client-side validation                             |
| **Preconditions**   | User is on the results load page                                                |
| **Test Steps**      | 1. Select a CSV file of 4 MB<br>2. Click upload button<br>3. Observe validation |
| **Test Data**       | File size: 4 MB (4,194,304 bytes)                                               |
| **Expected Result** | No client-side error; upload proceeds                                           |
| **Priority**        | High                                                                            |
| **Test Type**       | Validation                                                                      |

### TC-FE-2-018: Client-Side File Size Validation (At Limit)

| Field               | Details                                                                                 |
| ------------------- | --------------------------------------------------------------------------------------- |
| **Test Case ID**    | TC-FE-2-018                                                                             |
| **Test Scenario**   | Verify files exactly at 5 MB pass client-side validation                                |
| **Preconditions**   | User is on the results load page                                                        |
| **Test Steps**      | 1. Select a CSV file of exactly 5 MB<br>2. Click upload button<br>3. Observe validation |
| **Test Data**       | File size: 5 MB (5,242,880 bytes)                                                       |
| **Expected Result** | No client-side error; upload proceeds                                                   |
| **Priority**        | High                                                                                    |
| **Test Type**       | Boundary                                                                                |

### TC-FE-2-019: Client-Side File Size Validation (Over Limit)

| Field               | Details                                                                                      |
| ------------------- | -------------------------------------------------------------------------------------------- |
| **Test Case ID**    | TC-FE-2-019                                                                                  |
| **Test Scenario**   | Verify files over 5 MB are rejected with error message                                       |
| **Preconditions**   | User is on the results load page                                                             |
| **Test Steps**      | 1. Select a CSV file of 5.1 MB<br>2. Click upload button<br>3. Observe error message         |
| **Test Data**       | File size: 5.1 MB (5,347,737 bytes)                                                          |
| **Expected Result** | Error message displayed: "Files are limited to 5 MB and 5,000 rows"; upload does not proceed |
| **Priority**        | High                                                                                         |
| **Test Type**       | Validation / Boundary                                                                        |

### TC-FE-2-020: Display Refusal Message for Empty File

| Field               | Details                                                                                   |
| ------------------- | ----------------------------------------------------------------------------------------- |
| **Test Case ID**    | TC-FE-2-020                                                                               |
| **Test Scenario**   | Verify error message is displayed for empty file response from backend                    |
| **Preconditions**   | Mock API returns 400 error with "empty file" message                                      |
| **Test Steps**      | 1. Trigger upload with mocked empty file response<br>2. Observe error message             |
| **Test Data**       | Mock response: `400 Bad Request - "File is empty"`                                        |
| **Expected Result** | Error message naming "File is empty" is displayed; stored data unchanged indication shown |
| **Priority**        | High                                                                                      |
| **Test Type**       | Error Handling                                                                            |

### TC-FE-2-021: Display Refusal Message for Missing Header

| Field               | Details                                                                           |
| ------------------- | --------------------------------------------------------------------------------- |
| **Test Case ID**    | TC-FE-2-021                                                                       |
| **Test Scenario**   | Verify error message is displayed for file without header row                     |
| **Preconditions**   | Mock API returns 400 error with "missing header" message                          |
| **Test Steps**      | 1. Trigger upload with mocked missing header response<br>2. Observe error message |
| **Test Data**       | Mock response: `400 Bad Request - "Missing required header row"`                  |
| **Expected Result** | Error message naming missing header problem is displayed                          |
| **Priority**        | High                                                                              |
| **Test Type**       | Error Handling                                                                    |

### TC-FE-2-022: Display Refusal Message for Non-CSV File

| Field               | Details                                                                              |
| ------------------- | ------------------------------------------------------------------------------------ |
| **Test Case ID**    | TC-FE-2-022                                                                          |
| **Test Scenario**   | Verify error message is displayed for non-CSV file type                              |
| **Preconditions**   | Mock API returns 400 error with "invalid file type" message                          |
| **Test Steps**      | 1. Trigger upload with mocked invalid file type response<br>2. Observe error message |
| **Test Data**       | Mock response: `400 Bad Request - "File must be CSV format"`                         |
| **Expected Result** | Error message naming "File must be CSV format" is displayed                          |
| **Priority**        | High                                                                                 |
| **Test Type**       | Error Handling                                                                       |

### TC-FE-2-023: Display Refusal Message for Row Count Over Limit

| Field               | Details                                                                       |
| ------------------- | ----------------------------------------------------------------------------- |
| **Test Case ID**    | TC-FE-2-023                                                                   |
| **Test Scenario**   | Verify error message is displayed for files over 5,000 rows                   |
| **Preconditions**   | Mock API returns 400 error with "row limit exceeded" message                  |
| **Test Steps**      | 1. Trigger upload with mocked row limit response<br>2. Observe error message  |
| **Test Data**       | Mock response: `400 Bad Request - "Files are limited to 5 MB and 5,000 rows"` |
| **Expected Result** | Error message "Files are limited to 5 MB and 5,000 rows" is displayed         |
| **Priority**        | High                                                                          |
| **Test Type**       | Error Handling                                                                |

### TC-FE-2-024: Display Load Summary Panel

| Field               | Details                                                                        |
| ------------------- | ------------------------------------------------------------------------------ |
| **Test Case ID**    | TC-FE-2-024                                                                    |
| **Test Scenario**   | Verify load summary panel appears after successful upload                      |
| **Preconditions**   | Mock API returns successful upload response with summary                       |
| **Test Steps**      | 1. Trigger upload with mocked success response<br>2. Observe summary panel     |
| **Test Data**       | Mock summary: `{rows_read: 10, added: 9, updated: 0, rejected: 1, flagged: 2}` |
| **Expected Result** | Summary panel is displayed with section for each count                         |
| **Priority**        | High                                                                           |
| **Test Type**       | UI                                                                             |

### TC-FE-2-025: Display Rows Read Count

| Field               | Details                                 |
| ------------------- | --------------------------------------- |
| **Test Case ID**    | TC-FE-2-025                             |
| **Test Scenario**   | Verify summary displays rows read count |
| **Preconditions**   | Load summary data is available          |
| **Test Steps**      | 1. Observe summary panel                |
| **Test Data**       | Mock summary: `{rows_read: 10, ...}`    |
| **Expected Result** | Summary shows "Rows read: 10"           |
| **Priority**        | High                                    |
| **Test Type**       | UI                                      |

### TC-FE-2-026: Display Added Count

| Field               | Details                             |
| ------------------- | ----------------------------------- |
| **Test Case ID**    | TC-FE-2-026                         |
| **Test Scenario**   | Verify summary displays added count |
| **Preconditions**   | Load summary data is available      |
| **Test Steps**      | 1. Observe summary panel            |
| **Test Data**       | Mock summary: `{added: 9, ...}`     |
| **Expected Result** | Summary shows "Added: 9"            |
| **Priority**        | High                                |
| **Test Type**       | UI                                  |

### TC-FE-2-027: Display Updated Count

| Field               | Details                               |
| ------------------- | ------------------------------------- |
| **Test Case ID**    | TC-FE-2-027                           |
| **Test Scenario**   | Verify summary displays updated count |
| **Preconditions**   | Load summary data is available        |
| **Test Steps**      | 1. Observe summary panel              |
| **Test Data**       | Mock summary: `{updated: 3, ...}`     |
| **Expected Result** | Summary shows "Updated: 3"            |
| **Priority**        | High                                  |
| **Test Type**       | UI                                    |

### TC-FE-2-028: Display Rejected Count and Details

| Field               | Details                                                                           |
| ------------------- | --------------------------------------------------------------------------------- |
| **Test Case ID**    | TC-FE-2-028                                                                       |
| **Test Scenario**   | Verify summary displays rejected count with row number and reason                 |
| **Preconditions**   | Load summary data includes rejected rows                                          |
| **Test Steps**      | 1. Observe summary panel rejected section                                         |
| **Test Data**       | Mock summary: `{rejected: 1, rejected_rows: [{row: 5, reason: "No patient ID"}]}` |
| **Expected Result** | Summary shows "Rejected: 1" with detail "Row 5: No patient ID"                    |
| **Priority**        | High                                                                              |
| **Test Type**       | UI                                                                                |

### TC-FE-2-029: Display Flagged Count

| Field               | Details                               |
| ------------------- | ------------------------------------- |
| **Test Case ID**    | TC-FE-2-029                           |
| **Test Scenario**   | Verify summary displays flagged count |
| **Preconditions**   | Load summary data is available        |
| **Test Steps**      | 1. Observe summary panel              |
| **Test Data**       | Mock summary: `{flagged: 2, ...}`     |
| **Expected Result** | Summary shows "Flagged: 2"            |
| **Priority**        | High                                  |
| **Test Type**       | UI                                    |

### TC-FE-2-030: Display Special Characters in Notes

| Field               | Details                                                                                                 |
| ------------------- | ------------------------------------------------------------------------------------------------------- |
| **Test Case ID**    | TC-FE-2-030                                                                                             |
| **Test Scenario**   | Verify notes with special characters (comma, quotes, line breaks) are displayed correctly               |
| **Preconditions**   | Mock result item contains note with special characters                                                  |
| **Test Steps**      | 1. Render result item with note: `"Patient said, \"call back\"\nNext week"` <br>2. Observe note display |
| **Test Data**       | Note: `"Patient said, \"call back\"\nNext week"`                                                        |
| **Expected Result** | Note is displayed as plain text exactly as written, with comma, quotes, and line break preserved        |
| **Priority**        | Medium                                                                                                  |
| **Test Type**       | Display                                                                                                 |

### TC-FE-2-031: Display Upload Timeout Error

| Field               | Details                                                                                     |
| ------------------- | ------------------------------------------------------------------------------------------- |
| **Test Case ID**    | TC-FE-2-031                                                                                 |
| **Test Scenario**   | Verify timeout error message is displayed after 30 seconds                                  |
| **Preconditions**   | Mock API request does not respond within 30 seconds                                         |
| **Test Steps**      | 1. Trigger upload with mocked timeout<br>2. Wait 30 seconds<br>3. Observe error message     |
| **Test Data**       | Mock timeout after 30 seconds                                                               |
| **Expected Result** | Error message "Request timed out. Please try again." is displayed; loading state is cleared |
| **Priority**        | High                                                                                        |
| **Test Type**       | Error Handling                                                                              |

### TC-FE-2-032: Clear File Selection After Successful Upload

| Field               | Details                                                                      |
| ------------------- | ---------------------------------------------------------------------------- |
| **Test Case ID**    | TC-FE-2-032                                                                  |
| **Test Scenario**   | Verify file input is cleared after successful upload                         |
| **Preconditions**   | Mock API returns successful response                                         |
| **Test Steps**      | 1. Select and upload a file successfully<br>2. Observe file input state      |
| **Test Data**       | Valid CSV file                                                               |
| **Expected Result** | File input is cleared; no file name is displayed; user can select a new file |
| **Priority**        | Medium                                                                       |
| **Test Type**       | UX                                                                           |

### TC-FE-2-033: Display Summary Close Button

| Field               | Details                                              |
| ------------------- | ---------------------------------------------------- |
| **Test Case ID**    | TC-FE-2-033                                          |
| **Test Scenario**   | Verify summary panel has a close or dismiss button   |
| **Preconditions**   | Summary panel is displayed after upload              |
| **Test Steps**      | 1. Observe summary panel<br>2. Look for close button |
| **Test Data**       | None                                                 |
| **Expected Result** | Summary panel displays a close or "X" button         |
| **Priority**        | Low                                                  |
| **Test Type**       | UI / UX                                              |

### TC-FE-2-034: Close Summary Panel

| Field               | Details                                                 |
| ------------------- | ------------------------------------------------------- |
| **Test Case ID**    | TC-FE-2-034                                             |
| **Test Scenario**   | Verify clicking close button dismisses summary panel    |
| **Preconditions**   | Summary panel is displayed                              |
| **Test Steps**      | 1. Click close button<br>2. Observe summary panel state |
| **Test Data**       | None                                                    |
| **Expected Result** | Summary panel is hidden or dismissed                    |
| **Priority**        | Low                                                     |
| **Test Type**       | Functional                                              |

---

## US2.4 - Missing Information Flagged

### TC-FE-2-035: Display Missing Information Reason on Result Row

| Field               | Details                                                                                        |
| ------------------- | ---------------------------------------------------------------------------------------------- |
| **Test Case ID**    | TC-FE-2-035                                                                                    |
| **Test Scenario**   | Verify result row displays missing information reason                                          |
| **Preconditions**   | Mock result item has missing information flag                                                  |
| **Test Steps**      | 1. Render result item with reason: `"Missing information: value"`<br>2. Observe reason display |
| **Test Data**       | Mock result: `{patientId: "P001", reason: "Missing information: value"}`                       |
| **Expected Result** | Result row displays "Missing information: value" prominently                                   |
| **Priority**        | High                                                                                           |
| **Test Type**       | Display                                                                                        |

### TC-FE-2-036: Display Missing Value Reason

| Field               | Details                                                                            |
| ------------------- | ---------------------------------------------------------------------------------- |
| **Test Case ID**    | TC-FE-2-036                                                                        |
| **Test Scenario**   | Verify "Missing information: value" reason is displayed                            |
| **Preconditions**   | Mock result item flagged for missing value                                         |
| **Test Steps**      | 1. Render result with reason: `"Missing information: value"`<br>2. Observe display |
| **Test Data**       | Mock result with missing value flag                                                |
| **Expected Result** | Reason "Missing information: value" is displayed                                   |
| **Priority**        | High                                                                               |
| **Test Type**       | Display                                                                            |

### TC-FE-2-037: Display Missing Test Type Reason

| Field               | Details                                                                                        |
| ------------------- | ---------------------------------------------------------------------------------------------- |
| **Test Case ID**    | TC-FE-2-037                                                                                    |
| **Test Scenario**   | Verify "Missing information: Unknown test type" reason is displayed                            |
| **Preconditions**   | Mock result item flagged for unknown test type                                                 |
| **Test Steps**      | 1. Render result with reason: `"Missing information: Unknown test type"`<br>2. Observe display |
| **Test Data**       | Mock result: `{testType: "Vitamin D", reason: "Missing information: Unknown test type"}`       |
| **Expected Result** | Reason "Missing information: Unknown test type" is displayed                                   |
| **Priority**        | High                                                                                           |
| **Test Type**       | Display                                                                                        |

### TC-FE-2-038: Display Missing Date Ordered Reason

| Field               | Details                                                                                   |
| ------------------- | ----------------------------------------------------------------------------------------- |
| **Test Case ID**    | TC-FE-2-038                                                                               |
| **Test Scenario**   | Verify "Missing information: date_ordered" reason is displayed                            |
| **Preconditions**   | Mock result item flagged for missing or invalid date ordered                              |
| **Test Steps**      | 1. Render result with reason: `"Missing information: date_ordered"`<br>2. Observe display |
| **Test Data**       | Mock result with invalid date ordered flag                                                |
| **Expected Result** | Reason "Missing information: date_ordered" is displayed                                   |
| **Priority**        | High                                                                                      |
| **Test Type**       | Display                                                                                   |

### TC-FE-2-039: Display Check With Lab Step

| Field               | Details                                                                                     |
| ------------------- | ------------------------------------------------------------------------------------------- |
| **Test Case ID**    | TC-FE-2-039                                                                                 |
| **Test Scenario**   | Verify result with missing value displays "Check with lab" step                             |
| **Preconditions**   | Mock result item flagged for missing value                                                  |
| **Test Steps**      | 1. Render result with missing value and step: `"Check with lab"`<br>2. Observe step display |
| **Test Data**       | Mock result: `{reason: "Missing information: value", step: "Check with lab"}`               |
| **Expected Result** | Step "Check with lab" is displayed alongside reason                                         |
| **Priority**        | High                                                                                        |
| **Test Type**       | Display                                                                                     |

### TC-FE-2-040: Display Result Without Band for Unknown Test Type

| Field               | Details                                                                     |
| ------------------- | --------------------------------------------------------------------------- |
| **Test Case ID**    | TC-FE-2-040                                                                 |
| **Test Scenario**   | Verify result with unknown test type displays no band indicator             |
| **Preconditions**   | Mock result item flagged for unknown test type                              |
| **Test Steps**      | 1. Render result with unknown test type<br>2. Observe band/status indicator |
| **Test Data**       | Mock result: `{testType: "Vitamin D", band: null}`                          |
| **Expected Result** | No band indicator (e.g., color badge) is displayed for the result           |
| **Priority**        | Medium                                                                      |
| **Test Type**       | Display                                                                     |

### TC-FE-2-041: Display Result Without Band for Unit Mismatch

| Field               | Details                                                                                                     |
| ------------------- | ----------------------------------------------------------------------------------------------------------- |
| **Test Case ID**    | TC-FE-2-041                                                                                                 |
| **Test Scenario**   | Verify result with unit mismatch displays no band indicator                                                 |
| **Preconditions**   | Mock result item flagged for unit mismatch                                                                  |
| **Test Steps**      | 1. Render result with unit mismatch (e.g., glucose in mmol/L)<br>2. Observe band/status indicator           |
| **Test Data**       | Mock result: `{testType: "Glucose", value: "5.5 mmol/L", band: null, reason: "Missing information: value"}` |
| **Expected Result** | No band indicator is displayed; reason shows missing information                                            |
| **Priority**        | Medium                                                                                                      |
| **Test Type**       | Display                                                                                                     |

### TC-FE-2-042: Display Multiple Missing Information Flags

| Field               | Details                                                                            |
| ------------------- | ---------------------------------------------------------------------------------- |
| **Test Case ID**    | TC-FE-2-042                                                                        |
| **Test Scenario**   | Verify result can display multiple missing information reasons (if applicable)     |
| **Preconditions**   | Mock result item has multiple missing information flags                            |
| **Test Steps**      | 1. Render result with multiple reasons<br>2. Observe display                       |
| **Test Data**       | Mock result: `{reason: "Missing information: value, date_ordered"}`                |
| **Expected Result** | All missing information reasons are displayed clearly (comma-separated or as list) |
| **Priority**        | Low                                                                                |
| **Test Type**       | Display                                                                            |

---

## Cross-Cutting Frontend Tests

### TC-FE-2-043: Responsive Design - Mobile View

| Field               | Details                                                                                                                       |
| ------------------- | ----------------------------------------------------------------------------------------------------------------------------- |
| **Test Case ID**    | TC-FE-2-043                                                                                                                   |
| **Test Scenario**   | Verify file upload and results list display correctly on mobile viewport                                                      |
| **Preconditions**   | Browser viewport set to mobile size (e.g., 375px width)                                                                       |
| **Test Steps**      | 1. Resize browser to mobile viewport<br>2. Observe file upload control<br>3. Observe results list<br>4. Observe summary panel |
| **Test Data**       | None                                                                                                                          |
| **Expected Result** | All UI elements are accessible and readable; no horizontal scrolling required                                                 |
| **Priority**        | Medium                                                                                                                        |
| **Test Type**       | Responsive / UI                                                                                                               |

### TC-FE-2-044: Responsive Design - Tablet View

| Field               | Details                                                                  |
| ------------------- | ------------------------------------------------------------------------ |
| **Test Case ID**    | TC-FE-2-044                                                              |
| **Test Scenario**   | Verify file upload and results list display correctly on tablet viewport |
| **Preconditions**   | Browser viewport set to tablet size (e.g., 768px width)                  |
| **Test Steps**      | 1. Resize browser to tablet viewport<br>2. Observe layout and usability  |
| **Test Data**       | None                                                                     |
| **Expected Result** | Layout adapts appropriately; all elements are usable                     |
| **Priority**        | Medium                                                                   |
| **Test Type**       | Responsive / UI                                                          |

### TC-FE-2-045: Keyboard Navigation - File Upload

| Field               | Details                                                                                                                    |
| ------------------- | -------------------------------------------------------------------------------------------------------------------------- |
| **Test Case ID**    | TC-FE-2-045                                                                                                                |
| **Test Scenario**   | Verify file upload control is accessible via keyboard                                                                      |
| **Preconditions**   | User is on results load page                                                                                               |
| **Test Steps**      | 1. Use Tab key to navigate to file upload control<br>2. Press Enter or Space to activate<br>3. Use keyboard to select file |
| **Test Data**       | None                                                                                                                       |
| **Expected Result** | File upload control can be focused and activated using keyboard only                                                       |
| **Priority**        | Medium                                                                                                                     |
| **Test Type**       | Accessibility                                                                                                              |

### TC-FE-2-046: Keyboard Navigation - Load Mode Selection

| Field               | Details                                                                                                        |
| ------------------- | -------------------------------------------------------------------------------------------------------------- |
| **Test Case ID**    | TC-FE-2-046                                                                                                    |
| **Test Scenario**   | Verify load mode options are accessible via keyboard                                                           |
| **Preconditions**   | User is on results load page                                                                                   |
| **Test Steps**      | 1. Use Tab to navigate to load mode options<br>2. Use arrow keys to select option<br>3. Press Space to confirm |
| **Test Data**       | None                                                                                                           |
| **Expected Result** | Load mode radio buttons or dropdown can be navigated and selected using keyboard                               |
| **Priority**        | Medium                                                                                                         |
| **Test Type**       | Accessibility                                                                                                  |

### TC-FE-2-047: Keyboard Navigation - Confirmation Dialog

| Field               | Details                                                                                                 |
| ------------------- | ------------------------------------------------------------------------------------------------------- |
| **Test Case ID**    | TC-FE-2-047                                                                                             |
| **Test Scenario**   | Verify confirmation dialog buttons are accessible via keyboard                                          |
| **Preconditions**   | Clear confirmation dialog is displayed                                                                  |
| **Test Steps**      | 1. Use Tab to navigate between Cancel and Continue buttons<br>2. Press Enter to activate focused button |
| **Test Data**       | None                                                                                                    |
| **Expected Result** | Dialog buttons can be navigated and activated using keyboard; Escape key closes dialog (same as Cancel) |
| **Priority**        | Medium                                                                                                  |
| **Test Type**       | Accessibility                                                                                           |

### TC-FE-2-048: Screen Reader - File Upload Label

| Field               | Details                                                                                |
| ------------------- | -------------------------------------------------------------------------------------- |
| **Test Case ID**    | TC-FE-2-048                                                                            |
| **Test Scenario**   | Verify file upload control has accessible label for screen readers                     |
| **Preconditions**   | Screen reader is active                                                                |
| **Test Steps**      | 1. Navigate to file upload control using screen reader<br>2. Listen to announced label |
| **Test Data**       | None                                                                                   |
| **Expected Result** | Screen reader announces a clear label (e.g., "Choose CSV file to upload")              |
| **Priority**        | Medium                                                                                 |
| **Test Type**       | Accessibility                                                                          |

### TC-FE-2-049: Screen Reader - Loading State Announcement

| Field               | Details                                                                      |
| ------------------- | ---------------------------------------------------------------------------- |
| **Test Case ID**    | TC-FE-2-049                                                                  |
| **Test Scenario**   | Verify loading state is announced to screen readers                          |
| **Preconditions**   | Screen reader is active; file upload is initiated                            |
| **Test Steps**      | 1. Initiate file upload<br>2. Listen for screen reader announcement          |
| **Test Data**       | None                                                                         |
| **Expected Result** | Screen reader announces "Loading" or "Uploading file" (via ARIA live region) |
| **Priority**        | Medium                                                                       |
| **Test Type**       | Accessibility                                                                |

### TC-FE-2-050: Screen Reader - Error Message Announcement

| Field               | Details                                                                                      |
| ------------------- | -------------------------------------------------------------------------------------------- |
| **Test Case ID**    | TC-FE-2-050                                                                                  |
| **Test Scenario**   | Verify error messages are announced to screen readers                                        |
| **Preconditions**   | Screen reader is active; error condition occurs                                              |
| **Test Steps**      | 1. Trigger an error (e.g., file size over limit)<br>2. Listen for screen reader announcement |
| **Test Data**       | File over 5 MB                                                                               |
| **Expected Result** | Screen reader announces error message immediately (via ARIA live region with role="alert")   |
| **Priority**        | Medium                                                                                       |
| **Test Type**       | Accessibility                                                                                |

### TC-FE-2-051: Focus Management - After Dialog Close

| Field               | Details                                                                |
| ------------------- | ---------------------------------------------------------------------- |
| **Test Case ID**    | TC-FE-2-051                                                            |
| **Test Scenario**   | Verify focus returns to trigger element after dialog closes            |
| **Preconditions**   | Confirmation dialog is open                                            |
| **Test Steps**      | 1. Close dialog by clicking Cancel<br>2. Observe keyboard focus        |
| **Test Data**       | None                                                                   |
| **Expected Result** | Focus returns to upload button or file input that triggered the dialog |
| **Priority**        | Low                                                                    |
| **Test Type**       | Accessibility / UX                                                     |

### TC-FE-2-052: Browser Compatibility - Chrome

| Field               | Details                                                                                    |
| ------------------- | ------------------------------------------------------------------------------------------ |
| **Test Case ID**    | TC-FE-2-052                                                                                |
| **Test Scenario**   | Verify file upload and display work correctly in Chrome                                    |
| **Preconditions**   | Latest version of Chrome browser                                                           |
| **Test Steps**      | 1. Open application in Chrome<br>2. Perform file upload flow<br>3. Observe all UI elements |
| **Test Data**       | Valid CSV file                                                                             |
| **Expected Result** | All features work as expected; no console errors                                           |
| **Priority**        | High                                                                                       |
| **Test Type**       | Compatibility                                                                              |

### TC-FE-2-053: Browser Compatibility - Firefox

| Field               | Details                                                                                     |
| ------------------- | ------------------------------------------------------------------------------------------- |
| **Test Case ID**    | TC-FE-2-053                                                                                 |
| **Test Scenario**   | Verify file upload and display work correctly in Firefox                                    |
| **Preconditions**   | Latest version of Firefox browser                                                           |
| **Test Steps**      | 1. Open application in Firefox<br>2. Perform file upload flow<br>3. Observe all UI elements |
| **Test Data**       | Valid CSV file                                                                              |
| **Expected Result** | All features work as expected; no console errors                                            |
| **Priority**        | High                                                                                        |
| **Test Type**       | Compatibility                                                                               |

### TC-FE-2-054: Browser Compatibility - Safari

| Field               | Details                                                                                    |
| ------------------- | ------------------------------------------------------------------------------------------ |
| **Test Case ID**    | TC-FE-2-054                                                                                |
| **Test Scenario**   | Verify file upload and display work correctly in Safari                                    |
| **Preconditions**   | Latest version of Safari browser                                                           |
| **Test Steps**      | 1. Open application in Safari<br>2. Perform file upload flow<br>3. Observe all UI elements |
| **Test Data**       | Valid CSV file                                                                             |
| **Expected Result** | All features work as expected; no console errors                                           |
| **Priority**        | Medium                                                                                     |
| **Test Type**       | Compatibility                                                                              |

### TC-FE-2-055: Console Error Check

| Field               | Details                                                            |
| ------------------- | ------------------------------------------------------------------ |
| **Test Case ID**    | TC-FE-2-055                                                        |
| **Test Scenario**   | Verify no console errors during normal file upload flow            |
| **Preconditions**   | Browser console is open                                            |
| **Test Steps**      | 1. Perform complete file upload flow<br>2. Observe browser console |
| **Test Data**       | Valid CSV file                                                     |
| **Expected Result** | No JavaScript errors or warnings in console                        |
| **Priority**        | High                                                               |
| **Test Type**       | Functional                                                         |

---

## Edge Cases and Boundary Tests

### TC-FE-2-056: File Input - Multiple File Selection Blocked

| Field               | Details                                                                                          |
| ------------------- | ------------------------------------------------------------------------------------------------ |
| **Test Case ID**    | TC-FE-2-056                                                                                      |
| **Test Scenario**   | Verify file input does not allow multiple file selection                                         |
| **Preconditions**   | User is on results load page                                                                     |
| **Test Steps**      | 1. Attempt to select multiple files using Ctrl+Click or Shift+Click<br>2. Observe file selection |
| **Test Data**       | Multiple CSV files                                                                               |
| **Expected Result** | Only one file can be selected at a time (input does not have `multiple` attribute)               |
| **Priority**        | Low                                                                                              |
| **Test Type**       | Functional                                                                                       |

### TC-FE-2-057: File Name with Special Characters

| Field               | Details                                                                             |
| ------------------- | ----------------------------------------------------------------------------------- |
| **Test Case ID**    | TC-FE-2-057                                                                         |
| **Test Scenario**   | Verify file name with special characters is displayed correctly                     |
| **Preconditions**   | User selects a file with special characters in name                                 |
| **Test Steps**      | 1. Select file named: `results & data (2024).csv`<br>2. Observe displayed file name |
| **Test Data**       | File name: `results & data (2024).csv`                                              |
| **Expected Result** | File name is displayed correctly without encoding issues                            |
| **Priority**        | Low                                                                                 |
| **Test Type**       | Display                                                                             |

### TC-FE-2-058: File Size Exactly at Boundary (5,242,880 bytes)

| Field               | Details                                                            |
| ------------------- | ------------------------------------------------------------------ |
| **Test Case ID**    | TC-FE-2-058                                                        |
| **Test Scenario**   | Verify file of exactly 5,242,880 bytes passes validation           |
| **Preconditions**   | User selects file of exactly 5 MB                                  |
| **Test Steps**      | 1. Select file of exactly 5,242,880 bytes<br>2. Observe validation |
| **Test Data**       | File size: 5,242,880 bytes                                         |
| **Expected Result** | File passes client-side validation; upload proceeds                |
| **Priority**        | High                                                               |
| **Test Type**       | Boundary                                                           |

### TC-FE-2-059: File Size One Byte Over (5,242,881 bytes)

| Field               | Details                                                    |
| ------------------- | ---------------------------------------------------------- |
| **Test Case ID**    | TC-FE-2-059                                                |
| **Test Scenario**   | Verify file of 5,242,881 bytes is rejected                 |
| **Preconditions**   | User selects file of 5,242,881 bytes                       |
| **Test Steps**      | 1. Select file of 5,242,881 bytes<br>2. Observe validation |
| **Test Data**       | File size: 5,242,881 bytes                                 |
| **Expected Result** | Client-side validation rejects file with error message     |
| **Priority**        | High                                                       |
| **Test Type**       | Boundary                                                   |

### TC-FE-2-060: Rapid Successive Uploads

| Field               | Details                                                                                      |
| ------------------- | -------------------------------------------------------------------------------------------- |
| **Test Case ID**    | TC-FE-2-060                                                                                  |
| **Test Scenario**   | Verify rapid successive upload clicks are handled correctly                                  |
| **Preconditions**   | User has selected a file                                                                     |
| **Test Steps**      | 1. Click upload button rapidly 5 times<br>2. Observe upload requests                         |
| **Test Data**       | Valid CSV file                                                                               |
| **Expected Result** | Only one upload request is sent; button is disabled after first click until upload completes |
| **Priority**        | Medium                                                                                       |
| **Test Type**       | Functional / UX                                                                              |

### TC-FE-2-061: Cancel During Upload

| Field               | Details                                                                                                                                            |
| ------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Test Case ID**    | TC-FE-2-061                                                                                                                                        |
| **Test Scenario**   | Verify user can cancel upload in progress (if cancel button exists)                                                                                |
| **Preconditions**   | Upload is in progress                                                                                                                              |
| **Test Steps**      | 1. Initiate file upload<br>2. Click cancel button (if provided)<br>3. Observe upload state                                                         |
| **Test Data**       | Valid CSV file                                                                                                                                     |
| **Expected Result** | If cancel functionality exists: upload is aborted, loading state is cleared, error message shown. If not: button is simply disabled during upload. |
| **Priority**        | Low                                                                                                                                                |
| **Test Type**       | Functional                                                                                                                                         |

### TC-FE-2-062: Empty String in Load Mode Selection

| Field               | Details                                                                    |
| ------------------- | -------------------------------------------------------------------------- |
| **Test Case ID**    | TC-FE-2-062                                                                |
| **Test Scenario**   | Verify load mode cannot be unselected or set to empty                      |
| **Preconditions**   | Load mode is selected                                                      |
| **Test Steps**      | 1. Attempt to deselect both load mode options<br>2. Observe state          |
| **Test Data**       | None                                                                       |
| **Expected Result** | One load mode option remains selected at all times (radio button behavior) |
| **Priority**        | Low                                                                        |
| **Test Type**       | Validation                                                                 |

### TC-FE-2-063: Summary Panel with Zero Counts

| Field               | Details                                                                                                                |
| ------------------- | ---------------------------------------------------------------------------------------------------------------------- |
| **Test Case ID**    | TC-FE-2-063                                                                                                            |
| **Test Scenario**   | Verify summary panel displays correctly when all counts are zero                                                       |
| **Preconditions**   | Mock response with all zero counts                                                                                     |
| **Test Steps**      | 1. Trigger upload with response: `{rows_read: 0, added: 0, updated: 0, rejected: 0, flagged: 0}`<br>2. Observe summary |
| **Test Data**       | Zero count summary                                                                                                     |
| **Expected Result** | Summary displays "Rows read: 0, Added: 0, Updated: 0, Rejected: 0, Flagged: 0"                                         |
| **Priority**        | Low                                                                                                                    |
| **Test Type**       | Edge Case                                                                                                              |

### TC-FE-2-064: Very Long File Name Display

| Field               | Details                                                                                                                     |
| ------------------- | --------------------------------------------------------------------------------------------------------------------------- |
| **Test Case ID**    | TC-FE-2-064                                                                                                                 |
| **Test Scenario**   | Verify very long file name is displayed with truncation or wrapping                                                         |
| **Preconditions**   | User selects file with very long name                                                                                       |
| **Test Steps**      | 1. Select file: `this_is_a_very_long_file_name_that_exceeds_normal_display_width_for_ui_elements.csv`<br>2. Observe display |
| **Test Data**       | Long file name (100+ characters)                                                                                            |
| **Expected Result** | File name is truncated with ellipsis or wrapped appropriately without breaking layout                                       |
| **Priority**        | Low                                                                                                                         |
| **Test Type**       | UI                                                                                                                          |

### TC-FE-2-065: Network Offline During Upload

| Field               | Details                                                                                                    |
| ------------------- | ---------------------------------------------------------------------------------------------------------- |
| **Test Case ID**    | TC-FE-2-065                                                                                                |
| **Test Scenario**   | Verify error handling when network goes offline during upload                                              |
| **Preconditions**   | Network connection is available; upload is initiated                                                       |
| **Test Steps**      | 1. Initiate upload<br>2. Simulate network offline (browser dev tools or mock)<br>3. Observe error handling |
| **Test Data**       | Valid CSV file                                                                                             |
| **Expected Result** | Error message "Network error. Please check your connection and try again." is displayed                    |
| **Priority**        | Medium                                                                                                     |
| **Test Type**       | Error Handling                                                                                             |

---

## Summary Statistics

- **Total Frontend Test Cases**: 65
- **High Priority**: 46
- **Medium Priority**: 15
- **Low Priority**: 4
- **Coverage Areas**:
  - UI Components: 15 test cases
  - Validation: 8 test cases
  - Error Handling: 10 test cases
  - Display Logic: 12 test cases
  - Accessibility: 7 test cases
  - Browser Compatibility: 3 test cases
  - Edge Cases: 10 test cases
