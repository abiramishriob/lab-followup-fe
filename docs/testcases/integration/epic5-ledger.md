# Epic 5: Patient Ledger - Integration Test Cases

## Test Coverage Summary

This document contains **end-to-end integration** test cases for Epic 5: Patient Ledger. These tests require both the React frontend and FastAPI backend repos to be running and validate full workflows including API communication, data persistence, scoring logic, file attempt integration, and cross-system behavior.

For frontend-only component and UI tests, see `epic5-ledger-ui.md` in the frontend-only folder.

---

## US5.1 - See a Patient's Ledger

### TC-INT-5-001: GET /ledger/{patient_id} API Contract

| Field               | Details                                                                                                                                                                                                                      |
| ------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Test Case ID**    | TC-INT-5-001                                                                                                                                                                                                                 |
| **Test Scenario**   | Verify GET /ledger/{patient_id} returns ledger entries with required fields                                                                                                                                                  |
| **Preconditions**   | Patient P001 has 3 ledger entries (2 marks + 1 call); both apps running                                                                                                                                                      |
| **Test Steps**      | 1. Click ledger button for P001<br>2. Inspect GET /ledger/P001 request<br>3. Verify 200 response<br>4. Verify response: array with 3 items, each with: entry_id, patient_id, test_type, mark_type/outcome, marked_at, source |
| **Test Data**       | patient_id: "P001"                                                                                                                                                                                                           |
| **Expected Result** | GET /ledger/P001 returns 200; array of entries with all required fields                                                                                                                                                      |
| **Priority**        | High                                                                                                                                                                                                                         |
| **Test Type**       | Integration / API Contract                                                                                                                                                                                                   |

### TC-INT-5-002: Ledger Shows All Entries for Patient (AC5.1.1)

| Field               | Details                                                                                                                                                  |
| ------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Test Case ID**    | TC-INT-5-002                                                                                                                                             |
| **Test Scenario**   | Verify ledger displays all marks and calls for patient (2 marks + 1 unanswered call = 3 entries)                                                         |
| **Preconditions**   | Backend has P001: 2 coordinator marks (Booked, Contacted) + 1 unanswered call (No response)                                                              |
| **Test Steps**      | 1. Click ledger button for P001<br>2. Wait for ledger to load<br>3. Verify 3 entries displayed<br>4. Verify entries show: Booked, Contacted, No response |
| **Test Data**       | P001 with 3 entries                                                                                                                                      |
| **Expected Result** | Ledger displays 3 entries; all marks and calls visible                                                                                                   |
| **Priority**        | High                                                                                                                                                     |
| **Test Type**       | Integration / E2E                                                                                                                                        |

### TC-INT-5-003: Ledger Entries Sorted Newest First (AC5.1.1)

| Field               | Details                                                                                                                                                           |
| ------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Test Case ID**    | TC-INT-5-003                                                                                                                                                      |
| **Test Scenario**   | Verify ledger entries are sorted newest first (by marked_at timestamp)                                                                                            |
| **Preconditions**   | Backend has P001 entries: marked_at: 14:00, 15:30, 12:00                                                                                                          |
| **Test Steps**      | 1. Query GET /ledger/P001<br>2. Verify response array order: 15:30, 14:00, 12:00 (newest first)<br>3. Open ledger in frontend<br>4. Verify UI displays same order |
| **Test Data**       | Entries with different timestamps                                                                                                                                 |
| **Expected Result** | Backend returns entries newest first; frontend displays in same order                                                                                             |
| **Priority**        | High                                                                                                                                                              |
| **Test Type**       | Integration                                                                                                                                                       |

### TC-INT-5-004: Ledger Entry Includes Date and Time

| Field               | Details                                                                                                                                                     |
| ------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Test Case ID**    | TC-INT-5-004                                                                                                                                                |
| **Test Scenario**   | Verify each ledger entry includes accurate date and time (marked_at)                                                                                        |
| **Preconditions**   | Backend has entry marked at "2024-01-15T14:30:00Z"                                                                                                          |
| **Test Steps**      | 1. Query GET /ledger/P001<br>2. Verify entry has marked_at: "2024-01-15T14:30:00Z"<br>3. Open ledger<br>4. Verify frontend displays date and time correctly |
| **Test Data**       | marked_at: "2024-01-15T14:30:00Z"                                                                                                                           |
| **Expected Result** | Ledger entry includes accurate timestamp; frontend displays correctly                                                                                       |
| **Priority**        | High                                                                                                                                                        |
| **Test Type**       | Integration                                                                                                                                                 |

### TC-INT-5-005: Ledger Entry Includes Test Type

| Field               | Details                                                                                                                         |
| ------------------- | ------------------------------------------------------------------------------------------------------------------------------- |
| **Test Case ID**    | TC-INT-5-005                                                                                                                    |
| **Test Scenario**   | Verify ledger entry includes test type for each mark                                                                            |
| **Preconditions**   | Backend has entry: test_type="Glucose"                                                                                          |
| **Test Steps**      | 1. Query GET /ledger/P001<br>2. Verify entry has test_type="Glucose"<br>3. Open ledger<br>4. Verify frontend displays "Glucose" |
| **Test Data**       | test_type: "Glucose"                                                                                                            |
| **Expected Result** | Ledger entry includes test_type; displayed in UI                                                                                |
| **Priority**        | High                                                                                                                            |
| **Test Type**       | Integration                                                                                                                     |

### TC-INT-5-006: Ledger Entry Includes Mark Type

| Field               | Details                                                                                                                       |
| ------------------- | ----------------------------------------------------------------------------------------------------------------------------- |
| **Test Case ID**    | TC-INT-5-006                                                                                                                  |
| **Test Scenario**   | Verify ledger entry includes mark type (Booked, Contacted, No response, etc.)                                                 |
| **Preconditions**   | Backend has entry: mark_type="Booked"                                                                                         |
| **Test Steps**      | 1. Query GET /ledger/P001<br>2. Verify entry has mark_type="Booked"<br>3. Open ledger<br>4. Verify frontend displays "Booked" |
| **Test Data**       | mark_type: "Booked"                                                                                                           |
| **Expected Result** | Ledger entry includes mark_type; displayed in UI                                                                              |
| **Priority**        | High                                                                                                                          |
| **Test Type**       | Integration                                                                                                                   |

