# Epic 2: Load Results - Integration Test Cases

## Test Coverage Summary

This document contains **end-to-end integration** test cases for Epic 2: Load Results. These tests require both the React frontend and FastAPI backend repos to be running and validate full workflows including API communication, data persistence, and cross-system behavior.

For frontend-only component and UI tests, see `Epic2-Frontend-TestCases.md`.

---

## US2.1 - Walking Skeleton: Load a File and See Open Items

### TC-INT-2-001: Load 5-Row CSV with 2 Abnormal Results

| Field               | Details                                                                                                                                                                                                                                                                            |
| ------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Test Case ID**    | TC-INT-2-001                                                                                                                                                                                                                                                                       |
| **Test Scenario**   | Verify 5-row synthetic CSV with 2 abnormal results loads and displays in Open tab (AC2.1.1)                                                                                                                                                                                        |
| **Preconditions**   | Both frontend and backend are running; database is empty                                                                                                                                                                                                                           |
| **Test Steps**      | 1. Navigate to results load page<br>2. Select 5-row CSV file with 2 abnormal results<br>3. Select "Add on top" mode<br>4. Click upload button<br>5. Wait for upload to complete<br>6. Navigate to Open tab<br>7. Verify 2 results are listed with patient ID, test type, and value |
| **Test Data**       | File: `synthetic_5_rows.csv` with 2 abnormal results (e.g., Glucose 200 mg/dL, HbA1c 9.5%)                                                                                                                                                                                         |
| **Expected Result** | Backend stores results; Open tab lists exactly 2 abnormal results showing patient ID, test type, and value for each                                                                                                                                                                |
| **Priority**        | High                                                                                                                                                                                                                                                                               |
| **Test Type**       | Integration / E2E                                                                                                                                                                                                                                                                  |

### TC-INT-2-002: Data Persistence After Browser Restart

| Field               | Details                                                                                                                                             |
| ------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Test Case ID**    | TC-INT-2-002                                                                                                                                        |
| **Test Scenario**   | Verify loaded results persist after browser is closed and reopened (AC2.1.2)                                                                        |
| **Preconditions**   | 5-row CSV with 2 abnormal results has been loaded successfully                                                                                      |
| **Test Steps**      | 1. Close browser completely<br>2. Reopen browser<br>3. Navigate to application<br>4. Navigate to Open tab<br>5. Verify same 2 results are displayed |
| **Test Data**       | Previously loaded results                                                                                                                           |
| **Expected Result** | Same 2 results are listed with identical patient ID, test type, and value; data persists in backend database                                        |
| **Priority**        | High                                                                                                                                                |
| **Test Type**       | Integration / Persistence                                                                                                                           |

### TC-INT-2-003: End-to-End Verification Command

| Field               | Details                                                                                                                                                                            |
| ------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Test Case ID**    | TC-INT-2-003                                                                                                                                                                       |
| **Test Scenario**   | Verify single E2E verification command loads file and finds results on page (AC2.1.3)                                                                                              |
| **Preconditions**   | Both apps running locally; E2E test script is configured                                                                                                                           |
| **Test Steps**      | 1. Clear any existing data<br>2. Run E2E verification command<br>3. Command loads 5-row CSV<br>4. Command navigates to Open tab<br>5. Command verifies 2 items are present on page |
| **Test Data**       | Synthetic 5-row CSV with 2 abnormal results                                                                                                                                        |
| **Expected Result** | E2E command passes; 2 results are found on the page with correct patient IDs                                                                                                       |
| **Priority**        | High                                                                                                                                                                               |
| **Test Type**       | E2E Automated                                                                                                                                                                      |

### TC-INT-2-004: Backend Stores All Result Fields

| Field               | Details                                                                                                                                                                                |
| ------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Test Case ID**    | TC-INT-2-004                                                                                                                                                                           |
| **Test Scenario**   | Verify backend stores all CSV fields correctly                                                                                                                                         |
| **Preconditions**   | Both apps running; database is empty                                                                                                                                                   |
| **Test Steps**      | 1. Load CSV with complete fields (patient_id, test_type, value, unit, date_ordered, lab, notes)<br>2. Query backend /worklist endpoint<br>3. Verify all fields are present in response |
| **Test Data**       | CSV row: `P001,Glucose,150,mg/dL,2024-01-15,LabCorp,"Fasting test"`                                                                                                                    |
| **Expected Result** | All fields are stored and returned correctly in worklist response                                                                                                                      |
| **Priority**        | High                                                                                                                                                                                   |
| **Test Type**       | Integration                                                                                                                                                                            |

### TC-INT-2-005: Frontend Fetches Worklist from Backend

| Field               | Details                                                                                                                         |
| ------------------- | ------------------------------------------------------------------------------------------------------------------------------- |
| **Test Case ID**    | TC-INT-2-005                                                                                                                    |
| **Test Scenario**   | Verify frontend successfully fetches worklist from backend GET /worklist                                                        |
| **Preconditions**   | Backend has stored results; frontend is running                                                                                 |
| **Test Steps**      | 1. Navigate to Open tab<br>2. Observe network request to /worklist<br>3. Verify 200 response<br>4. Verify results are displayed |
| **Test Data**       | None                                                                                                                            |
| **Expected Result** | Frontend makes GET /worklist request; receives 200 with result array; displays results on page                                  |
| **Priority**        | High                                                                                                                            |
| **Test Type**       | Integration                                                                                                                     |

---

## US2.2 - Clear Existing or Add On Top

### TC-INT-2-006: Clear Existing Removes All Data Before Loading

| Field               | Details                                                                                                                                                                                                                                         |
| ------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Test Case ID**    | TC-INT-2-006                                                                                                                                                                                                                                    |
| **Test Scenario**   | Verify "Clear existing" removes all results, marks, and ledgers before loading new file (AC2.2.1)                                                                                                                                               |
| **Preconditions**   | Backend has stored results, marks (some marked as Booked), and patient ledgers                                                                                                                                                                  |
| **Test Steps**      | 1. Navigate to load page<br>2. Select new CSV file<br>3. Select "Clear existing" mode<br>4. Confirm dialog with Continue<br>5. Wait for load to complete<br>6. Query backend for results, marks, ledgers<br>7. Verify only new file data exists |
| **Test Data**       | New CSV with different results                                                                                                                                                                                                                  |
| **Expected Result** | All previous results, marks, and ledgers are removed; only new file data is stored                                                                                                                                                              |
| **Priority**        | High                                                                                                                                                                                                                                            |
| **Test Type**       | Integration                                                                                                                                                                                                                                     |

### TC-INT-2-007: Clear Existing Dialog - Continue Flow

| Field               | Details                                                                                                                                                                                                                                                                                                 |
| ------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Test Case ID**    | TC-INT-2-007                                                                                                                                                                                                                                                                                            |
| **Test Scenario**   | Verify clicking Continue on Clear dialog proceeds with clearing and loading (AC2.2.1)                                                                                                                                                                                                                   |
| **Preconditions**   | Backend has stored data; user selects "Clear existing" and file                                                                                                                                                                                                                                         |
| **Test Steps**      | 1. Select "Clear existing" mode<br>2. Select CSV file<br>3. Click upload button<br>4. Verify dialog message: "This removes all results, marks and patient ledgers. Continue?"<br>5. Click Continue<br>6. Verify backend receives mode: 'clear_existing'<br>7. Verify data is cleared and new file loads |
| **Test Data**       | CSV file with 3 results                                                                                                                                                                                                                                                                                 |
| **Expected Result** | Dialog shows correct message; Continue triggers clear and load; backend clears old data before inserting new                                                                                                                                                                                            |
| **Priority**        | High                                                                                                                                                                                                                                                                                                    |
| **Test Type**       | Integration                                                                                                                                                                                                                                                                                             |

### TC-INT-2-008: Clear Existing Dialog - Cancel Flow