### TC-INT-5-007: Ledger Entry Includes Source (Coordinator vs File)

| Field               | Details                                                                                                                                                                                                        |
| ------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Test Case ID**    | TC-INT-5-007                                                                                                                                                                                                   |
| **Test Scenario**   | Verify ledger entry includes source field (Coordinator or File)                                                                                                                                                |
| **Preconditions**   | Backend has 2 entries: source="Coordinator", source="File"                                                                                                                                                     |
| **Test Steps**      | 1. Query GET /ledger/P001<br>2. Verify entries have source field<br>3. Verify one has source="Coordinator", another has source="File"<br>4. Open ledger<br>5. Verify frontend displays source column correctly |
| **Test Data**       | Mixed sources                                                                                                                                                                                                  |
| **Expected Result** | Ledger entries include source; frontend displays "Coordinator" and "File"                                                                                                                                      |
| **Priority**        | High                                                                                                                                                                                                           |
| **Test Type**       | Integration                                                                                                                                                                                                    |

### TC-INT-5-008: Empty Ledger Returns Empty Array (AC5.1.2)

| Field               | Details                                                                                                                                                                                |
| ------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Test Case ID**    | TC-INT-5-008                                                                                                                                                                           |
| **Test Scenario**   | Verify GET /ledger returns empty array for patient with no entries                                                                                                                     |
| **Preconditions**   | Patient P002 has no marks or calls                                                                                                                                                     |
| **Test Steps**      | 1. Query GET /ledger/P002<br>2. Verify 200 response<br>3. Verify response: empty array []<br>4. Open ledger for P002<br>5. Verify frontend displays: "No marks or calls recorded yet." |
| **Test Data**       | patient_id: "P002" with no entries                                                                                                                                                     |
| **Expected Result** | Backend returns empty array; frontend displays empty state message                                                                                                                     |
| **Priority**        | High                                                                                                                                                                                   |
| **Test Type**       | Integration / E2E                                                                                                                                                                      |

### TC-INT-5-009: Ledger Includes Coordinator Marks

| Field               | Details                                                                                                                                                                |
| ------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Test Case ID**    | TC-INT-5-009                                                                                                                                                           |
| **Test Scenario**   | Verify ledger includes coordinator-created marks (from US4.1)                                                                                                          |
| **Preconditions**   | Coordinator marked P001 item as "Booked"                                                                                                                               |
| **Test Steps**      | 1. Query GET /ledger/P001<br>2. Verify entry exists: mark_type="Booked", source="Coordinator"<br>3. Open ledger<br>4. Verify entry displayed with source "Coordinator" |
| **Test Data**       | Coordinator mark                                                                                                                                                       |
| **Expected Result** | Ledger includes coordinator marks; source="Coordinator"                                                                                                                |
| **Priority**        | High                                                                                                                                                                   |
| **Test Type**       | Integration                                                                                                                                                            |

### TC-INT-5-010: Ledger Includes Unanswered Calls (From US4.2)

| Field               | Details                                                                                                                                           |
| ------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Test Case ID**    | TC-INT-5-010                                                                                                                                      |
| **Test Scenario**   | Verify ledger includes unanswered calls (from "No response" marks)                                                                                |
| **Preconditions**   | Coordinator marked P001 item as "No response"                                                                                                     |
| **Test Steps**      | 1. Query GET /ledger/P001<br>2. Verify entry exists: mark_type="No response", source="Coordinator"<br>3. Open ledger<br>4. Verify entry displayed |
| **Test Data**       | No response mark                                                                                                                                  |
| **Expected Result** | Ledger includes unanswered calls; displayed as "No response"                                                                                      |
| **Priority**        | High                                                                                                                                              |
| **Test Type**       | Integration                                                                                                                                       |

### TC-INT-5-011: Ledger Fetches on Modal Open

| Field               | Details                                                                                                                                                          |
| ------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Test Case ID**    | TC-INT-5-011                                                                                                                                                     |
| **Test Scenario**   | Verify clicking ledger button triggers GET /ledger API call                                                                                                      |
| **Preconditions**   | Frontend ready; network inspector open                                                                                                                           |
| **Test Steps**      | 1. Click ledger button for P001<br>2. Observe network request<br>3. Verify GET /ledger/P001 request is sent<br>4. Verify request includes patient_id in URL path |
| **Test Data**       | patient_id: "P001"                                                                                                                                               |
| **Expected Result** | GET /ledger/P001 is triggered on modal open                                                                                                                      |
| **Priority**        | High                                                                                                                                                             |
| **Test Type**       | Integration                                                                                                                                                      |

### TC-INT-5-012: Ledger Performance - GET /ledger Under 500ms

| Field               | Details                                                                                              |
| ------------------- | ---------------------------------------------------------------------------------------------------- |
| **Test Case ID**    | TC-INT-5-012                                                                                         |
| **Test Scenario**   | Verify GET /ledger completes within 500ms                                                            |
| **Preconditions**   | Production-like environment; patient has 10 entries                                                  |
| **Test Steps**      | 1. Click ledger button<br>2. Measure time from request to response<br>3. Verify elapsed time < 500ms |
| **Test Data**       | 10 ledger entries                                                                                    |
| **Expected Result** | GET /ledger completes in under 500ms                                                                 |
| **Priority**        | Medium                                                                                               |
| **Test Type**       | Integration / Performance                                                                            |

### TC-INT-5-013: Cross-Patient Ledger Isolation

| Field               | Details                                                                                                                                                                                                                                        |
| ------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Test Case ID**    | TC-INT-5-013                                                                                                                                                                                                                                   |
| **Test Scenario**   | Verify GET /ledger returns only entries for specified patient (no cross-patient data leakage)                                                                                                                                                  |
| **Preconditions**   | Backend has P001 (3 entries) and P002 (2 entries)                                                                                                                                                                                              |
| **Test Steps**      | 1. Query GET /ledger/P001<br>2. Verify response has 3 entries, all with patient_id="P001"<br>3. Query GET /ledger/P002<br>4. Verify response has 2 entries, all with patient_id="P002"<br>5. Verify no P001 data in P002 ledger and vice versa |
| **Test Data**       | 2 patients with separate ledgers                                                                                                                                                                                                               |
| **Expected Result** | Ledger returns only entries for specified patient; no cross-patient data                                                                                                                                                                       |
| **Priority**        | High                                                                                                                                                                                                                                           |
| **Test Type**       | Integration / Security                                                                                                                                                                                                                         |