| Field               | Details                                                                                                                                                                                                                          |
| ------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Test Case ID**    | TC-INT-2-008                                                                                                                                                                                                                     |
| **Test Scenario**   | Verify clicking Cancel on Clear dialog aborts operation and nothing changes (AC2.2.1)                                                                                                                                            |
| **Preconditions**   | Backend has 5 stored results; user selects "Clear existing" and file                                                                                                                                                             |
| **Test Steps**      | 1. Select "Clear existing" mode<br>2. Select CSV file<br>3. Click upload button<br>4. Verify dialog appears<br>5. Click Cancel<br>6. Verify no API request is sent<br>7. Query backend and verify original 5 results still exist |
| **Test Data**       | None                                                                                                                                                                                                                             |
| **Expected Result** | Dialog closes; no upload request sent; backend data unchanged (5 results remain)                                                                                                                                                 |
| **Priority**        | High                                                                                                                                                                                                                             |
| **Test Type**       | Integration                                                                                                                                                                                                                      |

### TC-INT-2-009: Add On Top Updates Duplicate Result

| Field               | Details                                                                                                                                                                                                                                                        |
| ------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Test Case ID**    | TC-INT-2-009                                                                                                                                                                                                                                                   |
| **Test Scenario**   | Verify duplicate result (same patient ID, test type, date ordered, lab) is updated, keeps mark, counted as "updated" (AC2.2.2)                                                                                                                                 |
| **Preconditions**   | Backend has result: patient P001, Glucose, 2024-01-15, LabCorp, marked as Booked                                                                                                                                                                               |
| **Test Steps**      | 1. Load CSV with same result but value changed from 150 to 160 mg/dL<br>2. Select "Add on top" mode<br>3. Upload file<br>4. Verify summary shows "Updated: 1"<br>5. Query backend for result<br>6. Verify value is 160 mg/dL<br>7. Verify mark is still Booked |
| **Test Data**       | CSV row: `P001,Glucose,160,mg/dL,2024-01-15,LabCorp,""`                                                                                                                                                                                                        |
| **Expected Result** | Result value updated to 160 mg/dL; mark remains Booked; summary shows updated: 1                                                                                                                                                                               |
| **Priority**        | High                                                                                                                                                                                                                                                           |
| **Test Type**       | Integration                                                                                                                                                                                                                                                    |

### TC-INT-2-010: Add On Top Preserves Contact Attempts and Marks

| Field               | Details                                                                                                                                                                                                                                 |
| ------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Test Case ID**    | TC-INT-2-010                                                                                                                                                                                                                            |
| **Test Scenario**   | Verify re-adding same file preserves patient ledger contact attempts and manual marks (AC2.2.3)                                                                                                                                         |
| **Preconditions**   | Result with 2 file contact attempts (outcome: "no response") exists; manually marked "No response" in app                                                                                                                               |
| **Test Steps**      | 1. Load same CSV file again with "Add on top"<br>2. Wait for load to complete<br>3. Query backend for patient ledger<br>4. Verify ledger still has 2 file attempts (not 4)<br>5. Verify "No response" mark made in app is still present |
| **Test Data**       | Same CSV file loaded twice                                                                                                                                                                                                              |
| **Expected Result** | Patient ledger shows 2 file attempts (unchanged); manual "No response" marks remain intact                                                                                                                                              |
| **Priority**        | High                                                                                                                                                                                                                                    |
| **Test Type**       | Integration                                                                                                                                                                                                                             |

### TC-INT-2-011: Partial Load Failure - Rollback and Error Message

| Field               | Details                                                                                                                                                                                                                                                                                                                        |
| ------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| **Test Case ID**    | TC-INT-2-011                                                                                                                                                                                                                                                                                                                   |
| **Test Scenario**   | Verify load failure mid-process stores nothing and displays error message (AC2.2.4)                                                                                                                                                                                                                                            |
| **Preconditions**   | Backend has 3 existing results                                                                                                                                                                                                                                                                                                 |
| **Test Steps**      | 1. Trigger load that will fail mid-process (e.g., database connection error after 5 rows)<br>2. Wait for failure response (5xx)<br>3. Verify frontend displays: "The file could not be loaded. Nothing was changed."<br>4. Query backend worklist<br>5. Verify only original 3 results exist; no partial data from failed load |
| **Test Data**       | CSV that triggers backend failure                                                                                                                                                                                                                                                                                              |
| **Expected Result** | No data from failed file is stored; original 3 results remain; error message displayed                                                                                                                                                                                                                                         |
| **Priority**        | High                                                                                                                                                                                                                                                                                                                           |
| **Test Type**       | Integration / Error Handling                                                                                                                                                                                                                                                                                                   |

### TC-INT-2-012: Add On Top Adds New Results

| Field               | Details                                                                                                                                                                                                       |
| ------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Test Case ID**    | TC-INT-2-012                                                                                                                                                                                                  |
| **Test Scenario**   | Verify "Add on top" adds genuinely new results without affecting existing ones                                                                                                                                |
| **Preconditions**   | Backend has 5 results                                                                                                                                                                                         |
| **Test Steps**      | 1. Load CSV with 3 completely new results<br>2. Select "Add on top"<br>3. Upload file<br>4. Verify summary shows "Added: 3"<br>5. Query backend worklist<br>6. Verify total of 8 results (5 original + 3 new) |
| **Test Data**       | CSV with 3 new patients                                                                                                                                                                                       |
| **Expected Result** | 3 new results added; original 5 unchanged; total 8 results in backend                                                                                                                                         |
| **Priority**        | High                                                                                                                                                                                                          |
| **Test Type**       | Integration                                                                                                                                                                                                   |

### TC-INT-2-013: Duplicate Detection by Composite Key

| Field               | Details                                                                                                                                                                                                                                                          |
| ------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Test Case ID**    | TC-INT-2-013                                                                                                                                                                                                                                                     |
| **Test Scenario**   | Verify duplicate detection uses composite key: patient ID + test type + date ordered + lab                                                                                                                                                                       |
| **Preconditions**   | Backend has result: P001, Glucose, 2024-01-15, LabCorp                                                                                                                                                                                                           |
| **Test Steps**      | 1. Load CSV with: P001, Glucose, 2024-01-15, QuestDiagnostics (different lab)<br>2. Select "Add on top"<br>3. Upload<br>4. Verify summary shows "Added: 1" (not updated)<br>5. Verify backend now has 2 results for P001 Glucose on same date but different labs |
| **Test Data**       | CSV: `P001,Glucose,150,mg/dL,2024-01-15,QuestDiagnostics,""`                                                                                                                                                                                                     |
| **Expected Result** | New result is added (not updated) because lab differs; 2 separate results exist                                                                                                                                                                                  |
| **Priority**        | High                                                                                                                                                                                                                                                             |
| **Test Type**       | Integration                                                                                                                                                                                                                                                      |

---

## US2.3 - Load Summary and Refused Files

### TC-INT-2-014: Load Summary - Mixed Results

| Field               | Details                                                                                                                                                                                                           |
| ------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Test Case ID**    | TC-INT-2-014                                                                                                                                                                                                      |
| **Test Scenario**   | Verify load summary displays correct counts for mixed file (AC2.3.1)                                                                                                                                              |
| **Preconditions**   | Both apps running; database is empty                                                                                                                                                                              |
| **Test Steps**      | 1. Load CSV: 10 rows, 1 missing patient ID, 2 missing value, 7 valid<br>2. Verify summary: rows read 10, added 9, updated 0, rejected 1, flagged 2<br>3. Verify rejected row shows row number and "No patient ID" |
| **Test Data**       | CSV with specific validation issues                                                                                                                                                                               |
| **Expected Result** | Summary: rows read 10, added 9, updated 0, rejected 1 (with row number and reason "No patient ID"), flagged 2                                                                                                     |
| **Priority**        | High                                                                                                                                                                                                              |
| **Test Type**       | Integration                                                                                                                                                                                                       |

### TC-INT-2-015: Refused - Empty File

| Field               | Details                                                                                                                                                           |
| ------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Test Case ID**    | TC-INT-2-015                                                                                                                                                      |
| **Test Scenario**   | Verify empty file is refused with appropriate message (AC2.3.2)                                                                                                   |
| **Preconditions**   | Both apps running                                                                                                                                                 |
| **Test Steps**      | 1. Attempt to load empty CSV file (0 bytes)<br>2. Verify backend returns 400 error<br>3. Verify frontend displays: "File is empty"<br>4. Verify no data is stored |
| **Test Data**       | Empty file (0 bytes)                                                                                                                                              |
| **Expected Result** | Backend refuses with 400; frontend shows "File is empty"; no data stored                                                                                          |
| **Priority**        | High                                                                                                                                                              |
| **Test Type**       | Integration / Validation                                                                                                                                          |

### TC-INT-2-016: Refused - Missing Header Row

| Field               | Details                                                                                                                                                                           |
| ------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Test Case ID**    | TC-INT-2-016                                                                                                                                                                      |
| **Test Scenario**   | Verify file without header row is refused (AC2.3.2)                                                                                                                               |
| **Preconditions**   | Both apps running                                                                                                                                                                 |
| **Test Steps**      | 1. Load CSV with data rows but no header row<br>2. Verify backend returns 400 error<br>3. Verify frontend displays error naming missing header<br>4. Verify stored data unchanged |
| **Test Data**       | CSV without header: `P001,Glucose,150,mg/dL,2024-01-15,LabCorp,""`                                                                                                                |
| **Expected Result** | Backend refuses with 400; error message displayed; no data stored                                                                                                                 |
| **Priority**        | High                                                                                                                                                                              |
| **Test Type**       | Integration / Validation                                                                                                                                                          |

### TC-INT-2-017: Refused - Non-CSV File

| Field               | Details                                                                                                                                                                   |
| ------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Test Case ID**    | TC-INT-2-017                                                                                                                                                              |
| **Test Scenario**   | Verify non-CSV file is refused (AC2.3.2)                                                                                                                                  |
| **Preconditions**   | Both apps running                                                                                                                                                         |
| **Test Steps**      | 1. Attempt to load .txt or .xlsx file<br>2. Verify backend returns 400 error<br>3. Verify frontend displays: "File must be CSV format"<br>4. Verify stored data unchanged |
| **Test Data**       | File: `results.txt` or `results.xlsx`                                                                                                                                     |
| **Expected Result** | Backend refuses with 400; error message displayed; no data stored                                                                                                         |
| **Priority**        | High                                                                                                                                                                      |
| **Test Type**       | Integration / Validation                                                                                                                                                  |

### TC-INT-2-018: Refused - File Over 5 MB (Backend Validation)

| Field               | Details                                                                                                                                                                                                |
| ------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| **Test Case ID**    | TC-INT-2-018                                                                                                                                                                                           |
| **Test Scenario**   | Verify backend refuses file over 5 MB even if frontend check is bypassed (AC2.3.3)                                                                                                                     |
| **Preconditions**   | Both apps running; frontend validation bypassed (e.g., via API tool)                                                                                                                                   |
| **Test Steps**      | 1. Send POST /results/load directly to backend with 6 MB file<br>2. Verify backend returns 400 error<br>3. Verify error: "Files are limited to 5 MB and 5,000 rows"<br>4. Verify stored data unchanged |
| **Test Data**       | CSV file: 6 MB                                                                                                                                                                                         |
| **Expected Result** | Backend refuses with 400 and correct error message; no data stored                                                                                                                                     |
| **Priority**        | High                                                                                                                                                                                                   |
| **Test Type**       | Integration / Security                                                                                                                                                                                 |

### TC-INT-2-019: Refused - File Over 5,000 Rows (Backend Validation)

| Field               | Details                                                                                                                                                                         |
| ------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Test Case ID**    | TC-INT-2-019                                                                                                                                                                    |
| **Test Scenario**   | Verify backend refuses file over 5,000 rows (AC2.3.3)                                                                                                                           |
| **Preconditions**   | Both apps running                                                                                                                                                               |
| **Test Steps**      | 1. Send CSV with 5,001 rows to backend<br>2. Verify backend returns 400 error<br>3. Verify error: "Files are limited to 5 MB and 5,000 rows"<br>4. Verify stored data unchanged |
| **Test Data**       | CSV file: 5,001 rows                                                                                                                                                            |
| **Expected Result** | Backend refuses with 400 and correct error message; no data stored                                                                                                              |
| **Priority**        | High                                                                                                                                                                            |
| **Test Type**       | Integration / Validation                                                                                                                                                        |

### TC-INT-2-020: Boundary - File at 5,000 Rows

| Field               | Details                                                                                                                                                                   |
| ------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Test Case ID**    | TC-INT-2-020                                                                                                                                                              |
| **Test Scenario**   | Verify file with exactly 5,000 rows is accepted                                                                                                                           |
| **Preconditions**   | Both apps running                                                                                                                                                         |
| **Test Steps**      | 1. Load CSV with exactly 5,000 data rows (+ header)<br>2. Verify backend accepts and processes<br>3. Verify summary shows rows read 5,000<br>4. Verify results are stored |
| **Test Data**       | CSV: 5,000 rows                                                                                                                                                           |
| **Expected Result** | File is accepted; all 5,000 rows processed; results stored                                                                                                                |
| **Priority**        | High                                                                                                                                                                      |
| **Test Type**       | Integration / Boundary                                                                                                                                                    |

### TC-INT-2-021: CSV Field with Comma, Quotes, Line Break

| Field               | Details                                                                                                                                                                                                                      |
| ------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Test Case ID**    | TC-INT-2-021                                                                                                                                                                                                                 |
| **Test Scenario**   | Verify notes field with comma, quotes, and line break is parsed and displayed correctly (AC2.3.4)                                                                                                                            |
| **Preconditions**   | Both apps running                                                                                                                                                                                                            |
| **Test Steps**      | 1. Load CSV with note: `"Patient said, \"call back\"\nNext week"`<br>2. Verify backend parses note correctly<br>3. Query worklist and verify note field<br>4. Verify frontend displays note as plain text exactly as written |
| **Test Data**       | CSV row with note: `"Patient said, \"call back\"\nNext week"`                                                                                                                                                                |
| **Expected Result** | Note is stored and displayed with comma, quotes, and line break preserved as plain text                                                                                                                                      |
| **Priority**        | Medium                                                                                                                                                                                                                       |
| **Test Type**       | Integration                                                                                                                                                                                                                  |

### TC-INT-2-022: Performance - 300-Row File Loads Within 3 Seconds

| Field               | Details                                                                                                                              |
| ------------------- | ------------------------------------------------------------------------------------------------------------------------------------ |
| **Test Case ID**    | TC-INT-2-022                                                                                                                         |
| **Test Scenario**   | Verify 300-row synthetic file loads and displays worklist within 3 seconds on demo environment (AC2.3.5)                             |
| **Preconditions**   | Demo environment with both apps running; 300-row synthetic CSV                                                                       |
| **Test Steps**      | 1. Start timer<br>2. Load 300-row CSV<br>3. Wait for worklist to display<br>4. Stop timer<br>5. Verify total time is under 3 seconds |
| **Test Data**       | 300-row synthetic CSV                                                                                                                |
| **Expected Result** | Worklist displays within 3 seconds of upload initiation                                                                              |
| **Priority**        | High                                                                                                                                 |
| **Test Type**       | Integration / Performance                                                                                                            |

### TC-INT-2-023: Rejected Row Count Reflects Missing Patient ID

| Field               | Details                                                                                                                                                                                                       |
| ------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Test Case ID**    | TC-INT-2-023                                                                                                                                                                                                  |
| **Test Scenario**   | Verify row without patient ID is rejected and not stored                                                                                                                                                      |
| **Preconditions**   | Both apps running                                                                                                                                                                                             |
| **Test Steps**      | 1. Load CSV with 1 row missing patient ID<br>2. Verify summary shows rejected: 1<br>3. Verify rejected detail shows row number and "No patient ID"<br>4. Query backend and verify that row is not in worklist |
| **Test Data**       | CSV row: `"",Glucose,150,mg/dL,2024-01-15,LabCorp,""`                                                                                                                                                         |
| **Expected Result** | Row is rejected; not stored in backend; summary shows rejection with reason                                                                                                                                   |
| **Priority**        | High                                                                                                                                                                                                          |
| **Test Type**       | Integration                                                                                                                                                                                                   |