### TC-INT-5-014: Ledger Entry Has Unique Identifier

| Field               | Details                                                                                        |
| ------------------- | ---------------------------------------------------------------------------------------------- |
| **Test Case ID**    | TC-INT-5-014                                                                                   |
| **Test Scenario**   | Verify each ledger entry has unique identifier (entry_id or mark_id)                           |
| **Preconditions**   | Patient has 3 ledger entries                                                                   |
| **Test Steps**      | 1. Query GET /ledger/P001<br>2. Verify each entry has id field<br>3. Verify all ids are unique |
| **Test Data**       | 3 entries                                                                                      |
| **Expected Result** | Each entry has unique identifier; no duplicate ids                                             |
| **Priority**        | High                                                                                           |
| **Test Type**       | Integration / Data Integrity                                                                   |

### TC-INT-5-015: Backend Error - GET /ledger Failure

| Field               | Details                                                                                                                                                                             |
| ------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Test Case ID**    | TC-INT-5-015                                                                                                                                                                        |
| **Test Scenario**   | Verify frontend handles GET /ledger failure gracefully                                                                                                                              |
| **Preconditions**   | Backend configured to return 500 error                                                                                                                                              |
| **Test Steps**      | 1. Click ledger button<br>2. Wait for error response<br>3. Verify frontend displays error message: "Could not load ledger. Please try again."<br>4. Verify no crash or white screen |
| **Test Data**       | Mock 500 error                                                                                                                                                                      |
| **Expected Result** | Error message displayed; modal remains open or closes gracefully                                                                                                                    |
| **Priority**        | High                                                                                                                                                                                |
| **Test Type**       | Integration / Error Handling                                                                                                                                                        |

---

## US5.2 - Ledger Feeds the Ranking (First to Cut, 2nd)

### TC-INT-5-016: File Attempts Loaded into Ledger (AC5.2.1 - UAT-7 Part 2)

| Field               | Details                                                                                                                                     |
| ------------------- | ------------------------------------------------------------------------------------------------------------------------------------------- |
| **Test Case ID**    | TC-INT-5-016                                                                                                                                |
| **Test Scenario**   | Verify CSV load with contact_attempts adds entries to patient ledger                                                                        |
| **Preconditions**   | CSV has row: patient_id=P001, contact_attempts=2, contact_outcome="no response"                                                             |
| **Test Steps**      | 1. Load CSV via POST /results/load<br>2. Query GET /ledger/P001<br>3. Verify ledger has 2 entries with source="File", outcome="no response" |
| **Test Data**       | CSV: contact_attempts=2, contact_outcome="no response"                                                                                      |
| **Expected Result** | Ledger gains 2 file attempt entries; source="File"                                                                                          |
| **Priority**        | High                                                                                                                                        |
| **Test Type**       | Integration / UAT-7 Part 2                                                                                                                  |

### TC-INT-5-017: File Attempts Increase Score by +2 Each (AC5.2.1 - UAT-7 Part 2)

| Field               | Details                                                                                                                                                        |
| ------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Test Case ID**    | TC-INT-5-017                                                                                                                                                   |
| **Test Scenario**   | Verify file row with contact_attempts=2, outcome="no response" adds +4 to patient score                                                                        |
| **Preconditions**   | P001 item has base score=10; CSV has contact_attempts=2, outcome="no response"                                                                                 |
| **Test Steps**      | 1. Load CSV<br>2. Query GET /worklist<br>3. Verify P001 item score = 14 (base 10 + 4)<br>4. Query GET /ledger/P001<br>5. Verify ledger has 2 file call entries |
| **Test Data**       | Base score: 10, contact_attempts: 2                                                                                                                            |
| **Expected Result** | Score increases from 10 to 14 (+4); ledger shows 2 file calls                                                                                                  |
| **Priority**        | High                                                                                                                                                           |
| **Test Type**       | Integration / UAT-7 Part 2                                                                                                                                     |

### TC-INT-5-018: File Attempts Display in Ledger with Source="File"

| Field               | Details                                                                                                                                    |
| ------------------- | ------------------------------------------------------------------------------------------------------------------------------------------ |
| **Test Case ID**    | TC-INT-5-018                                                                                                                               |
| **Test Scenario**   | Verify file attempts display in ledger with source="File"                                                                                  |
| **Preconditions**   | CSV loaded with contact_attempts=2 for P001                                                                                                |
| **Test Steps**      | 1. Load CSV<br>2. Open ledger for P001<br>3. Verify 2 entries displayed with source="File"<br>4. Verify entries show outcome="no response" |
| **Test Data**       | File attempts                                                                                                                              |
| **Expected Result** | File attempts visible in ledger; source column shows "File"                                                                                |
| **Priority**        | High                                                                                                                                       |
| **Test Type**       | Integration / E2E                                                                                                                          |

### TC-INT-5-019: File Attempts Update All Patient Items Score

| Field               | Details                                                                                                                                                                          |
| ------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Test Case ID**    | TC-INT-5-019                                                                                                                                                                     |
| **Test Scenario**   | Verify file attempts add +4 to ALL open items for that patient                                                                                                                   |
| **Preconditions**   | P001 has 2 items: Glucose (score=10), HbA1c (score=8); CSV has contact_attempts=2 for P001                                                                                       |
| **Test Steps**      | 1. Load CSV<br>2. Query GET /worklist<br>3. Verify Glucose score = 14 (+4)<br>4. Verify HbA1c score = 12 (+4)<br>5. Verify both items show reason: "Patient not reached 2 times" |
| **Test Data**       | 2 items for P001                                                                                                                                                                 |
| **Expected Result** | Both items gain +4 score; both show updated reason                                                                                                                               |
| **Priority**        | High                                                                                                                                                                             |
| **Test Type**       | Integration / Business Logic                                                                                                                                                     |

### TC-INT-5-020: File Outcome "reached" Does Not Increase Score (AC5.2.2)

| Field               | Details                                                                                                                                                                                                                 |
| ------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Test Case ID**    | TC-INT-5-020                                                                                                                                                                                                            |
| **Test Scenario**   | Verify file row with contact_outcome="reached" does not increase score                                                                                                                                                  |
| **Preconditions**   | CSV has row: patient_id=P002, contact_attempts=1, contact_outcome="reached"                                                                                                                                             |
| **Test Steps**      | 1. Note P002 base score (e.g., 10)<br>2. Load CSV<br>3. Query GET /worklist<br>4. Verify P002 score unchanged (still 10)<br>5. Query GET /ledger/P002<br>6. Verify ledger has 1 entry: source="File", outcome="reached" |
| **Test Data**       | contact_attempts: 1, contact_outcome: "reached"                                                                                                                                                                         |
| **Expected Result** | Score unchanged; ledger shows file attempt as "reached"; no score increase                                                                                                                                              |
| **Priority**        | High                                                                                                                                                                                                                    |
| **Test Type**       | Integration / Business Logic                                                                                                                                                                                            |

### TC-INT-5-021: Reload Same File - File Attempts Not Duplicated (FR2.3)

| Field               | Details                                                                                                                                                                                                  |
| ------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Test Case ID**    | TC-INT-5-021                                                                                                                                                                                             |
| **Test Scenario**   | Verify reloading same CSV does not duplicate file attempts in ledger                                                                                                                                     |
| **Preconditions**   | CSV with P001, contact_attempts=2, outcome="no response" loaded once                                                                                                                                     |
| **Test Steps**      | 1. Load CSV (first time) → ledger has 2 file attempts<br>2. Reload same CSV (FR2.3)<br>3. Query GET /ledger/P001<br>4. Verify ledger still has 2 file attempts (not 4)<br>5. Verify score is +4 (not +8) |
| **Test Data**       | Same CSV reloaded                                                                                                                                                                                        |
| **Expected Result** | File attempts not duplicated; ledger still shows 2 entries; score +4 (not +8)                                                                                                                            |
| **Priority**        | High                                                                                                                                                                                                     |
| **Test Type**       | Integration / Business Logic                                                                                                                                                                             |

### TC-INT-5-022: Add On Top - File Attempts Replaced (FR2.1)

| Field               | Details                                                                                                                                                                                                                                                                                                                     |
| ------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Test Case ID**    | TC-INT-5-022                                                                                                                                                                                                                                                                                                                |
| **Test Scenario**   | Verify "Add on top" replaces file attempts but keeps coordinator marks                                                                                                                                                                                                                                                      |
| **Preconditions**   | CSV1 loaded (contact_attempts=2); coordinator marked P001 "No response" once; total 3 calls                                                                                                                                                                                                                                 |
| **Test Steps**      | 1. Initial state: ledger has 2 file attempts + 1 coordinator mark = 3 entries, score +6<br>2. Load CSV2 (Add on top) with contact_attempts=1 for P001<br>3. Query GET /ledger/P001<br>4. Verify ledger has 1 file attempt + 1 coordinator mark = 2 entries<br>5. Verify score = base + 4 (1 file + 1 coordinator = 2 calls) |
| **Test Data**       | CSV1: contact_attempts=2; CSV2: contact_attempts=1; Add on top                                                                                                                                                                                                                                                              |
| **Expected Result** | File attempts replaced (2→1); coordinator marks kept; total 2 calls; score +4                                                                                                                                                                                                                                               |
| **Priority**        | High                                                                                                                                                                                                                                                                                                                        |
| **Test Type**       | Integration / Business Logic                                                                                                                                                                                                                                                                                                |

### TC-INT-5-023: Clear Existing - All Ledger Entries Removed (FR2.2)

| Field               | Details                                                                                                                                                                                                                    |
| ------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Test Case ID**    | TC-INT-5-023                                                                                                                                                                                                               |
| **Test Scenario**   | Verify "Clear existing" removes all ledger entries (file attempts AND coordinator marks)                                                                                                                                   |
| **Preconditions**   | P001 ledger has 2 file attempts + 1 coordinator mark = 3 entries                                                                                                                                                           |
| **Test Steps**      | 1. Load new CSV (Clear existing) for P001 with contact_attempts=0<br>2. Query GET /ledger/P001<br>3. Verify ledger is empty (0 entries)<br>4. Query GET /worklist<br>5. Verify P001 score is base (no +2 or +4 from calls) |
| **Test Data**       | Clear existing; new CSV with contact_attempts=0                                                                                                                                                                            |
| **Expected Result** | All ledger entries removed; score reset to base; reason cleared                                                                                                                                                            |
| **Priority**        | High                                                                                                                                                                                                                       |
| **Test Type**       | Integration / Business Logic                                                                                                                                                                                               |

### TC-INT-5-024: UAT-7 COMPLETE - File + Coordinator = Total Score

| Field               | Details                                                                                                                                                                                                                                                                                                                                                                                                                                                                        |
| ------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| **Test Case ID**    | TC-UAT-7                                                                                                                                                                                                                                                                                                                                                                                                                                                                       |
| **Test Scenario**   | **UAT-7 COMPLETE**: Verify file attempts (2) + coordinator marks (1) = 3 unanswered calls = +6 score                                                                                                                                                                                                                                                                                                                                                                           |
| **Preconditions**   | P001 item has base score=10; CSV loaded with contact_attempts=2, outcome="no response"                                                                                                                                                                                                                                                                                                                                                                                         |
| **Test Steps**      | 1. Load CSV → P001 score = 14 (base + 4), ledger has 2 file calls<br>2. Coordinator marks P001 "No response" → score = 16 (base + 6), ledger has 3 entries<br>3. Query GET /worklist → verify score=16, reason="Patient not reached 3 times"<br>4. Query GET /ledger/P001 → verify 3 entries: 2 source="File" + 1 source="Coordinator"<br>5. Open ledger in frontend → verify 3 entries displayed, newest first<br>6. Verify reason in worklist: "Patient not reached 3 times" |
| **Test Data**       | Base score: 10, file: 2 calls, coordinator: 1 call                                                                                                                                                                                                                                                                                                                                                                                                                             |
| **Expected Result** | **UAT-7 COMPLETE**: Total 3 calls = +6 score (16 total); ledger shows 3 entries; reason correct                                                                                                                                                                                                                                                                                                                                                                                |
| **Priority**        | High                                                                                                                                                                                                                                                                                                                                                                                                                                                                           |
| **Test Type**       | Integration / E2E / **UAT-7 COMPLETE**                                                                                                                                                                                                                                                                                                                                                                                                                                         |