### TC-INT-2-024: Flagged Count Reflects Missing Values

| Field               | Details                                                                                                                                                                   |
| ------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Test Case ID**    | TC-INT-2-024                                                                                                                                                              |
| **Test Scenario**   | Verify rows with missing values are flagged but stored                                                                                                                    |
| **Preconditions**   | Both apps running                                                                                                                                                         |
| **Test Steps**      | 1. Load CSV with 2 rows missing value field<br>2. Verify summary shows flagged: 2<br>3. Query backend worklist<br>4. Verify 2 results exist with missing information flag |
| **Test Data**       | CSV rows with empty value field                                                                                                                                           |
| **Expected Result** | 2 rows flagged; stored in backend with missing information flag; summary shows flagged: 2                                                                                 |
| **Priority**        | High                                                                                                                                                                      |
| **Test Type**       | Integration                                                                                                                                                               |

---

## US2.4 - Missing Information Flagged

### TC-INT-2-025: Missing Value Flagged and Stored

| Field               | Details                                                                                                                                                                                                                                                                                             |
| ------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Test Case ID**    | TC-INT-2-025                                                                                                                                                                                                                                                                                        |
| **Test Scenario**   | Verify row with no value is open with reason "Missing information: value" and step "Check with lab" (AC2.4.1)                                                                                                                                                                                       |
| **Preconditions**   | Both apps running                                                                                                                                                                                                                                                                                   |
| **Test Steps**      | 1. Load CSV row with no value: `P001,Glucose,"",mg/dL,2024-01-15,LabCorp,""`<br>2. Verify backend stores result as open<br>3. Query worklist<br>4. Verify reason: "Missing information: value"<br>5. Verify step: "Check with lab"<br>6. Verify displayed in frontend Open tab with reason and step |
| **Test Data**       | CSV: patient P001, Glucose, no value                                                                                                                                                                                                                                                                |
| **Expected Result** | Result is open; reason "Missing information: value"; step "Check with lab"; displayed in frontend                                                                                                                                                                                                   |
| **Priority**        | High                                                                                                                                                                                                                                                                                                |
| **Test Type**       | Integration                                                                                                                                                                                                                                                                                         |

### TC-INT-2-026: Unknown Test Type Flagged

| Field               | Details                                                                                                                                                                                                                                                                                                     |
| ------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Test Case ID**    | TC-INT-2-026                                                                                                                                                                                                                                                                                                |
| **Test Scenario**   | Verify row with unknown test type (not in catalogue) is open with "Missing information: Unknown test type" and no band (AC2.4.2)                                                                                                                                                                            |
| **Preconditions**   | Both apps running; test catalogue does not include "Vitamin D"                                                                                                                                                                                                                                              |
| **Test Steps**      | 1. Load CSV row: `P002,Vitamin D,30,ng/mL,2024-01-15,LabCorp,""`<br>2. Verify backend stores result with missing info flag<br>3. Query worklist<br>4. Verify reason: "Missing information: Unknown test type"<br>5. Verify band is null/not set<br>6. Verify frontend displays reason and no band indicator |
| **Test Data**       | CSV: patient P002, Vitamin D (unknown test type)                                                                                                                                                                                                                                                            |
| **Expected Result** | Result is open; reason "Missing information: Unknown test type"; no band; displayed correctly                                                                                                                                                                                                               |
| **Priority**        | High                                                                                                                                                                                                                                                                                                        |
| **Test Type**       | Integration                                                                                                                                                                                                                                                                                                 |

### TC-INT-2-027: Mammogram BI-RADS 4 is Abnormal

| Field               | Details                                                                                                                                                                                                                |
| ------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Test Case ID**    | TC-INT-2-027                                                                                                                                                                                                           |
| **Test Scenario**   | Verify mammogram with BI-RADS 4 value is classified as Abnormal (AC2.4.3)                                                                                                                                              |
| **Preconditions**   | Both apps running                                                                                                                                                                                                      |
| **Test Steps**      | 1. Load CSV row: `P003,Mammogram,BI-RADS 4,,2024-01-15,LabCorp,""`<br>2. Verify backend classifies as Abnormal<br>3. Query worklist<br>4. Verify status is Abnormal (open)<br>5. Verify displayed in frontend Open tab |
| **Test Data**       | CSV: patient P003, Mammogram, BI-RADS 4                                                                                                                                                                                |
| **Expected Result** | Result classified as Abnormal; displayed in Open tab                                                                                                                                                                   |
| **Priority**        | High                                                                                                                                                                                                                   |
| **Test Type**       | Integration                                                                                                                                                                                                            |

### TC-INT-2-028: Mammogram Category 4 is Abnormal

| Field               | Details                                                                                                                              |
| ------------------- | ------------------------------------------------------------------------------------------------------------------------------------ |
| **Test Case ID**    | TC-INT-2-028                                                                                                                         |
| **Test Scenario**   | Verify mammogram with "Category 4" value is classified as Abnormal (AC2.4.3)                                                         |
| **Preconditions**   | Both apps running                                                                                                                    |
| **Test Steps**      | 1. Load CSV row: `P004,Mammogram,Category 4,,2024-01-15,LabCorp,""`<br>2. Verify backend classifies as Abnormal<br>3. Query worklist |
| **Test Data**       | CSV: patient P004, Mammogram, Category 4                                                                                             |
| **Expected Result** | Result classified as Abnormal; displayed in Open tab                                                                                 |
| **Priority**        | High                                                                                                                                 |
| **Test Type**       | Integration                                                                                                                          |

### TC-INT-2-029: Mammogram "4" is Abnormal

| Field               | Details                                                                                                |
| ------------------- | ------------------------------------------------------------------------------------------------------ |
| **Test Case ID**    | TC-INT-2-029                                                                                           |
| **Test Scenario**   | Verify mammogram with value "4" is classified as Abnormal (AC2.4.3)                                    |
| **Preconditions**   | Both apps running                                                                                      |
| **Test Steps**      | 1. Load CSV row: `P005,Mammogram,4,,2024-01-15,LabCorp,""`<br>2. Verify backend classifies as Abnormal |
| **Test Data**       | CSV: patient P005, Mammogram, 4                                                                        |
| **Expected Result** | Result classified as Abnormal                                                                          |
| **Priority**        | High                                                                                                   |
| **Test Type**       | Integration                                                                                            |

### TC-INT-2-030: Mammogram Invalid Value Flagged

| Field               | Details                                                                                                                                                                                     |
| ------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Test Case ID**    | TC-INT-2-030                                                                                                                                                                                |
| **Test Scenario**   | Verify mammogram with invalid value "BI-RADS 7" is flagged as "Missing information: value" (AC2.4.3)                                                                                        |
| **Preconditions**   | Both apps running                                                                                                                                                                           |
| **Test Steps**      | 1. Load CSV row: `P006,Mammogram,BI-RADS 7,,2024-01-15,LabCorp,""`<br>2. Verify backend flags as missing information<br>3. Query worklist<br>4. Verify reason: "Missing information: value" |
| **Test Data**       | CSV: patient P006, Mammogram, BI-RADS 7                                                                                                                                                     |
| **Expected Result** | Result flagged "Missing information: value"; displayed with reason                                                                                                                          |
| **Priority**        | High                                                                                                                                                                                        |
| **Test Type**       | Integration                                                                                                                                                                                 |

### TC-INT-2-031: Mammogram Ambiguous Value Flagged

| Field               | Details                                                                                                                                                                                 |
| ------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Test Case ID**    | TC-INT-2-031                                                                                                                                                                            |
| **Test Scenario**   | Verify mammogram with ambiguous value "maybe" is flagged as "Missing information: value" (AC2.4.3)                                                                                      |
| **Preconditions**   | Both apps running                                                                                                                                                                       |
| **Test Steps**      | 1. Load CSV row: `P007,Mammogram,maybe,,2024-01-15,LabCorp,""`<br>2. Verify backend flags as missing information<br>3. Query worklist<br>4. Verify reason: "Missing information: value" |
| **Test Data**       | CSV: patient P007, Mammogram, maybe                                                                                                                                                     |
| **Expected Result** | Result flagged "Missing information: value"                                                                                                                                             |
| **Priority**        | High                                                                                                                                                                                    |
| **Test Type**       | Integration                                                                                                                                                                             |