### TC-INT-5-025: Ledger with Mixed Sources - Newest First

| Field               | Details                                                                                                                                                                            |
| ------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Test Case ID**    | TC-INT-5-025                                                                                                                                                                       |
| **Test Scenario**   | Verify ledger with mixed file and coordinator entries sorted newest first                                                                                                          |
| **Preconditions**   | CSV loaded at 14:00 (2 file attempts); coordinator mark at 15:30                                                                                                                   |
| **Test Steps**      | 1. Query GET /ledger/P001<br>2. Verify order: coordinator mark (15:30), file attempt 1 (14:00), file attempt 2 (14:00)<br>3. Open ledger<br>4. Verify frontend displays same order |
| **Test Data**       | Mixed sources with timestamps                                                                                                                                                      |
| **Expected Result** | Newest entry first (coordinator 15:30); file attempts follow                                                                                                                       |
| **Priority**        | High                                                                                                                                                                               |
| **Test Type**       | Integration                                                                                                                                                                        |

### TC-INT-5-026: Undo Coordinator Mark from Ledger (US4.3.2)

| Field               | Details                                                                                                                                                                                                                           |
| ------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Test Case ID**    | TC-INT-5-026                                                                                                                                                                                                                      |
| **Test Scenario**   | Verify undoing coordinator mark from ledger removes entry and updates score                                                                                                                                                       |
| **Preconditions**   | P001 ledger has 2 file attempts + 1 coordinator mark = 3 entries, score +6                                                                                                                                                        |
| **Test Steps**      | 1. Open ledger for P001<br>2. Click Undo on coordinator mark<br>3. Wait for DELETE /marks success<br>4. Verify ledger now shows 2 entries (file attempts only)<br>5. Query GET /worklist → verify score = base + 4 (2 file calls) |
| **Test Data**       | Mixed entries                                                                                                                                                                                                                     |
| **Expected Result** | Coordinator mark removed; score reduced by -2; file attempts remain                                                                                                                                                               |
| **Priority**        | High                                                                                                                                                                                                                              |
| **Test Type**       | Integration / E2E                                                                                                                                                                                                                 |

### TC-INT-5-027: File Attempts Cannot Be Undone (No Undo Button)

| Field               | Details                                                                                                                                                         |
| ------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Test Case ID**    | TC-INT-5-027                                                                                                                                                    |
| **Test Scenario**   | Verify file attempt entries have no Undo button (cannot be manually undone)                                                                                     |
| **Preconditions**   | P001 ledger has 2 file attempts                                                                                                                                 |
| **Test Steps**      | 1. Query GET /ledger/P001<br>2. Verify file entries do not have mark_id (or mark_id is null)<br>3. Open ledger<br>4. Verify file entries display no Undo button |
| **Test Data**       | File attempts                                                                                                                                                   |
| **Expected Result** | File entries have no Undo button; only coordinator marks can be undone                                                                                          |
| **Priority**        | High                                                                                                                                                            |
| **Test Type**       | Integration                                                                                                                                                     |

### TC-INT-5-028: CSV with No Contact Attempts - No Ledger Entries

| Field               | Details                                                                                                                                                            |
| ------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| **Test Case ID**    | TC-INT-5-028                                                                                                                                                       |
| **Test Scenario**   | Verify CSV row with contact_attempts=0 or null adds no ledger entries                                                                                              |
| **Preconditions**   | CSV has row: patient_id=P003, contact_attempts=0 (or missing)                                                                                                      |
| **Test Steps**      | 1. Load CSV<br>2. Query GET /ledger/P003<br>3. Verify ledger is empty (no file attempts added)<br>4. Query GET /worklist → verify P003 score is base (no increase) |
| **Test Data**       | contact_attempts: 0 or null                                                                                                                                        |
| **Expected Result** | No ledger entries added; score unchanged                                                                                                                           |
| **Priority**        | High                                                                                                                                                               |
| **Test Type**       | Integration / Edge Case                                                                                                                                            |

### TC-INT-5-029: CSV with High Contact Attempts (e.g., 10)

| Field               | Details                                                                                                                                            |
| ------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Test Case ID**    | TC-INT-5-029                                                                                                                                       |
| **Test Scenario**   | Verify CSV row with contact_attempts=10 adds 10 ledger entries and +20 score                                                                       |
| **Preconditions**   | CSV has row: patient_id=P004, contact_attempts=10, contact_outcome="no response"                                                                   |
| **Test Steps**      | 1. Load CSV<br>2. Query GET /ledger/P004<br>3. Verify ledger has 10 file attempt entries<br>4. Query GET /worklist → verify P004 score = base + 20 |
| **Test Data**       | contact_attempts: 10                                                                                                                               |
| **Expected Result** | 10 ledger entries added; score +20; reason: "Patient not reached 10 times"                                                                         |
| **Priority**        | Medium                                                                                                                                             |
| **Test Type**       | Integration / Edge Case                                                                                                                            |

### TC-INT-5-030: File Attempt Timestamp Matches CSV Load Time

| Field               | Details                                                                                                                                                                                   |
| ------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Test Case ID**    | TC-INT-5-030                                                                                                                                                                              |
| **Test Scenario**   | Verify file attempt entries have timestamp matching CSV load time                                                                                                                         |
| **Preconditions**   | CSV loaded at 14:30                                                                                                                                                                       |
| **Test Steps**      | 1. Note system time before load: 14:30<br>2. Load CSV with contact_attempts=2<br>3. Query GET /ledger/P001<br>4. Verify file attempt timestamps are ~14:30 (within 1 second of load time) |
| **Test Data**       | None                                                                                                                                                                                      |
| **Expected Result** | File attempt timestamps accurate (within 1 second of load time)                                                                                                                           |
| **Priority**        | Low                                                                                                                                                                                       |
| **Test Type**       | Integration / Data Integrity                                                                                                                                                              |

---

## Cross-System Integration Tests

### TC-INT-5-031: Ledger Updates After Marking (Real-Time)

| Field               | Details                                                                                                                                                                                   |
| ------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Test Case ID**    | TC-INT-5-031                                                                                                                                                                              |
| **Test Scenario**   | Verify ledger updates immediately after coordinator mark                                                                                                                                  |
| **Preconditions**   | Ledger is open for P001 (1 entry)                                                                                                                                                         |
| **Test Steps**      | 1. Open ledger (1 entry visible)<br>2. Keep ledger open<br>3. Mark P001 item "No response" from worklist<br>4. Observe ledger (or refresh ledger)<br>5. Verify ledger now shows 2 entries |
| **Test Data**       | None                                                                                                                                                                                      |
| **Expected Result** | Ledger updates after mark; new entry visible (may require manual refresh or auto-refresh)                                                                                                 |
| **Priority**        | Medium                                                                                                                                                                                    |
| **Test Type**       | Integration / Real-Time                                                                                                                                                                   |

### TC-INT-5-032: Ledger Updates After Undo

| Field               | Details                                                                                                                                    |
| ------------------- | ------------------------------------------------------------------------------------------------------------------------------------------ |
| **Test Case ID**    | TC-INT-5-032                                                                                                                               |
| **Test Scenario**   | Verify ledger updates immediately after undo (entry removed)                                                                               |
| **Preconditions**   | Ledger is open for P001 (2 entries)                                                                                                        |
| **Test Steps**      | 1. Open ledger (2 entries)<br>2. Click Undo on one entry<br>3. Wait for success<br>4. Observe ledger<br>5. Verify ledger now shows 1 entry |
| **Test Data**       | None                                                                                                                                       |
| **Expected Result** | Ledger auto-updates after undo; undone entry disappears                                                                                    |
| **Priority**        | High                                                                                                                                       |
| **Test Type**       | Integration / Real-Time                                                                                                                    |

### TC-INT-5-033: Worklist Score Reflects Ledger Count

| Field               | Details                                                                                                                                                                          |
| ------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Test Case ID**    | TC-INT-5-033                                                                                                                                                                     |
| **Test Scenario**   | Verify worklist score calculation matches ledger unanswered call count                                                                                                           |
| **Preconditions**   | P001 ledger has 3 unanswered calls (2 file + 1 coordinator)                                                                                                                      |
| **Test Steps**      | 1. Query GET /ledger/P001 → count unanswered calls: 3<br>2. Query GET /worklist → verify P001 score = base + 6 (3 calls × +2)<br>3. Verify reason: "Patient not reached 3 times" |
| **Test Data**       | 3 unanswered calls                                                                                                                                                               |
| **Expected Result** | Worklist score calculation matches ledger count (3 × +2 = +6)                                                                                                                    |
| **Priority**        | High                                                                                                                                                                             |
| **Test Type**       | Integration / Business Logic                                                                                                                                                     |

### TC-INT-5-034: Ledger Entry Persistence After Backend Restart

| Field               | Details                                                                                |
| ------------------- | -------------------------------------------------------------------------------------- |
| **Test Case ID**    | TC-INT-5-034                                                                           |
| **Test Scenario**   | Verify ledger entries persist after backend restarts                                   |
| **Preconditions**   | P001 ledger has 3 entries                                                              |
| **Test Steps**      | 1. Restart backend<br>2. Query GET /ledger/P001<br>3. Verify all 3 entries still exist |
| **Test Data**       | None                                                                                   |
| **Expected Result** | Ledger entries persist in database; all entries returned after restart                 |
| **Priority**        | High                                                                                   |
| **Test Type**       | Integration / Persistence                                                              |

### TC-INT-5-035: Frontend Handles Stale Ledger Data (Cache Invalidation)

| Field               | Details                                                                                                                                                                  |
| ------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| **Test Case ID**    | TC-INT-5-035                                                                                                                                                             |
| **Test Scenario**   | Verify frontend fetches fresh ledger data on each open (no stale cache)                                                                                                  |
| **Preconditions**   | P001 ledger has 1 entry                                                                                                                                                  |
| **Test Steps**      | 1. Open ledger (1 entry)<br>2. Close ledger<br>3. Mark P001 item "No response" (adds 2nd entry)<br>4. Open ledger again<br>5. Verify ledger shows 2 entries (fresh data) |
| **Test Data**       | None                                                                                                                                                                     |
| **Expected Result** | Ledger fetches fresh data on each open; no stale cached data                                                                                                             |
| **Priority**        | High                                                                                                                                                                     |
| **Test Type**       | Integration / Caching                                                                                                                                                    |

### TC-INT-5-036: Concurrent Ledger Opens from Multiple Users

| Field               | Details                                                                                                                                                                                                       |
| ------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Test Case ID**    | TC-INT-5-036                                                                                                                                                                                                  |
| **Test Scenario**   | Verify multiple users can open same patient ledger simultaneously                                                                                                                                             |
| **Preconditions**   | 2 users (browsers) viewing P001 worklist                                                                                                                                                                      |
| **Test Steps**      | 1. User A opens ledger for P001<br>2. User B opens ledger for P001 (simultaneously)<br>3. Verify both see same data<br>4. User A adds mark (adds ledger entry)<br>5. User B refreshes ledger → sees new entry |
| **Test Data**       | 2 concurrent users                                                                                                                                                                                            |
| **Expected Result** | Both users can open ledger; both see correct data; updates reflected on refresh                                                                                                                               |
| **Priority**        | Medium                                                                                                                                                                                                        |
| **Test Type**       | Integration / Concurrency                                                                                                                                                                                     |

---

## Performance Tests

### TC-INT-5-037: Ledger Load Performance with 50 Entries