### TC-INT-2-032: CT Suspicious Value is Abnormal (Case Insensitive)

| Field               | Details                                                                                                                             |
| ------------------- | ----------------------------------------------------------------------------------------------------------------------------------- |
| **Test Case ID**    | TC-INT-2-032                                                                                                                        |
| **Test Scenario**   | Verify CT with value "suspicious" (lowercase) is classified as Abnormal (AC2.4.4)                                                   |
| **Preconditions**   | Both apps running                                                                                                                   |
| **Test Steps**      | 1. Load CSV row: `P008,CT Chest,suspicious,,2024-01-15,LabCorp,""`<br>2. Verify backend classifies as Abnormal<br>3. Query worklist |
| **Test Data**       | CSV: patient P008, CT Chest, suspicious                                                                                             |
| **Expected Result** | Result classified as Abnormal (case-insensitive parsing)                                                                            |
| **Priority**        | High                                                                                                                                |
| **Test Type**       | Integration                                                                                                                         |

### TC-INT-2-033: CT Unclear Value Flagged

| Field               | Details                                                                                                                                                                                  |
| ------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Test Case ID**    | TC-INT-2-033                                                                                                                                                                             |
| **Test Scenario**   | Verify CT with value "unclear" is flagged as "Missing information: value" (AC2.4.4)                                                                                                      |
| **Preconditions**   | Both apps running                                                                                                                                                                        |
| **Test Steps**      | 1. Load CSV row: `P009,CT Chest,unclear,,2024-01-15,LabCorp,""`<br>2. Verify backend flags as missing information<br>3. Query worklist<br>4. Verify reason: "Missing information: value" |
| **Test Data**       | CSV: patient P009, CT Chest, unclear                                                                                                                                                     |
| **Expected Result** | Result flagged "Missing information: value"                                                                                                                                              |
| **Priority**        | High                                                                                                                                                                                     |
| **Test Type**       | Integration                                                                                                                                                                              |

### TC-INT-2-034: Unit Mismatch Flagged (Glucose mmol/L vs mg/dL)

| Field               | Details                                                                                                                                                                                                                                                                       |
| ------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Test Case ID**    | TC-INT-2-034                                                                                                                                                                                                                                                                  |
| **Test Scenario**   | Verify glucose with unit mmol/L (catalogue expects mg/dL) is flagged "Missing information: value" and has no band (AC2.4.5)                                                                                                                                                   |
| **Preconditions**   | Both apps running; catalogue has Glucose with unit mg/dL                                                                                                                                                                                                                      |
| **Test Steps**      | 1. Load CSV row: `P010,Glucose,5.5,mmol/L,2024-01-15,LabCorp,""`<br>2. Verify backend flags as missing information<br>3. Query worklist<br>4. Verify reason: "Missing information: value"<br>5. Verify band is null/not set<br>6. Verify frontend displays reason and no band |
| **Test Data**       | CSV: patient P010, Glucose, 5.5 mmol/L                                                                                                                                                                                                                                        |
| **Expected Result** | Result flagged "Missing information: value"; no band; displayed correctly                                                                                                                                                                                                     |
| **Priority**        | High                                                                                                                                                                                                                                                                          |
| **Test Type**       | Integration                                                                                                                                                                                                                                                                   |

### TC-INT-2-035: Date Ordered After Today Flagged

| Field               | Details                                                                                                                                                                                                       |
| ------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Test Case ID**    | TC-INT-2-035                                                                                                                                                                                                  |
| **Test Scenario**   | Verify date ordered after today is flagged "Missing information: date_ordered" (AC2.4.6)                                                                                                                      |
| **Preconditions**   | Both apps running; today's date is 2024-01-15                                                                                                                                                                 |
| **Test Steps**      | 1. Load CSV row: `P011,Glucose,150,mg/dL,2024-12-31,LabCorp,""` (future date)<br>2. Verify backend flags as missing information<br>3. Query worklist<br>4. Verify reason: "Missing information: date_ordered" |
| **Test Data**       | CSV: patient P011, date ordered 2024-12-31 (future)                                                                                                                                                           |
| **Expected Result** | Result flagged "Missing information: date_ordered"                                                                                                                                                            |
| **Priority**        | High                                                                                                                                                                                                          |
| **Test Type**       | Integration                                                                                                                                                                                                   |

### TC-INT-2-036: Invalid Date Ordered Flagged