| Field               | Details                                                                                                                                                         |
| ------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Test Case ID**    | TC-INT-5-037                                                                                                                                                    |
| **Test Scenario**   | Verify GET /ledger performs well with large number of entries (50)                                                                                              |
| **Preconditions**   | P001 has 50 ledger entries                                                                                                                                      |
| **Test Steps**      | 1. Click ledger button<br>2. Measure time from request to response<br>3. Verify response time < 1 second<br>4. Verify frontend displays all 50 entries smoothly |
| **Test Data**       | 50 ledger entries                                                                                                                                               |
| **Expected Result** | GET /ledger completes in under 1 second; frontend renders smoothly                                                                                              |
| **Priority**        | Low                                                                                                                                                             |
| **Test Type**       | Integration / Performance                                                                                                                                       |

### TC-INT-5-038: CSV Load Performance - File Attempts Added Quickly

| Field               | Details                                                                                                                                                        |
| ------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Test Case ID**    | TC-INT-5-038                                                                                                                                                   |
| **Test Scenario**   | Verify CSV load with file attempts completes quickly (no significant slowdown)                                                                                 |
| **Preconditions**   | CSV with 100 rows, each has contact_attempts=2                                                                                                                 |
| **Test Steps**      | 1. Measure time for POST /results/load<br>2. Verify load completes within acceptable time (e.g., < 10 seconds)<br>3. Verify all file attempts added to ledgers |
| **Test Data**       | 100 rows with contact_attempts=2                                                                                                                               |
| **Expected Result** | CSV loads within acceptable time; all file attempts recorded                                                                                                   |
| **Priority**        | Medium                                                                                                                                                         |
| **Test Type**       | Integration / Performance                                                                                                                                      |

---

## Data Integrity and Business Logic Tests

### TC-INT-5-039: Ledger Entry Timestamps Are Immutable

| Field               | Details                                                                                                                                                  |
| ------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Test Case ID**    | TC-INT-5-039                                                                                                                                             |
| **Test Scenario**   | Verify ledger entry timestamps do not change after creation                                                                                              |
| **Preconditions**   | P001 has ledger entry marked at 14:30                                                                                                                    |
| **Test Steps**      | 1. Query GET /ledger/P001 → note timestamp: 14:30<br>2. Wait 1 hour<br>3. Query GET /ledger/P001 again<br>4. Verify timestamp is still 14:30 (unchanged) |
| **Test Data**       | None                                                                                                                                                     |
| **Expected Result** | Ledger entry timestamps are immutable; never change after creation                                                                                       |
| **Priority**        | Medium                                                                                                                                                   |
| **Test Type**       | Integration / Data Integrity                                                                                                                             |

### TC-INT-5-040: Ledger Entry Cannot Be Created Without Patient ID

| Field               | Details                                                                                                                                                             |
| ------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Test Case ID**    | TC-INT-5-040                                                                                                                                                        |
| **Test Scenario**   | Verify backend rejects ledger entry creation without patient_id                                                                                                     |
| **Preconditions**   | Attempt to create mark without valid patient_id                                                                                                                     |
| **Test Steps**      | 1. Send POST /marks with result_id for item with invalid patient_id<br>2. Verify backend returns error<br>3. Query database → verify no orphan ledger entry created |
| **Test Data**       | Invalid patient_id                                                                                                                                                  |
| **Expected Result** | Backend rejects request; no ledger entry created                                                                                                                    |
| **Priority**        | Medium                                                                                                                                                              |
| **Test Type**       | Integration / Validation                                                                                                                                            |

### TC-INT-5-041: Ledger Entry Has Referential Integrity with Results

| Field               | Details                                                                                                                                                    |
| ------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Test Case ID**    | TC-INT-5-041                                                                                                                                               |
| **Test Scenario**   | Verify ledger entries maintain referential integrity with result records                                                                                   |
| **Preconditions**   | P001 has result_id=R123; mark creates ledger entry                                                                                                         |
| **Test Steps**      | 1. Mark result R123 → ledger entry created<br>2. Query database: verify ledger entry references result_id=R123<br>3. Verify result exists in results table |
| **Test Data**       | result_id: R123                                                                                                                                            |
| **Expected Result** | Ledger entry maintains referential integrity; references valid result                                                                                      |
| **Priority**        | Medium                                                                                                                                                     |
| **Test Type**       | Integration / Data Integrity                                                                                                                               |

### TC-INT-5-042: Backend Validates patient_id Format

| Field               | Details                                                                                                            |
| ------------------- | ------------------------------------------------------------------------------------------------------------------ |
| **Test Case ID**    | TC-INT-5-042                                                                                                       |
| **Test Scenario**   | Verify backend validates patient_id format in GET /ledger request                                                  |
| **Preconditions**   | Frontend sends GET /ledger with invalid patient_id                                                                 |
| **Test Steps**      | 1. Send GET /ledger/INVALID%20ID<br>2. Verify backend returns 400 or 404 error<br>3. Verify error message is clear |
| **Test Data**       | patient_id: "INVALID ID" (with special chars)                                                                      |
| **Expected Result** | Backend returns error; validates patient_id format                                                                 |
| **Priority**        | Low                                                                                                                |
| **Test Type**       | Integration / Validation                                                                                           |

### TC-INT-5-043: Score Recalculation Consistency After Ledger Changes

| Field               | Details                                                                                                                                                                                                    |
| ------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Test Case ID**    | TC-INT-5-043                                                                                                                                                                                               |
| **Test Scenario**   | Verify score recalculation is consistent after multiple ledger changes                                                                                                                                     |
| **Preconditions**   | P001 item has base score=10                                                                                                                                                                                |
| **Test Steps**      | 1. Load CSV with contact_attempts=2 → score = 14<br>2. Mark "No response" → score = 16<br>3. Undo mark → score = 14<br>4. Mark "No response" again → score = 16<br>5. Verify score is correct at each step |
| **Test Data**       | Base score: 10                                                                                                                                                                                             |
| **Expected Result** | Score calculations are accurate and consistent: 10 → 14 → 16 → 14 → 16                                                                                                                                     |
| **Priority**        | High                                                                                                                                                                                                       |
| **Test Type**       | Integration / Business Logic                                                                                                                                                                               |

---

## Error Recovery and Edge Cases

### TC-INT-5-044: GET /ledger for Non-Existent Patient

| Field               | Details                                                                                                                                                                                      |
| ------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Test Case ID**    | TC-INT-5-044                                                                                                                                                                                 |
| **Test Scenario**   | Verify GET /ledger handles request for non-existent patient gracefully                                                                                                                       |
| **Preconditions**   | Patient P999 does not exist                                                                                                                                                                  |
| **Test Steps**      | 1. Send GET /ledger/P999<br>2. Verify backend returns 404 or 200 with empty array (design decision)<br>3. Verify frontend displays: "No marks or calls recorded yet." or "Patient not found" |
| **Test Data**       | patient_id: "P999" (non-existent)                                                                                                                                                            |
| **Expected Result** | Backend returns 404 or empty array; frontend handles gracefully                                                                                                                              |
| **Priority**        | Medium                                                                                                                                                                                       |
| **Test Type**       | Integration / Error Handling                                                                                                                                                                 |

### TC-INT-5-045: Backend Network Timeout - GET /ledger

| Field               | Details                                                                                                                     |
| ------------------- | --------------------------------------------------------------------------------------------------------------------------- |
| **Test Case ID**    | TC-INT-5-045                                                                                                                |
| **Test Scenario**   | Verify frontend handles network timeout during GET /ledger                                                                  |
| **Preconditions**   | Backend does not respond within timeout (30s)                                                                               |
| **Test Steps**      | 1. Click ledger button<br>2. Wait 30 seconds<br>3. Verify timeout error displayed<br>4. Verify modal does not hang or crash |
| **Test Data**       | Mock timeout                                                                                                                |
| **Expected Result** | Timeout error displayed; modal can be closed or retried                                                                     |
| **Priority**        | High                                                                                                                        |
| **Test Type**       | Integration / Error Handling                                                                                                |

### TC-INT-5-046: Ledger Entry Deletion on Result Deletion

| Field               | Details                                                                                                                           |
| ------------------- | --------------------------------------------------------------------------------------------------------------------------------- |
| **Test Case ID**    | TC-INT-5-046                                                                                                                      |
| **Test Scenario**   | Verify ledger entries are deleted (or orphaned) when result is deleted (if result deletion is supported)                          |
| **Preconditions**   | P001 has result R123 with 1 mark (ledger entry)                                                                                   |
| **Test Steps**      | 1. Delete result R123 (if supported)<br>2. Query GET /ledger/P001<br>3. Verify ledger entry is removed (or handled appropriately) |
| **Test Data**       | result_id: R123                                                                                                                   |
| **Expected Result** | Ledger entry removed or handled correctly (cascade delete or soft delete)                                                         |
| **Priority**        | Low                                                                                                                               |
| **Test Type**       | Integration / Edge Case                                                                                                           |

### TC-INT-5-047: Retry After Ledger Load Failure

| Field               | Details                                                                                                                                      |
| ------------------- | -------------------------------------------------------------------------------------------------------------------------------------------- |
| **Test Case ID**    | TC-INT-5-047                                                                                                                                 |
| **Test Scenario**   | Verify user can retry loading ledger after failure                                                                                           |
| **Preconditions**   | First GET /ledger attempt fails (500)                                                                                                        |
| **Test Steps**      | 1. Click ledger button → fails<br>2. Fix backend issue<br>3. Click "Retry" or close and reopen ledger<br>4. Verify ledger loads successfully |
| **Test Data**       | None                                                                                                                                         |
| **Expected Result** | Retry succeeds; ledger displays entries                                                                                                      |
| **Priority**        | Medium                                                                                                                                       |
| **Test Type**       | Integration / Error Recovery                                                                                                                 |

---

## Summary Statistics

- **Total Integration Test Cases**: 47
- **High Priority**: 35
- **Medium Priority**: 10
- **Low Priority**: 2
- **Coverage Areas**:
  - Ledger API: 15 test cases
  - File Attempts Logic: 14 test cases (including **UAT-7 COMPLETE**)
  - Cross-System Integration: 6 test cases
  - Performance: 2 test cases
  - Data Integrity: 5 test cases
  - Error Recovery: 5 test cases

---

## Test Execution Notes

### Prerequisites

- Both frontend (React + Vite) and backend (FastAPI) must be running
- Database must be accessible and in a known state before each test
- Test CSV files should include varying contact_attempts and contact_outcome values

### UAT-7 COMPLETE Coverage

**TC-UAT-7** (TC-INT-5-024) specifically addresses **UAT-7 COMPLETE** (file attempts + coordinator marks):

- File attempts: contact_attempts=2, outcome="no response" → 2 entries in ledger, +4 score
- Coordinator mark: "No response" → 1 entry in ledger, +2 score
- **Total**: 3 unanswered calls → 3 ledger entries → +6 score → "Patient not reached 3 times"

### Test Data Requirements

- Patients: P001, P002, P003 with varying results and ledger entries
- CSV files with varying contact_attempts (0, 1, 2, 10) and contact_outcome ("no response", "reached")
- Mixed ledger entries: file attempts and coordinator marks
- Base scores: 10 (for score calculation tests)

### Automation Recommendations

- **High priority** test cases should be automated first
- Use Playwright or Cypress for E2E flows (open ledger → verify entries → undo → close)
- Use pytest for backend API contract tests (GET /ledger, file attempts integration)
- Group tests by US for parallel execution
- Mock backend delays for performance tests

### Critical Paths to Test First

1. **GET /ledger API**: TC-INT-5-001 through TC-INT-5-008
2. **File attempts in ledger**: TC-INT-5-016 through TC-INT-5-021
3. **UAT-7 COMPLETE**: TC-INT-5-024 (TC-UAT-7)
4. **Add on top / Clear existing**: TC-INT-5-022, TC-INT-5-023
5. **Undo from ledger**: TC-INT-5-026

### Performance Baselines

- GET /ledger: < 500ms (TC-INT-5-012)
- CSV load with file attempts: < 10 seconds for 100 rows (TC-INT-5-038)
- Ledger with 50 entries: < 1 second load (TC-INT-5-037)

### UAT-7 Test Execution Order

1. Load CSV with contact_attempts=2, outcome="no response" (TC-INT-5-016, TC-INT-5-017)
2. Verify ledger shows 2 file attempts, score +4 (TC-INT-5-018)
3. Coordinator marks "No response" (Epic 4 test)
4. **TC-INT-5-024 (TC-UAT-7)**: Verify total 3 calls, +6 score, ledger shows all 3 entries