| Field               | Details                                                                                                                                                                                                                |
| ------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Test Case ID**    | TC-INT-2-036                                                                                                                                                                                                           |
| **Test Scenario**   | Verify invalid date (not a real date) is flagged "Missing information: date_ordered" (AC2.4.6)                                                                                                                         |
| **Preconditions**   | Both apps running                                                                                                                                                                                                      |
| **Test Steps**      | 1. Load CSV row: `P012,Glucose,150,mg/dL,2024-02-30,LabCorp,""` (Feb 30 doesn't exist)<br>2. Verify backend flags as missing information<br>3. Query worklist<br>4. Verify reason: "Missing information: date_ordered" |
| **Test Data**       | CSV: patient P012, date ordered 2024-02-30 (invalid)                                                                                                                                                                   |
| **Expected Result** | Result flagged "Missing information: date_ordered"                                                                                                                                                                     |
| **Priority**        | High                                                                                                                                                                                                                   |
| **Test Type**       | Integration                                                                                                                                                                                                            |

### TC-INT-2-037: Valid Date at Boundary (Today)

| Field               | Details                                                                                                                                               |
| ------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Test Case ID**    | TC-INT-2-037                                                                                                                                          |
| **Test Scenario**   | Verify date ordered of today is accepted and not flagged                                                                                              |
| **Preconditions**   | Both apps running; today's date is 2024-01-15                                                                                                         |
| **Test Steps**      | 1. Load CSV row with date ordered: 2024-01-15<br>2. Verify backend accepts<br>3. Query worklist<br>4. Verify no date_ordered missing information flag |
| **Test Data**       | CSV: date ordered 2024-01-15 (today)                                                                                                                  |
| **Expected Result** | Date is accepted; no missing information flag for date                                                                                                |
| **Priority**        | Medium                                                                                                                                                |
| **Test Type**       | Integration / Boundary                                                                                                                                |

### TC-INT-2-038: Valid Date in Past

| Field               | Details                                                                                              |
| ------------------- | ---------------------------------------------------------------------------------------------------- |
| **Test Case ID**    | TC-INT-2-038                                                                                         |
| **Test Scenario**   | Verify date ordered in the past is accepted and not flagged                                          |
| **Preconditions**   | Both apps running; today's date is 2024-01-15                                                        |
| **Test Steps**      | 1. Load CSV row with date ordered: 2023-06-10<br>2. Verify backend accepts<br>3. Verify no date flag |
| **Test Data**       | CSV: date ordered 2023-06-10 (past)                                                                  |
| **Expected Result** | Date is accepted; no missing information flag                                                        |
| **Priority**        | Medium                                                                                               |
| **Test Type**       | Integration                                                                                          |

---

## Cross-System Integration Tests

### TC-INT-2-039: API Contract - POST /results/load Request Format

| Field               | Details                                                                                                                                                                                      |
| ------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Test Case ID**    | TC-INT-2-039                                                                                                                                                                                 |
| **Test Scenario**   | Verify frontend sends correct request format to POST /results/load                                                                                                                           |
| **Preconditions**   | Both apps running; network inspector open                                                                                                                                                    |
| **Test Steps**      | 1. Select file and "Add on top" mode<br>2. Upload file<br>3. Inspect network request<br>4. Verify Content-Type: multipart/form-data<br>5. Verify form fields: file (CSV), mode: 'add_on_top' |
| **Test Data**       | Valid CSV file                                                                                                                                                                               |
| **Expected Result** | Request uses multipart/form-data with correct fields: file and mode                                                                                                                          |
| **Priority**        | High                                                                                                                                                                                         |
| **Test Type**       | Integration / API Contract                                                                                                                                                                   |

### TC-INT-2-040: API Contract - POST /results/load Response Format (Success)

| Field               | Details                                                                                                                                                               |
| ------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Test Case ID**    | TC-INT-2-040                                                                                                                                                          |
| **Test Scenario**   | Verify backend returns correct success response format                                                                                                                |
| **Preconditions**   | Both apps running                                                                                                                                                     |
| **Test Steps**      | 1. Upload valid CSV<br>2. Inspect response<br>3. Verify 200 status<br>4. Verify JSON body contains: rows_read, added, updated, rejected, flagged, rejected_rows array |
| **Test Data**       | Valid CSV                                                                                                                                                             |
| **Expected Result** | 200 response with summary JSON: {rows_read, added, updated, rejected, flagged, rejected_rows: [{row, reason}]}                                                        |
| **Priority**        | High                                                                                                                                                                  |
| **Test Type**       | Integration / API Contract                                                                                                                                            |

### TC-INT-2-041: API Contract - POST /results/load Response Format (4xx Refused)

| Field               | Details                                                                                                           |
| ------------------- | ----------------------------------------------------------------------------------------------------------------- |
| **Test Case ID**    | TC-INT-2-041                                                                                                      |
| **Test Scenario**   | Verify backend returns correct 4xx error response for refused files                                               |
| **Preconditions**   | Both apps running                                                                                                 |
| **Test Steps**      | 1. Upload empty file<br>2. Inspect response<br>3. Verify 400 status<br>4. Verify JSON body contains error message |
| **Test Data**       | Empty file                                                                                                        |
| **Expected Result** | 400 response with JSON: {error: "File is empty"} or {detail: "..."}                                               |
| **Priority**        | High                                                                                                              |
| **Test Type**       | Integration / API Contract                                                                                        |

### TC-INT-2-042: API Contract - POST /results/load Response Format (5xx Failed)

| Field               | Details                                                                                           |
| ------------------- | ------------------------------------------------------------------------------------------------- |
| **Test Case ID**    | TC-INT-2-042                                                                                      |
| **Test Scenario**   | Verify backend returns 5xx error for server failures                                              |
| **Preconditions**   | Backend has database unavailable                                                                  |
| **Test Steps**      | 1. Upload valid file while database is down<br>2. Inspect response<br>3. Verify 500 or 503 status |
| **Test Data**       | Valid CSV                                                                                         |
| **Expected Result** | 5xx response with error details                                                                   |
| **Priority**        | Medium                                                                                            |
| **Test Type**       | Integration / Error Handling                                                                      |

### TC-INT-2-043: API Contract - GET /worklist Response Format

| Field               | Details                                                                                                                                                                  |
| ------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| **Test Case ID**    | TC-INT-2-043                                                                                                                                                             |
| **Test Scenario**   | Verify GET /worklist returns correct JSON array format                                                                                                                   |
| **Preconditions**   | Backend has stored results                                                                                                                                               |
| **Test Steps**      | 1. Make GET /worklist request<br>2. Inspect response<br>3. Verify 200 status<br>4. Verify JSON array of results with required fields: patient_id, test_type, value, etc. |
| **Test Data**       | None                                                                                                                                                                     |
| **Expected Result** | 200 response with array of result objects containing all required fields                                                                                                 |
| **Priority**        | High                                                                                                                                                                     |
| **Test Type**       | Integration / API Contract                                                                                                                                               |

### TC-INT-2-044: CORS Configuration

| Field               | Details                                                                                                                     |
| ------------------- | --------------------------------------------------------------------------------------------------------------------------- |
| **Test Case ID**    | TC-INT-2-044                                                                                                                |
| **Test Scenario**   | Verify CORS headers allow frontend to make API requests                                                                     |
| **Preconditions**   | Frontend running on localhost:5173; backend on localhost:8000                                                               |
| **Test Steps**      | 1. Make API request from frontend<br>2. Inspect response headers<br>3. Verify Access-Control-Allow-Origin header is present |
| **Test Data**       | None                                                                                                                        |
| **Expected Result** | CORS headers allow cross-origin requests; no CORS errors in console                                                         |
| **Priority**        | High                                                                                                                        |
| **Test Type**       | Integration / Configuration                                                                                                 |

### TC-INT-2-045: Request Timeout After 30 Seconds

| Field               | Details                                                                                                                                        |
| ------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------- |
| **Test Case ID**    | TC-INT-2-045                                                                                                                                   |
| **Test Scenario**   | Verify frontend times out request after 30 seconds                                                                                             |
| **Preconditions**   | Backend is artificially delayed or unresponsive                                                                                                |
| **Test Steps**      | 1. Upload file when backend will not respond<br>2. Wait 30 seconds<br>3. Verify frontend shows timeout error<br>4. Verify request is cancelled |
| **Test Data**       | Valid CSV; slow backend                                                                                                                        |
| **Expected Result** | After 30 seconds, frontend displays timeout error and cancels request                                                                          |
| **Priority**        | Medium                                                                                                                                         |
| **Test Type**       | Integration / Error Handling                                                                                                                   |

### TC-INT-2-046: Backend Transaction Rollback on Failure

| Field               | Details                                                                                                                                                       |
| ------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Test Case ID**    | TC-INT-2-046                                                                                                                                                  |
| **Test Scenario**   | Verify backend rolls back database transaction if load fails mid-process                                                                                      |
| **Preconditions**   | Backend configured to fail after inserting 50 rows                                                                                                            |
| **Test Steps**      | 1. Upload 100-row file<br>2. Trigger failure after 50 rows<br>3. Query database directly<br>4. Verify no rows from the file are present (rollback successful) |
| **Test Data**       | 100-row CSV                                                                                                                                                   |
| **Expected Result** | Database transaction rolls back; zero rows from failed load are stored                                                                                        |
| **Priority**        | High                                                                                                                                                          |
| **Test Type**       | Integration / Data Integrity                                                                                                                                  |

### TC-INT-2-047: Backend Duplicate Detection by Composite Key

| Field               | Details                                                                                                                                                          |
| ------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Test Case ID**    | TC-INT-2-047                                                                                                                                                     |
| **Test Scenario**   | Verify backend correctly identifies duplicates using composite key                                                                                               |
| **Preconditions**   | Backend has result: P001, Glucose, 2024-01-15, LabCorp                                                                                                           |
| **Test Steps**      | 1. Upload same result with different value<br>2. Query database<br>3. Verify only 1 row exists for P001 Glucose 2024-01-15 LabCorp<br>4. Verify value is updated |
| **Test Data**       | Duplicate CSV row with changed value                                                                                                                             |
| **Expected Result** | Backend updates existing row; does not create duplicate; count = 1                                                                                               |
| **Priority**        | High                                                                                                                                                             |
| **Test Type**       | Integration / Business Logic                                                                                                                                     |

### TC-INT-2-048: Worklist Ranking Order

| Field               | Details                                                                                                      |
| ------------------- | ------------------------------------------------------------------------------------------------------------ |
| **Test Case ID**    | TC-INT-2-048                                                                                                 |
| **Test Scenario**   | Verify GET /worklist returns results in ranked order                                                         |
| **Preconditions**   | Backend has multiple results with different priorities                                                       |
| **Test Steps**      | 1. Query GET /worklist<br>2. Inspect result order<br>3. Verify results are ordered by priority/ranking logic |
| **Test Data**       | Multiple results with varying priority factors                                                               |
| **Expected Result** | Worklist is returned in correct ranked order (highest priority first)                                        |
| **Priority**        | Medium                                                                                                       |
| **Test Type**       | Integration / Business Logic                                                                                 |

### TC-INT-2-049: Backend Correctly Parses CSV Quoted Fields

| Field               | Details                                                                                                                                       |
| ------------------- | --------------------------------------------------------------------------------------------------------------------------------------------- |
| **Test Case ID**    | TC-INT-2-049                                                                                                                                  |
| **Test Scenario**   | Verify backend CSV parser handles quoted fields with special characters                                                                       |
| **Preconditions**   | Both apps running                                                                                                                             |
| **Test Steps**      | 1. Upload CSV with quoted note containing comma, quotes, and newline<br>2. Query backend<br>3. Verify note field is stored exactly as written |
| **Test Data**       | CSV: `P001,Glucose,150,mg/dL,2024-01-15,LabCorp,"Patient said, \"call back\"\nNext week"`                                                     |
| **Expected Result** | Backend parses and stores note correctly with all special characters                                                                          |
| **Priority**        | High                                                                                                                                          |
| **Test Type**       | Integration / Parsing                                                                                                                         |

### TC-INT-2-050: Multiple Concurrent Upload Requests

| Field               | Details                                                                                                                                                                                                     |
| ------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Test Case ID**    | TC-INT-2-050                                                                                                                                                                                                |
| **Test Scenario**   | Verify backend handles multiple concurrent upload requests safely                                                                                                                                           |
| **Preconditions**   | Both apps running                                                                                                                                                                                           |
| **Test Steps**      | 1. Initiate 3 upload requests simultaneously from different clients<br>2. Wait for all to complete<br>3. Verify backend processes each request correctly<br>4. Verify no data corruption or race conditions |
| **Test Data**       | 3 different CSV files                                                                                                                                                                                       |
| **Expected Result** | All 3 uploads complete successfully; data integrity maintained; no race conditions                                                                                                                          |
| **Priority**        | Medium                                                                                                                                                                                                      |
| **Test Type**       | Integration / Concurrency                                                                                                                                                                                   |

---

## Performance and Load Tests

### TC-INT-2-051: Load 100-Row File Performance

| Field               | Details                                                                                                                   |
| ------------------- | ------------------------------------------------------------------------------------------------------------------------- |
| **Test Case ID**    | TC-INT-2-051                                                                                                              |
| **Test Scenario**   | Verify 100-row file loads and displays within acceptable time (under 2 seconds)                                           |
| **Preconditions**   | Both apps running in production-like environment                                                                          |
| **Test Steps**      | 1. Upload 100-row CSV<br>2. Measure time from upload click to worklist display<br>3. Verify total time is under 2 seconds |
| **Test Data**       | 100-row CSV                                                                                                               |
| **Expected Result** | Full load and display completes in under 2 seconds                                                                        |
| **Priority**        | Medium                                                                                                                    |
| **Test Type**       | Integration / Performance                                                                                                 |

### TC-INT-2-052: Load 1,000-Row File Performance

| Field               | Details                                                                 |
| ------------------- | ----------------------------------------------------------------------- |
| **Test Case ID**    | TC-INT-2-052                                                            |
| **Test Scenario**   | Verify 1,000-row file loads within acceptable time (under 5 seconds)    |
| **Preconditions**   | Both apps running                                                       |
| **Test Steps**      | 1. Upload 1,000-row CSV<br>2. Measure time<br>3. Verify under 5 seconds |
| **Test Data**       | 1,000-row CSV                                                           |
| **Expected Result** | Load completes in under 5 seconds                                       |
| **Priority**        | Medium                                                                  |
| **Test Type**       | Integration / Performance                                               |

### TC-INT-2-053: Load 5,000-Row File Performance

| Field               | Details                                                                         |
| ------------------- | ------------------------------------------------------------------------------- |
| **Test Case ID**    | TC-INT-2-053                                                                    |
| **Test Scenario**   | Verify 5,000-row file (maximum) loads within acceptable time (under 10 seconds) |
| **Preconditions**   | Both apps running                                                               |
| **Test Steps**      | 1. Upload 5,000-row CSV<br>2. Measure time<br>3. Verify under 10 seconds        |
| **Test Data**       | 5,000-row CSV                                                                   |
| **Expected Result** | Load completes in under 10 seconds                                              |
| **Priority**        | High                                                                            |
| **Test Type**       | Integration / Performance                                                       |

### TC-INT-2-054: Backend Memory Usage for Large File

| Field               | Details                                                                                                                           |
| ------------------- | --------------------------------------------------------------------------------------------------------------------------------- |
| **Test Case ID**    | TC-INT-2-054                                                                                                                      |
| **Test Scenario**   | Verify backend memory usage remains acceptable when loading large files                                                           |
| **Preconditions**   | Backend running with memory monitoring                                                                                            |
| **Test Steps**      | 1. Monitor backend memory usage<br>2. Upload 5,000-row CSV<br>3. Observe memory during and after load<br>4. Verify no memory leak |
| **Test Data**       | 5,000-row CSV                                                                                                                     |
| **Expected Result** | Memory usage increases temporarily but returns to baseline; no memory leak                                                        |
| **Priority**        | Low                                                                                                                               |
| **Test Type**       | Integration / Performance                                                                                                         |

---

## Data Integrity and Business Logic Tests

### TC-INT-2-055: Clear Existing Clears All Related Data

| Field               | Details                                                                                                                                                                                          |
| ------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| **Test Case ID**    | TC-INT-2-055                                                                                                                                                                                     |
| **Test Scenario**   | Verify Clear existing removes results, marks, and ledgers (cascading delete)                                                                                                                     |
| **Preconditions**   | Database has results with associated marks and ledgers                                                                                                                                           |
| **Test Steps**      | 1. Query database for counts of results, marks, ledgers<br>2. Upload new file with "Clear existing"<br>3. Query database again<br>4. Verify all previous results, marks, and ledgers are removed |
| **Test Data**       | New CSV file                                                                                                                                                                                     |
| **Expected Result** | All previous data cleared; only new file data exists                                                                                                                                             |
| **Priority**        | High                                                                                                                                                                                             |
| **Test Type**       | Integration / Data Integrity                                                                                                                                                                     |

### TC-INT-2-056: Add On Top Preserves Unrelated Results

| Field               | Details                                                                                                                                                                                                   |
| ------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Test Case ID**    | TC-INT-2-056                                                                                                                                                                                              |
| **Test Scenario**   | Verify Add on top does not affect results not in the new file                                                                                                                                             |
| **Preconditions**   | Database has 10 results; new file contains 3 results (2 duplicates, 1 new)                                                                                                                                |
| **Test Steps**      | 1. Upload new file with "Add on top"<br>2. Query database<br>3. Verify 8 original results unchanged<br>4. Verify 2 duplicates updated<br>5. Verify 1 new result added<br>6. Total: 11 results (8 + 2 + 1) |
| **Test Data**       | CSV with 3 results (2 duplicates, 1 new)                                                                                                                                                                  |
| **Expected Result** | 8 unrelated results unchanged; 2 updated; 1 added; total 11                                                                                                                                               |
| **Priority**        | High                                                                                                                                                                                                      |
| **Test Type**       | Integration / Business Logic                                                                                                                                                                              |

### TC-INT-2-057: Updated Result Retains Mark History

| Field               | Details                                                                                                                                         |
| ------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------- |
| **Test Case ID**    | TC-INT-2-057                                                                                                                                    |
| **Test Scenario**   | Verify updated result retains full mark history (not just current mark)                                                                         |
| **Preconditions**   | Result has mark history: Called → No response → Booked                                                                                          |
| **Test Steps**      | 1. Upload duplicate result (updates value)<br>2. Query result mark history<br>3. Verify full history is retained: Called → No response → Booked |
| **Test Data**       | Duplicate CSV row                                                                                                                               |
| **Expected Result** | Full mark history is preserved after update                                                                                                     |
| **Priority**        | Medium                                                                                                                                          |
| **Test Type**       | Integration / Data Integrity                                                                                                                    |

### TC-INT-2-058: Updated Result Retains Patient Ledger

| Field               | Details                                                                                                   |
| ------------------- | --------------------------------------------------------------------------------------------------------- |
| **Test Case ID**    | TC-INT-2-058                                                                                              |
| **Test Scenario**   | Verify updated result retains patient ledger entries                                                      |
| **Preconditions**   | Result has ledger entries: 2 file attempts, 1 manual call                                                 |
| **Test Steps**      | 1. Upload duplicate result<br>2. Query patient ledger<br>3. Verify 2 file attempts + 1 manual call remain |
| **Test Data**       | Duplicate CSV row                                                                                         |
| **Expected Result** | Patient ledger is fully preserved after update                                                            |
| **Priority**        | High                                                                                                      |
| **Test Type**       | Integration / Data Integrity                                                                              |

### TC-INT-2-059: Multiple Missing Information Flags on Same Result

| Field               | Details                                                                                                                                                                     |
| ------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Test Case ID**    | TC-INT-2-059                                                                                                                                                                |
| **Test Scenario**   | Verify result can have multiple missing information flags (e.g., missing value + invalid date)                                                                              |
| **Preconditions**   | Both apps running                                                                                                                                                           |
| **Test Steps**      | 1. Load CSV row with no value and invalid date<br>2. Query backend<br>3. Verify result has both flags: "Missing information: value" and "Missing information: date_ordered" |
| **Test Data**       | CSV: `P013,Glucose,"",mg/dL,2024-13-01,LabCorp,""` (no value + invalid date)                                                                                                |
| **Expected Result** | Result has both missing information flags; displayed correctly in frontend                                                                                                  |
| **Priority**        | Medium                                                                                                                                                                      |
| **Test Type**       | Integration / Business Logic                                                                                                                                                |

### TC-INT-2-060: Rejected Row Does Not Create Patient Ledger Entry

| Field               | Details                                                                                                                                       |
| ------------------- | --------------------------------------------------------------------------------------------------------------------------------------------- |
| **Test Case ID**    | TC-INT-2-060                                                                                                                                  |
| **Test Scenario**   | Verify row rejected due to missing patient ID does not create any database records                                                            |
| **Preconditions**   | Both apps running                                                                                                                             |
| **Test Steps**      | 1. Load CSV with row missing patient ID<br>2. Query database for results, marks, and ledgers<br>3. Verify no records created for rejected row |
| **Test Data**       | CSV: `"",Glucose,150,mg/dL,2024-01-15,LabCorp,""`                                                                                             |
| **Expected Result** | No result, mark, or ledger record created for rejected row                                                                                    |
| **Priority**        | High                                                                                                                                          |
| **Test Type**       | Integration / Data Integrity                                                                                                                  |

---

## Error Recovery and Edge Cases

### TC-INT-2-061: Retry After Failed Upload

| Field               | Details                                                                                                                  |
| ------------------- | ------------------------------------------------------------------------------------------------------------------------ |
| **Test Case ID**    | TC-INT-2-061                                                                                                             |
| **Test Scenario**   | Verify user can retry upload after failure                                                                               |
| **Preconditions**   | First upload failed with 5xx error                                                                                       |
| **Test Steps**      | 1. First upload fails (5xx)<br>2. Fix backend issue<br>3. Click upload again with same file<br>4. Verify upload succeeds |
| **Test Data**       | Valid CSV file                                                                                                           |
| **Expected Result** | Retry succeeds; data is loaded correctly                                                                                 |
| **Priority**        | Medium                                                                                                                   |
| **Test Type**       | Integration / Error Recovery                                                                                             |

### TC-INT-2-062: Backend Restart Preserves Data

| Field               | Details                                                                                                      |
| ------------------- | ------------------------------------------------------------------------------------------------------------ |
| **Test Case ID**    | TC-INT-2-062                                                                                                 |
| **Test Scenario**   | Verify data persists after backend restarts                                                                  |
| **Preconditions**   | Data has been loaded and stored                                                                              |
| **Test Steps**      | 1. Restart backend server<br>2. Query GET /worklist<br>3. Verify all previously loaded data is still present |
| **Test Data**       | None                                                                                                         |
| **Expected Result** | All data persists after backend restart; worklist returns all results                                        |
| **Priority**        | High                                                                                                         |
| **Test Type**       | Integration / Persistence                                                                                    |

### TC-INT-2-063: Frontend Network Error Handling

| Field               | Details                                                                                                                           |
| ------------------- | --------------------------------------------------------------------------------------------------------------------------------- |
| **Test Case ID**    | TC-INT-2-063                                                                                                                      |
| **Test Scenario**   | Verify frontend handles network errors gracefully                                                                                 |
| **Preconditions**   | Backend is stopped or unreachable                                                                                                 |
| **Test Steps**      | 1. Attempt to upload file when backend is down<br>2. Observe error handling<br>3. Verify user-friendly error message is displayed |
| **Test Data**       | Valid CSV file                                                                                                                    |
| **Expected Result** | Frontend displays error: "Cannot reach server. Please check your connection."                                                     |
| **Priority**        | High                                                                                                                              |
| **Test Type**       | Integration / Error Handling                                                                                                      |

### TC-INT-2-064: Backend Malformed JSON Response

| Field               | Details                                                                                                                                   |
| ------------------- | ----------------------------------------------------------------------------------------------------------------------------------------- |
| **Test Case ID**    | TC-INT-2-064                                                                                                                              |
| **Test Scenario**   | Verify frontend handles malformed JSON response from backend                                                                              |
| **Preconditions**   | Backend sends malformed JSON                                                                                                              |
| **Test Steps**      | 1. Mock backend to return malformed JSON<br>2. Upload file<br>3. Observe frontend error handling<br>4. Verify user-friendly error message |
| **Test Data**       | Valid CSV file                                                                                                                            |
| **Expected Result** | Frontend displays error: "An error occurred. Please try again." (doesn't expose technical details)                                        |
| **Priority**        | Low                                                                                                                                       |
| **Test Type**       | Integration / Error Handling                                                                                                              |

### TC-INT-2-065: Empty Worklist After Clear Existing

| Field               | Details                                                                                                                                                                                               |
| ------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Test Case ID**    | TC-INT-2-065                                                                                                                                                                                          |
| **Test Scenario**   | Verify worklist is empty immediately after Clear existing is confirmed (before new file loads)                                                                                                        |
| **Preconditions**   | Backend has stored results                                                                                                                                                                            |
| **Test Steps**      | 1. Trigger "Clear existing" and confirm<br>2. During file upload (before complete), query worklist<br>3. Verify worklist is empty during load<br>4. After load completes, verify only new data exists |
| **Test Data**       | New CSV file                                                                                                                                                                                          |
| **Expected Result** | Worklist is empty during load after clear; shows only new data after load completes                                                                                                                   |
| **Priority**        | Low                                                                                                                                                                                                   |
| **Test Type**       | Integration / Business Logic                                                                                                                                                                          |

---

## Summary Statistics

- **Total Integration Test Cases**: 65
- **High Priority**: 50
- **Medium Priority**: 13
- **Low Priority**: 2
- **Coverage Areas**:
  - E2E Workflows: 12 test cases
  - Data Persistence: 8 test cases
  - Validation: 10 test cases
  - Business Logic: 15 test cases
  - API Contract: 7 test cases
  - Error Handling: 8 test cases
  - Performance: 4 test cases
  - Data Integrity: 1 test case

---

## Test Execution Notes

### Prerequisites

- Both frontend (React + Vite) and backend (FastAPI) must be running
- Database must be accessible and in a known state before each test
- Test environment should match production configuration (CORS, timeouts, etc.)

### Test Data Location

- Synthetic CSV files should be stored in: `/tests/test-data/epic2/`
- Include: 5-row, 100-row, 300-row, 1000-row, 5000-row CSV files
- Include edge case files: empty, no header, non-CSV, oversized

### Automation Recommendations

- **High priority** test cases should be automated first
- Use Playwright or Cypress for E2E automation
- Use pytest for backend API contract tests
- Group tests by US for parallel execution

### Execution Order

1. Run US2.1 tests first (walking skeleton foundation)
2. Run US2.2 tests (clear/add logic)
3. Run US2.3 tests (validation and refusal)
4. Run US2.4 tests (missing information flagging)
5. Run performance tests last (require stable system)
