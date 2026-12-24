# Epic 4: Mark and Undo - Integration Test Cases

## Test Coverage Summary

This document contains **end-to-end integration** test cases for Epic 4: Mark and Undo. These tests require both the React frontend and FastAPI backend repos to be running and validate full workflows including API communication, data persistence, scoring logic, and cross-system behavior.

For frontend-only component and UI tests, see `epic4-marking-ui.md` in the frontend-only folder.

---

## US4.1 - Mark an Item Done

### TC-INT-4-001: Mark Item as Booked - Full Flow (AC4.1.1)

| Field               | Details                                                                                                                                                                                                                                                                     |
| ------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Test Case ID**    | TC-INT-4-001                                                                                                                                                                                                                                                                |
| **Test Scenario**   | Verify marking item as Booked moves it to Done tab with mark and timestamp                                                                                                                                                                                                  |
| **Preconditions**   | Backend has open item: P001, Glucose, Abnormal; Frontend displays item                                                                                                                                                                                                      |
| **Test Steps**      | 1. Navigate to Open tab<br>2. Click "Booked" button on P001 Glucose item<br>3. Wait for API response<br>4. Verify snackbar: "Marked Booked — Undo"<br>5. Verify item removed from Open tab<br>6. Navigate to Done tab<br>7. Verify item appears with "Booked" and timestamp |
| **Test Data**       | Item: P001, Glucose, Abnormal                                                                                                                                                                                                                                               |
| **Expected Result** | POST /marks succeeds; item moves to Done; Done tab shows "Booked" with timestamp (within 1 second of click); snackbar displays                                                                                                                                              |
| **Priority**        | High                                                                                                                                                                                                                                                                        |
| **Test Type**       | Integration / E2E                                                                                                                                                                                                                                                           |

### TC-INT-4-002: Mark Item as Contacted - Full Flow

| Field               | Details                                                                                                                                                                                                        |
| ------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Test Case ID**    | TC-INT-4-002                                                                                                                                                                                                   |
| **Test Scenario**   | Verify marking item as Contacted moves it to Done tab                                                                                                                                                          |
| **Preconditions**   | Backend has open item: P002, HbA1c, Abnormal                                                                                                                                                                   |
| **Test Steps**      | 1. Click "Contacted" button on P002 item<br>2. Verify snackbar: "Marked Contacted — Undo"<br>3. Verify item removed from Open tab<br>4. Navigate to Done tab<br>5. Verify item shows "Contacted" and timestamp |
| **Test Data**       | Item: P002, HbA1c, Abnormal                                                                                                                                                                                    |
| **Expected Result** | POST /marks succeeds; item moves to Done; timestamp within 1 second (NFR2)                                                                                                                                     |
| **Priority**        | High                                                                                                                                                                                                           |
| **Test Type**       | Integration / E2E                                                                                                                                                                                              |

### TC-INT-4-003: Mark Item as No Action Needed - Full Flow

| Field               | Details                                                                                                                                                                              |
| ------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| **Test Case ID**    | TC-INT-4-003                                                                                                                                                                         |
| **Test Scenario**   | Verify marking item as No Action Needed moves it to Done tab                                                                                                                         |
| **Preconditions**   | Backend has open item: P003, CT Chest, Suspicious                                                                                                                                    |
| **Test Steps**      | 1. Click "No Action Needed" button<br>2. Verify snackbar<br>3. Verify item removed from Open tab<br>4. Navigate to Done tab<br>5. Verify item shows "No Action Needed" and timestamp |
| **Test Data**       | Item: P003, CT Chest, Suspicious                                                                                                                                                     |
| **Expected Result** | POST /marks succeeds; item moves to Done                                                                                                                                             |
| **Priority**        | High                                                                                                                                                                                 |
| **Test Type**       | Integration / E2E                                                                                                                                                                    |

### TC-INT-4-004: POST /marks API Contract

| Field               | Details                                                                                                                                                                                                              |
| ------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Test Case ID**    | TC-INT-4-004                                                                                                                                                                                                         |
| **Test Scenario**   | Verify POST /marks request and response format                                                                                                                                                                       |
| **Preconditions**   | Frontend ready to mark item; network inspector open                                                                                                                                                                  |
| **Test Steps**      | 1. Click "Booked" button<br>2. Inspect POST /marks request<br>3. Verify request body: {result_id: "...", mark_type: "Booked"}<br>4. Verify response: 200 status, {mark_id: "...", marked_at: "2024-01-15T14:30:00Z"} |
| **Test Data**       | None                                                                                                                                                                                                                 |
| **Expected Result** | Request: JSON body with result_id and mark_type; Response: 200 with mark_id and marked_at                                                                                                                            |
| **Priority**        | High                                                                                                                                                                                                                 |
| **Test Type**       | Integration / API Contract                                                                                                                                                                                           |

### TC-INT-4-005: Mark Persists in Database

| Field               | Details                                                                                                                                                         |
| ------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Test Case ID**    | TC-INT-4-005                                                                                                                                                    |
| **Test Scenario**   | Verify mark is stored in backend database                                                                                                                       |
| **Preconditions**   | Item P001 is marked as Booked                                                                                                                                   |
| **Test Steps**      | 1. Mark item<br>2. Query backend database directly for marks table<br>3. Verify mark record exists: result_id, mark_type="Booked", marked_at timestamp, mark_id |
| **Test Data**       | Item: P001                                                                                                                                                      |
| **Expected Result** | Database contains mark record with correct fields                                                                                                               |
| **Priority**        | High                                                                                                                                                            |
| **Test Type**       | Integration / Data Integrity                                                                                                                                    |

### TC-INT-4-006: Mark Closes Item (Status Changes to Closed)

| Field               | Details                                                                                                                      |
| ------------------- | ---------------------------------------------------------------------------------------------------------------------------- |
| **Test Case ID**    | TC-INT-4-006                                                                                                                 |
| **Test Scenario**   | Verify marking with closing mark changes result status to closed                                                             |
| **Preconditions**   | Item is open                                                                                                                 |
| **Test Steps**      | 1. Mark item with "Booked"<br>2. Query backend database for result<br>3. Verify result status = "closed" or is_closed = true |
| **Test Data**       | None                                                                                                                         |
| **Expected Result** | Result status is updated to closed in database                                                                               |
| **Priority**        | High                                                                                                                         |
| **Test Type**       | Integration / Business Logic                                                                                                 |

### TC-INT-4-007: Normal Item Accepts Contacted Mark (AC4.1.2)

| Field               | Details                                                                                                                   |
| ------------------- | ------------------------------------------------------------------------------------------------------------------------- |
| **Test Case ID**    | TC-INT-4-007                                                                                                              |
| **Test Scenario**   | Verify normal band item accepts Contacted mark (marks not restricted by band)                                             |
| **Preconditions**   | Backend has item: P004, Glucose, Normal (band="Normal")                                                                   |
| **Test Steps**      | 1. Click "Contacted" on Normal band item<br>2. Verify POST /marks succeeds (200 response)<br>3. Verify item moves to Done |
| **Test Data**       | Item: P004, Glucose, Normal                                                                                               |
| **Expected Result** | Mark succeeds; Normal band does not restrict Contacted mark                                                               |
| **Priority**        | High                                                                                                                      |
| **Test Type**       | Integration                                                                                                               |

### TC-INT-4-008: Double-Submit Guard - Only One Mark Recorded (AC4.1.3)

| Field               | Details                                                                                                                                                                                                                                   |
| ------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Test Case ID**    | TC-INT-4-008                                                                                                                                                                                                                              |
| **Test Scenario**   | Verify double-tapping mark button records only one mark                                                                                                                                                                                   |
| **Preconditions**   | Frontend has double-submit prevention; backend has idempotency                                                                                                                                                                            |
| **Test Steps**      | 1. Rapidly double-click "Contacted" button<br>2. Observe network requests<br>3. Verify only one POST /marks request is sent OR backend deduplicates<br>4. Query database for marks<br>5. Verify only 1 mark record exists for this result |
| **Test Data**       | None                                                                                                                                                                                                                                      |
| **Expected Result** | Only 1 mark recorded in database (double-submit prevented frontend or backend)                                                                                                                                                            |
| **Priority**        | High                                                                                                                                                                                                                                      |
| **Test Type**       | Integration / Edge Case                                                                                                                                                                                                                   |

### TC-INT-4-009: Backend Save Failure - Item Stays Open (AC4.1.4)

| Field               | Details                                                                                                                                                                                                       |
| ------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Test Case ID**    | TC-INT-4-009                                                                                                                                                                                                  |
| **Test Scenario**   | Verify mark save failure keeps item open and shows error                                                                                                                                                      |
| **Preconditions**   | Backend configured to return 500 error                                                                                                                                                                        |
| **Test Steps**      | 1. Click "Booked" button<br>2. Wait for error response (500)<br>3. Verify frontend displays: "Not saved — try again"<br>4. Verify item remains on Open tab<br>5. Query backend: verify no mark record created |
| **Test Data**       | Mock backend error                                                                                                                                                                                            |
| **Expected Result** | Error message displayed; item stays open; no mark in database                                                                                                                                                 |
| **Priority**        | High                                                                                                                                                                                                          |
| **Test Type**       | Integration / Error Handling                                                                                                                                                                                  |

### TC-INT-4-010: Backend Timeout - Item Stays Open

| Field               | Details                                                                                                                                                      |
| ------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| **Test Case ID**    | TC-INT-4-010                                                                                                                                                 |
| **Test Scenario**   | Verify mark save timeout keeps item open and shows error                                                                                                     |
| **Preconditions**   | Backend does not respond within timeout (30s)                                                                                                                |
| **Test Steps**      | 1. Click mark button<br>2. Wait 30 seconds<br>3. Verify timeout error displayed<br>4. Verify item remains on Open tab<br>5. Verify backend: no mark recorded |
| **Test Data**       | Mock timeout                                                                                                                                                 |
| **Expected Result** | Timeout error displayed; item stays open; no mark saved                                                                                                      |
| **Priority**        | High                                                                                                                                                         |
| **Test Type**       | Integration / Error Handling                                                                                                                                 |

### TC-INT-4-011: Worklist Updates Within 1 Second (AC4.1.1 - NFR2)

| Field               | Details                                                                                                                                |
| ------------------- | -------------------------------------------------------------------------------------------------------------------------------------- |
| **Test Case ID**    | TC-INT-4-011                                                                                                                           |
| **Test Scenario**   | Verify worklist updates within 1 second after mark (NFR2 performance requirement)                                                      |
| **Preconditions**   | Both apps running in production-like environment                                                                                       |
| **Test Steps**      | 1. Start timer<br>2. Click "Booked" button<br>3. Measure time until item disappears from Open tab<br>4. Verify elapsed time < 1 second |
| **Test Data**       | Standard open item                                                                                                                     |
| **Expected Result** | Item removed from Open tab within 1 second of mark button click                                                                        |
| **Priority**        | High                                                                                                                                   |
| **Test Type**       | Integration / Performance                                                                                                              |

### TC-INT-4-012: Multiple Marks on Different Items

| Field               | Details                                                                                                                                                                               |
| ------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Test Case ID**    | TC-INT-4-012                                                                                                                                                                          |
| **Test Scenario**   | Verify multiple items can be marked sequentially without interference                                                                                                                 |
| **Preconditions**   | Open tab has 3 items: P001, P002, P003                                                                                                                                                |
| **Test Steps**      | 1. Mark P001 as "Booked"<br>2. Mark P002 as "Contacted"<br>3. Mark P003 as "No Action Needed"<br>4. Verify all 3 items move to Done<br>5. Query database: verify 3 mark records exist |
| **Test Data**       | 3 open items                                                                                                                                                                          |
| **Expected Result** | All 3 items marked successfully; 3 marks in database; all on Done tab                                                                                                                 |
| **Priority**        | High                                                                                                                                                                                  |
| **Test Type**       | Integration                                                                                                                                                                           |

---

## US4.2 - Record a Patient Who Didn't Answer

### TC-INT-4-013: No Response Mark - Item Stays Open (AC4.2.1)

| Field               | Details                                                                                                                                                                                                 |
| ------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Test Case ID**    | TC-INT-4-013                                                                                                                                                                                            |
| **Test Scenario**   | Verify "No response" mark keeps item on Open tab (non-closing mark)                                                                                                                                     |
| **Preconditions**   | Backend has open item: P001, Glucose, Abnormal                                                                                                                                                          |
| **Test Steps**      | 1. Click "No response" button<br>2. Wait for POST /marks success<br>3. Verify snackbar: "Marked No response — Undo"<br>4. Verify item remains on Open tab<br>5. Verify Done tab does NOT show this item |
| **Test Data**       | Item: P001, Glucose                                                                                                                                                                                     |
| **Expected Result** | POST /marks succeeds; item stays open; not on Done tab; mark recorded in database                                                                                                                       |
| **Priority**        | High                                                                                                                                                                                                    |
| **Test Type**       | Integration / E2E                                                                                                                                                                                       |

### TC-INT-4-014: No Response Adds to Patient Ledger (AC4.2.1)

| Field               | Details                                                                                                                                                                                        |
| ------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Test Case ID**    | TC-INT-4-014                                                                                                                                                                                   |
| **Test Scenario**   | Verify "No response" mark creates patient ledger entry                                                                                                                                         |
| **Preconditions**   | Patient P001 has no ledger entries; item is open                                                                                                                                               |
| **Test Steps**      | 1. Click "No response" on P001 item<br>2. Wait for success<br>3. Query backend GET /ledger?patient_id=P001<br>4. Verify ledger entry exists: outcome="no response", timestamp, source="manual" |
| **Test Data**       | Item: P001                                                                                                                                                                                     |
| **Expected Result** | Patient ledger contains 1 entry with outcome="no response"                                                                                                                                     |
| **Priority**        | High                                                                                                                                                                                           |
| **Test Type**       | Integration / Business Logic                                                                                                                                                                   |

### TC-INT-4-015: No Response Increases Score by +2 (AC4.2.1)

| Field               | Details                                                                                                                                  |
| ------------------- | ---------------------------------------------------------------------------------------------------------------------------------------- |
| **Test Case ID**    | TC-INT-4-015                                                                                                                             |
| **Test Scenario**   | Verify "No response" mark adds +2 to patient item score                                                                                  |
| **Preconditions**   | Patient P001 has item with score=10                                                                                                      |
| **Test Steps**      | 1. Click "No response" on P001 item<br>2. Wait for success<br>3. Query backend GET /worklist<br>4. Verify P001 item score is now 12 (+2) |
| **Test Data**       | Initial score: 10                                                                                                                        |
| **Expected Result** | Score increases from 10 to 12                                                                                                            |
| **Priority**        | High                                                                                                                                     |
| **Test Type**       | Integration / Business Logic                                                                                                             |

### TC-INT-4-016: No Response Increases Score for All Patient Items (AC4.2.1)

| Field               | Details                                                                                                                                                                           |
| ------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Test Case ID**    | TC-INT-4-016                                                                                                                                                                      |
| **Test Scenario**   | Verify "No response" on one item increases score for ALL open items for that patient                                                                                              |
| **Preconditions**   | Patient P001 has 2 open items: Glucose (score=10), HbA1c (score=8)                                                                                                                |
| **Test Steps**      | 1. Click "No response" on P001 Glucose<br>2. Wait for success<br>3. Query backend GET /worklist<br>4. Verify P001 Glucose score = 12<br>5. Verify P001 HbA1c score = 10 (also +2) |
| **Test Data**       | 2 items for P001                                                                                                                                                                  |
| **Expected Result** | Both items gain +2 score; Glucose: 12, HbA1c: 10                                                                                                                                  |
| **Priority**        | High                                                                                                                                                                              |
| **Test Type**       | Integration / Business Logic                                                                                                                                                      |

### TC-INT-4-017: Reason Text Updates After No Response (AC4.2.2 - UAT-7 Part 1)

| Field               | Details                                                                                                                                               |
| ------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Test Case ID**    | TC-INT-4-017                                                                                                                                          |
| **Test Scenario**   | Verify reason text updates to "Patient not reached 1 times" after first No response                                                                   |
| **Preconditions**   | Patient P001 has 0 unanswered calls                                                                                                                   |
| **Test Steps**      | 1. Click "No response" on P001 item<br>2. Wait for success<br>3. Query backend GET /worklist<br>4. Verify reason field: "Patient not reached 1 times" |
| **Test Data**       | Item: P001                                                                                                                                            |
| **Expected Result** | Reason updated to "Patient not reached 1 times"                                                                                                       |
| **Priority**        | High                                                                                                                                                  |
| **Test Type**       | Integration / UAT-7 Part 1                                                                                                                            |

### TC-INT-4-018: Multiple No Response Marks Increment Count (AC4.2.2 - UAT-7 Part 1)

| Field               | Details                                                                                                                                                                                  |
| ------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Test Case ID**    | TC-INT-4-018                                                                                                                                                                             |
| **Test Scenario**   | Verify multiple "No response" marks increment unanswered call count                                                                                                                      |
| **Preconditions**   | Patient P001 has 1 unanswered call already                                                                                                                                               |
| **Test Steps**      | 1. Click "No response" on P001 item<br>2. Wait for success<br>3. Query backend GET /worklist<br>4. Verify reason: "Patient not reached 2 times"<br>5. Verify score increased by +2 again |
| **Test Data**       | Item: P001 with 1 prior unanswered call                                                                                                                                                  |
| **Expected Result** | Reason: "Patient not reached 2 times"; score +2 from previous                                                                                                                            |
| **Priority**        | High                                                                                                                                                                                     |
| **Test Type**       | Integration / UAT-7 Part 1                                                                                                                                                               |

### TC-INT-4-019: Patient with 2 Unanswered Calls - Score +4 Total (AC4.2.2 - UAT-7 Part 1)

| Field               | Details                                                                                                                                                                                               |
| ------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Test Case ID**    | TC-INT-4-019                                                                                                                                                                                          |
| **Test Scenario**   | Verify patient with 2 unanswered calls has score +4 higher than base                                                                                                                                  |
| **Preconditions**   | Patient P001 item has base score=10; mark "No response" twice                                                                                                                                         |
| **Test Steps**      | 1. Mark P001 item "No response" (1st time)<br>2. Verify score = 12<br>3. Mark "No response" again (2nd time)<br>4. Verify score = 14 (base 10 + 4)<br>5. Verify reason: "Patient not reached 2 times" |
| **Test Data**       | Base score: 10                                                                                                                                                                                        |
| **Expected Result** | After 2 No response marks: score=14, reason="Patient not reached 2 times"                                                                                                                             |
| **Priority**        | High                                                                                                                                                                                                  |
| **Test Type**       | Integration / UAT-7 Part 1                                                                                                                                                                            |

### TC-INT-4-020: Worklist Re-Ranks After No Response

| Field               | Details                                                                                                                                                              |
| ------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Test Case ID**    | TC-INT-4-020                                                                                                                                                         |
| **Test Scenario**   | Verify worklist re-ranks items after "No response" mark (score +2)                                                                                                   |
| **Preconditions**   | Open tab has: P001 (score=10), P002 (score=12), P003 (score=8)                                                                                                       |
| **Test Steps**      | 1. Initial order: P002 (12), P001 (10), P003 (8)<br>2. Mark P001 "No response" (score → 12)<br>3. Query GET /worklist<br>4. Verify new order reflects updated scores |
| **Test Data**       | 3 items with varying scores                                                                                                                                          |
| **Expected Result** | Worklist re-ranks; P001 moves up if score now higher than others                                                                                                     |
| **Priority**        | High                                                                                                                                                                 |
| **Test Type**       | Integration / Business Logic                                                                                                                                         |

### TC-INT-4-021: Frontend Fetches Updated Worklist After No Response

| Field               | Details                                                                                                                                                                                                                     |
| ------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Test Case ID**    | TC-INT-4-021                                                                                                                                                                                                                |
| **Test Scenario**   | Verify frontend fetches updated worklist after "No response" to reflect score and reason changes                                                                                                                            |
| **Preconditions**   | Item marked "No response"                                                                                                                                                                                                   |
| **Test Steps**      | 1. Mark item "No response"<br>2. Observe network: verify GET /worklist request after POST /marks success<br>3. Verify updated worklist response includes new score and reason<br>4. Verify frontend displays updated values |
| **Test Data**       | None                                                                                                                                                                                                                        |
| **Expected Result** | Frontend fetches updated worklist; displays new score and reason                                                                                                                                                            |
| **Priority**        | High                                                                                                                                                                                                                        |
| **Test Type**       | Integration                                                                                                                                                                                                                 |

### TC-INT-4-022: POST /marks for No Response - API Contract

| Field               | Details                                                                                                                                                                                               |
| ------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Test Case ID**    | TC-INT-4-022                                                                                                                                                                                          |
| **Test Scenario**   | Verify POST /marks request and response for "No response" mark                                                                                                                                        |
| **Preconditions**   | Item ready to mark                                                                                                                                                                                    |
| **Test Steps**      | 1. Click "No response" button<br>2. Inspect POST /marks request<br>3. Verify request: {result_id: "...", mark_type: "No response"}<br>4. Verify response: 200 with {mark_id: "...", marked_at: "..."} |
| **Test Data**       | None                                                                                                                                                                                                  |
| **Expected Result** | Request and response match API contract                                                                                                                                                               |
| **Priority**        | High                                                                                                                                                                                                  |
| **Test Type**       | Integration / API Contract                                                                                                                                                                            |

---

## US4.3 - Done Tab and Undo

### TC-INT-4-023: GET /done API Contract

| Field               | Details                                                                                                                                                                                                    |
| ------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Test Case ID**    | TC-INT-4-023                                                                                                                                                                                               |
| **Test Scenario**   | Verify GET /done returns list of done items with required fields                                                                                                                                           |
| **Preconditions**   | Backend has 3 marked items                                                                                                                                                                                 |
| **Test Steps**      | 1. Navigate to Done tab<br>2. Observe GET /done request<br>3. Verify 200 response<br>4. Verify response: array of items with fields: result_id, patient_id, test_type, band, mark_type, marked_at, mark_id |
| **Test Data**       | None                                                                                                                                                                                                       |
| **Expected Result** | GET /done returns 200 with array of done items; each has required fields                                                                                                                                   |
| **Priority**        | High                                                                                                                                                                                                       |
| **Test Type**       | Integration / API Contract                                                                                                                                                                                 |

### TC-INT-4-024: Done Tab Shows Items Marked Today (AC4.3.1)

| Field               | Details                                                                                                   |
| ------------------- | --------------------------------------------------------------------------------------------------------- |
| **Test Case ID**    | TC-INT-4-024                                                                                              |
| **Test Scenario**   | Verify Done tab displays items marked today                                                               |
| **Preconditions**   | 3 items marked today: P001 (Booked at 14:00), P002 (Contacted at 15:30), P003 (No Action Needed at 12:00) |
| **Test Steps**      | 1. Navigate to Done tab<br>2. Verify all 3 items are displayed<br>3. Verify each shows mark type and time |
| **Test Data**       | 3 marked items                                                                                            |
| **Expected Result** | Done tab shows all 3 items with mark type and timestamp                                                   |
| **Priority**        | High                                                                                                      |
| **Test Type**       | Integration / E2E                                                                                         |

### TC-INT-4-025: Done Items Sorted Newest First (AC4.3.1)

| Field               | Details                                                                                                 |
| ------------------- | ------------------------------------------------------------------------------------------------------- |
| **Test Case ID**    | TC-INT-4-025                                                                                            |
| **Test Scenario**   | Verify Done tab displays items in newest-first order                                                    |
| **Preconditions**   | Backend has items marked at: 14:00, 15:30, 12:00                                                        |
| **Test Steps**      | 1. Navigate to Done tab<br>2. Observe item order<br>3. Verify order: 15:30, 14:00, 12:00 (newest first) |
| **Test Data**       | Items with different timestamps                                                                         |
| **Expected Result** | Items displayed newest first (descending marked_at)                                                     |
| **Priority**        | High                                                                                                    |
| **Test Type**       | Integration                                                                                             |

### TC-INT-4-026: Done Item Shows All Required Fields

| Field               | Details                                                                                                   |
| ------------------- | --------------------------------------------------------------------------------------------------------- |
| **Test Case ID**    | TC-INT-4-026                                                                                              |
| **Test Scenario**   | Verify each done item displays patient ID, test type, band, mark type, timestamp, and Undo button         |
| **Preconditions**   | Done tab has item: P001, Glucose, Abnormal, Booked, 14:30                                                 |
| **Test Steps**      | 1. Observe done item<br>2. Verify displays: P001, Glucose, Abnormal badge, "Booked", "14:30", Undo button |
| **Test Data**       | Done item with all fields                                                                                 |
| **Expected Result** | All fields displayed correctly                                                                            |
| **Priority**        | High                                                                                                      |
| **Test Type**       | Integration                                                                                               |

### TC-INT-4-027: Undo from Done Tab - DELETE /marks API (AC4.3.2)

| Field               | Details                                                                                                                                               |
| ------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Test Case ID**    | TC-INT-4-027                                                                                                                                          |
| **Test Scenario**   | Verify clicking Undo sends DELETE /marks/{mark_id} request                                                                                            |
| **Preconditions**   | Done tab has item with mark_id="abc123"                                                                                                               |
| **Test Steps**      | 1. Click Undo button on done item<br>2. Observe network request<br>3. Verify DELETE /marks/abc123 request<br>4. Verify response: 200 or 204 (success) |
| **Test Data**       | mark_id: "abc123"                                                                                                                                     |
| **Expected Result** | DELETE /marks/abc123 sent; 200 or 204 response                                                                                                        |
| **Priority**        | High                                                                                                                                                  |
| **Test Type**       | Integration / API Contract                                                                                                                            |

### TC-INT-4-028: Undo Removes Mark from Database (AC4.3.2)

| Field               | Details                                                                                                                               |
| ------------------- | ------------------------------------------------------------------------------------------------------------------------------------- |
| **Test Case ID**    | TC-INT-4-028                                                                                                                          |
| **Test Scenario**   | Verify undo removes mark record from database                                                                                         |
| **Preconditions**   | Item P001 marked as Booked; mark_id="abc123"                                                                                          |
| **Test Steps**      | 1. Query database: verify mark record exists<br>2. Click Undo<br>3. Wait for success<br>4. Query database: verify mark record deleted |
| **Test Data**       | mark_id: "abc123"                                                                                                                     |
| **Expected Result** | Mark record removed from database                                                                                                     |
| **Priority**        | High                                                                                                                                  |
| **Test Type**       | Integration / Data Integrity                                                                                                          |

### TC-INT-4-029: Undo Returns Item to Open Tab (AC4.3.2)

| Field               | Details                                                                                                                                                                  |
| ------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| **Test Case ID**    | TC-INT-4-029                                                                                                                                                             |
| **Test Scenario**   | Verify undo returns item to Open tab at ranked position                                                                                                                  |
| **Preconditions**   | Item P001 is on Done tab (marked Booked)                                                                                                                                 |
| **Test Steps**      | 1. Click Undo on P001<br>2. Wait for success<br>3. Navigate to Open tab<br>4. Verify P001 is back on Open tab<br>5. Verify item is in correct ranked position (by score) |
| **Test Data**       | Item: P001 with score=10                                                                                                                                                 |
| **Expected Result** | P001 returns to Open tab; positioned correctly by score                                                                                                                  |
| **Priority**        | High                                                                                                                                                                     |
| **Test Type**       | Integration / E2E                                                                                                                                                        |

### TC-INT-4-030: Undo Re-Opens Result (Status Changes Back)

| Field               | Details                                                                                                                            |
| ------------------- | ---------------------------------------------------------------------------------------------------------------------------------- |
| **Test Case ID**    | TC-INT-4-030                                                                                                                       |
| **Test Scenario**   | Verify undo changes result status back to open                                                                                     |
| **Preconditions**   | Item P001 marked Booked (status=closed)                                                                                            |
| **Test Steps**      | 1. Query database: verify P001 status=closed<br>2. Click Undo<br>3. Wait for success<br>4. Query database: verify P001 status=open |
| **Test Data**       | Item: P001                                                                                                                         |
| **Expected Result** | Result status changes from closed to open                                                                                          |
| **Priority**        | High                                                                                                                               |
| **Test Type**       | Integration / Business Logic                                                                                                       |

### TC-INT-4-031: Undo No Response Removes Ledger Entry (AC4.3.3)

| Field               | Details                                                                                                                                                                             |
| ------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Test Case ID**    | TC-INT-4-031                                                                                                                                                                        |
| **Test Scenario**   | Verify undoing "No response" mark removes patient ledger entry                                                                                                                      |
| **Preconditions**   | Patient P001 has 1 "No response" ledger entry; item marked "No response"                                                                                                            |
| **Test Steps**      | 1. Query GET /ledger?patient_id=P001: verify 1 entry<br>2. Click Undo (from Done tab or snackbar)<br>3. Wait for success<br>4. Query ledger again: verify entry removed (0 entries) |
| **Test Data**       | Patient: P001                                                                                                                                                                       |
| **Expected Result** | Ledger entry removed; count returns to 0                                                                                                                                            |
| **Priority**        | High                                                                                                                                                                                |
| **Test Type**       | Integration / Business Logic                                                                                                                                                        |

### TC-INT-4-032: Undo No Response Removes +2 Score (AC4.3.3)

| Field               | Details                                                                                                                 |
| ------------------- | ----------------------------------------------------------------------------------------------------------------------- |
| **Test Case ID**    | TC-INT-4-032                                                                                                            |
| **Test Scenario**   | Verify undoing "No response" reduces score by -2                                                                        |
| **Preconditions**   | Patient P001 item has score=12 (base 10 + 2 from No response)                                                           |
| **Test Steps**      | 1. Undo "No response" mark<br>2. Wait for success<br>3. Query GET /worklist<br>4. Verify P001 score = 10 (back to base) |
| **Test Data**       | Item: P001, current score=12                                                                                            |
| **Expected Result** | Score reduced from 12 to 10 (-2)                                                                                        |
| **Priority**        | High                                                                                                                    |
| **Test Type**       | Integration / Business Logic                                                                                            |

### TC-INT-4-033: Undo No Response Updates Reason Text

| Field               | Details                                                                                                                                                         |
| ------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Test Case ID**    | TC-INT-4-033                                                                                                                                                    |
| **Test Scenario**   | Verify undoing "No response" updates reason text back                                                                                                           |
| **Preconditions**   | Patient P001 item shows reason: "Patient not reached 1 times"                                                                                                   |
| **Test Steps**      | 1. Undo "No response" mark<br>2. Query GET /worklist<br>3. Verify reason no longer shows "Patient not reached 1 times" (or shows "Patient not reached 0 times") |
| **Test Data**       | Item: P001                                                                                                                                                      |
| **Expected Result** | Reason text updates (count decrements or reason removed)                                                                                                        |
| **Priority**        | High                                                                                                                                                            |
| **Test Type**       | Integration / Business Logic                                                                                                                                    |

### TC-INT-4-034: Undo Affects All Patient Items (No Response Case)

| Field               | Details                                                                                                                                             |
| ------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Test Case ID**    | TC-INT-4-034                                                                                                                                        |
| **Test Scenario**   | Verify undoing "No response" reduces score for ALL patient items                                                                                    |
| **Preconditions**   | Patient P001 has 2 items: Glucose (score=12), HbA1c (score=10); both have +2 from 1 No response                                                     |
| **Test Steps**      | 1. Undo the "No response" mark<br>2. Query GET /worklist<br>3. Verify Glucose score = 10 (back to base)<br>4. Verify HbA1c score = 8 (back to base) |
| **Test Data**       | 2 items for P001                                                                                                                                    |
| **Expected Result** | Both items lose -2 score; return to base scores                                                                                                     |
| **Priority**        | High                                                                                                                                                |
| **Test Type**       | Integration / Business Logic                                                                                                                        |

### TC-INT-4-035: Undo from Snackbar vs Done Tab (Both Paths Work)

| Field               | Details                                                                                                                                                      |
| ------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| **Test Case ID**    | TC-INT-4-035                                                                                                                                                 |
| **Test Scenario**   | Verify undo works from both snackbar Undo button and Done tab Undo button                                                                                    |
| **Preconditions**   | 2 items marked: P001 (undo via snackbar), P002 (undo via Done tab)                                                                                           |
| **Test Steps**      | 1. Mark P001 → click Undo in snackbar → verify returns to Open<br>2. Mark P002 → let snackbar dismiss → go to Done tab → click Undo → verify returns to Open |
| **Test Data**       | 2 items                                                                                                                                                      |
| **Expected Result** | Both undo paths work; both items return to Open tab                                                                                                          |
| **Priority**        | High                                                                                                                                                         |
| **Test Type**       | Integration / E2E                                                                                                                                            |

### TC-INT-4-036: Empty Open Tab Message (AC4.3.4)

| Field               | Details                                                                                                                                                |
| ------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------ |
| **Test Case ID**    | TC-INT-4-036                                                                                                                                           |
| **Test Scenario**   | Verify empty Open tab displays "Nothing open. Every item is marked." message                                                                           |
| **Preconditions**   | All items are marked (GET /worklist returns empty array)                                                                                               |
| **Test Steps**      | 1. Mark all open items<br>2. Navigate to Open tab<br>3. Verify message: "Nothing open. Every item is marked."<br>4. Verify link to Done tab is present |
| **Test Data**       | All items marked                                                                                                                                       |
| **Expected Result** | Empty state message displayed with link to Done                                                                                                        |
| **Priority**        | High                                                                                                                                                   |
| **Test Type**       | Integration / E2E                                                                                                                                      |

### TC-INT-4-037: Undo Failure - Item Stays on Done Tab

| Field               | Details                                                                                                                                                                                             |
| ------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Test Case ID**    | TC-INT-4-037                                                                                                                                                                                        |
| **Test Scenario**   | Verify undo failure keeps item on Done tab and shows error                                                                                                                                          |
| **Preconditions**   | Backend configured to return 500 for DELETE /marks                                                                                                                                                  |
| **Test Steps**      | 1. Click Undo on done item<br>2. Wait for error response<br>3. Verify error message: "Undo failed — try again"<br>4. Verify item remains on Done tab<br>5. Query database: verify mark still exists |
| **Test Data**       | Mock backend error                                                                                                                                                                                  |
| **Expected Result** | Error displayed; item stays on Done; mark not deleted                                                                                                                                               |
| **Priority**        | High                                                                                                                                                                                                |
| **Test Type**       | Integration / Error Handling                                                                                                                                                                        |

### TC-INT-4-038: Done Tab Pagination or Limit (Optional)

| Field               | Details                                                                                                                                          |
| ------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------ |
| **Test Case ID**    | TC-INT-4-038                                                                                                                                     |
| **Test Scenario**   | Verify Done tab handles large number of items (pagination or reasonable limit)                                                                   |
| **Preconditions**   | Backend has 100 done items                                                                                                                       |
| **Test Steps**      | 1. Navigate to Done tab<br>2. Verify items display (paginated or limited to reasonable count)<br>3. If paginated: verify next/prev controls work |
| **Test Data**       | 100 done items                                                                                                                                   |
| **Expected Result** | Done tab displays items without performance issues; pagination works if implemented                                                              |
| **Priority**        | Low                                                                                                                                              |
| **Test Type**       | Integration / Performance                                                                                                                        |

---

## Cross-System Integration Tests

### TC-INT-4-039: Worklist Updates After Closing Mark

| Field               | Details                                                                                                                                                            |
| ------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| **Test Case ID**    | TC-INT-4-039                                                                                                                                                       |
| **Test Scenario**   | Verify GET /worklist after closing mark excludes marked item                                                                                                       |
| **Preconditions**   | Open tab has 3 items                                                                                                                                               |
| **Test Steps**      | 1. Mark P001 as "Booked"<br>2. Frontend fetches GET /worklist<br>3. Verify response has 2 items (P001 excluded)<br>4. Verify frontend displays 2 items on Open tab |
| **Test Data**       | 3 items initially                                                                                                                                                  |
| **Expected Result** | Worklist response excludes closed item; frontend displays updated list                                                                                             |
| **Priority**        | High                                                                                                                                                               |
| **Test Type**       | Integration                                                                                                                                                        |

### TC-INT-4-040: Done List Updates After Closing Mark

| Field               | Details                                                                                                                                                            |
| ------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| **Test Case ID**    | TC-INT-4-040                                                                                                                                                       |
| **Test Scenario**   | Verify GET /done after closing mark includes newly marked item                                                                                                     |
| **Preconditions**   | Done tab initially has 2 items                                                                                                                                     |
| **Test Steps**      | 1. Mark P001 as "Booked"<br>2. Navigate to Done tab (triggers GET /done)<br>3. Verify response has 3 items (P001 added)<br>4. Verify P001 is newest (sorted first) |
| **Test Data**       | 2 done items initially                                                                                                                                             |
| **Expected Result** | Done list includes newly marked item; sorted newest first                                                                                                          |
| **Priority**        | High                                                                                                                                                               |
| **Test Type**       | Integration                                                                                                                                                        |

### TC-INT-4-041: Concurrent Marks on Different Items

| Field               | Details                                                                                                                                                                                                                                       |
| ------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Test Case ID**    | TC-INT-4-041                                                                                                                                                                                                                                  |
| **Test Scenario**   | Verify system handles concurrent marks from multiple users/sessions                                                                                                                                                                           |
| **Preconditions**   | 2 users marking different items simultaneously                                                                                                                                                                                                |
| **Test Steps**      | 1. User A marks P001 as "Booked"<br>2. User B marks P002 as "Contacted" (simultaneous)<br>3. Verify both POST /marks requests succeed<br>4. Query database: verify both marks recorded<br>5. Verify worklist updates correctly for both users |
| **Test Data**       | 2 items                                                                                                                                                                                                                                       |
| **Expected Result** | Both marks succeed; no race conditions; worklist accurate                                                                                                                                                                                     |
| **Priority**        | Medium                                                                                                                                                                                                                                        |
| **Test Type**       | Integration / Concurrency                                                                                                                                                                                                                     |

### TC-INT-4-042: Backend Transaction Rollback on Mark Failure

| Field               | Details                                                                                                                                 |
| ------------------- | --------------------------------------------------------------------------------------------------------------------------------------- |
| **Test Case ID**    | TC-INT-4-042                                                                                                                            |
| **Test Scenario**   | Verify backend rolls back transaction if mark save fails                                                                                |
| **Preconditions**   | Backend configured to fail mark save mid-transaction                                                                                    |
| **Test Steps**      | 1. Trigger mark save that will fail<br>2. Query database directly<br>3. Verify no partial data: no mark record, result status unchanged |
| **Test Data**       | Mock backend failure                                                                                                                    |
| **Expected Result** | Transaction rolls back; no partial data in database                                                                                     |
| **Priority**        | High                                                                                                                                    |
| **Test Type**       | Integration / Data Integrity                                                                                                            |

### TC-INT-4-043: Backend Returns mark_id for Undo

| Field               | Details                                                                                                                                               |
| ------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Test Case ID**    | TC-INT-4-043                                                                                                                                          |
| **Test Scenario**   | Verify POST /marks response includes mark_id for undo                                                                                                 |
| **Preconditions**   | Item is marked                                                                                                                                        |
| **Test Steps**      | 1. Mark item with "Booked"<br>2. Inspect POST /marks response<br>3. Verify response includes mark_id field<br>4. Verify mark_id is non-null and valid |
| **Test Data**       | None                                                                                                                                                  |
| **Expected Result** | Response: {mark_id: "abc123", marked_at: "..."}                                                                                                       |
| **Priority**        | High                                                                                                                                                  |
| **Test Type**       | Integration / API Contract                                                                                                                            |

### TC-INT-4-044: Frontend Uses mark_id for Undo

| Field               | Details                                                                                                                                     |
| ------------------- | ------------------------------------------------------------------------------------------------------------------------------------------- |
| **Test Case ID**    | TC-INT-4-044                                                                                                                                |
| **Test Scenario**   | Verify frontend stores mark_id from POST /marks and uses it for DELETE /marks/{mark_id}                                                     |
| **Preconditions**   | Item is marked; snackbar Undo is clicked                                                                                                    |
| **Test Steps**      | 1. Mark item → capture mark_id from response<br>2. Click Undo in snackbar<br>3. Verify DELETE /marks/{mark_id} request uses correct mark_id |
| **Test Data**       | mark_id from POST response                                                                                                                  |
| **Expected Result** | Frontend sends DELETE /marks/{correct_mark_id}                                                                                              |
| **Priority**        | High                                                                                                                                        |
| **Test Type**       | Integration                                                                                                                                 |

### TC-INT-4-045: Worklist Score Recalculation Consistency

| Field               | Details                                                                                                                                                                                                |
| ------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| **Test Case ID**    | TC-INT-4-045                                                                                                                                                                                           |
| **Test Scenario**   | Verify backend score recalculation is consistent across multiple No response marks and undos                                                                                                           |
| **Preconditions**   | Patient P001 has 1 item                                                                                                                                                                                |
| **Test Steps**      | 1. Base score = 10<br>2. Mark "No response" → score = 12<br>3. Mark "No response" again → score = 14<br>4. Undo 1 → score = 12<br>5. Undo 2 → score = 10<br>6. Verify score is consistent at each step |
| **Test Data**       | Base score: 10                                                                                                                                                                                         |
| **Expected Result** | Score calculations are accurate and consistent: 10 → 12 → 14 → 12 → 10                                                                                                                                 |
| **Priority**        | High                                                                                                                                                                                                   |
| **Test Type**       | Integration / Business Logic                                                                                                                                                                           |

### TC-INT-4-046: Patient Ledger Query Endpoint

| Field               | Details                                                                                                                                                |
| ------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------ |
| **Test Case ID**    | TC-INT-4-046                                                                                                                                           |
| **Test Scenario**   | Verify GET /ledger?patient_id={id} returns patient ledger entries                                                                                      |
| **Preconditions**   | Patient P001 has 2 "No response" marks                                                                                                                 |
| **Test Steps**      | 1. Query GET /ledger?patient_id=P001<br>2. Verify 200 response<br>3. Verify response: array with 2 entries, each with outcome="no response", timestamp |
| **Test Data**       | patient_id: P001                                                                                                                                       |
| **Expected Result** | GET /ledger returns array of ledger entries for patient                                                                                                |
| **Priority**        | Medium                                                                                                                                                 |
| **Test Type**       | Integration / API Contract                                                                                                                             |

---

## Performance Tests

### TC-INT-4-047: Mark Save Performance (Under 500ms)

| Field               | Details                                                                                            |
| ------------------- | -------------------------------------------------------------------------------------------------- |
| **Test Case ID**    | TC-INT-4-047                                                                                       |
| **Test Scenario**   | Verify POST /marks completes within 500ms                                                          |
| **Preconditions**   | Production-like environment                                                                        |
| **Test Steps**      | 1. Click mark button<br>2. Measure time from request to response<br>3. Verify elapsed time < 500ms |
| **Test Data**       | Standard open item                                                                                 |
| **Expected Result** | POST /marks completes in under 500ms                                                               |
| **Priority**        | Medium                                                                                             |
| **Test Type**       | Integration / Performance                                                                          |

### TC-INT-4-048: Undo Performance (Under 500ms)

| Field               | Details                                                                                            |
| ------------------- | -------------------------------------------------------------------------------------------------- |
| **Test Case ID**    | TC-INT-4-048                                                                                       |
| **Test Scenario**   | Verify DELETE /marks completes within 500ms                                                        |
| **Preconditions**   | Production-like environment                                                                        |
| **Test Steps**      | 1. Click Undo button<br>2. Measure time from request to response<br>3. Verify elapsed time < 500ms |
| **Test Data**       | Done item                                                                                          |
| **Expected Result** | DELETE /marks completes in under 500ms                                                             |
| **Priority**        | Medium                                                                                             |
| **Test Type**       | Integration / Performance                                                                          |

### TC-INT-4-049: Worklist Refresh After No Response (Under 1 Second - NFR2)

| Field               | Details                                                                                                                         |
| ------------------- | ------------------------------------------------------------------------------------------------------------------------------- |
| **Test Case ID**    | TC-INT-4-049                                                                                                                    |
| **Test Scenario**   | Verify worklist updates within 1 second after "No response" mark (NFR2)                                                         |
| **Preconditions**   | Production-like environment                                                                                                     |
| **Test Steps**      | 1. Click "No response"<br>2. Measure time until worklist displays updated score and reason<br>3. Verify elapsed time < 1 second |
| **Test Data**       | None                                                                                                                            |
| **Expected Result** | Worklist updates (re-fetched and displayed) within 1 second                                                                     |
| **Priority**        | High                                                                                                                            |
| **Test Type**       | Integration / Performance                                                                                                       |

### TC-INT-4-050: Done Tab Load Performance (100 Items)

| Field               | Details                                                                                                          |
| ------------------- | ---------------------------------------------------------------------------------------------------------------- |
| **Test Case ID**    | TC-INT-4-050                                                                                                     |
| **Test Scenario**   | Verify GET /done and render performance with 100 done items                                                      |
| **Preconditions**   | Backend has 100 done items                                                                                       |
| **Test Steps**      | 1. Navigate to Done tab<br>2. Measure time from click to full list display<br>3. Verify elapsed time < 2 seconds |
| **Test Data**       | 100 done items                                                                                                   |
| **Expected Result** | Done tab loads and displays 100 items within 2 seconds                                                           |
| **Priority**        | Low                                                                                                              |
| **Test Type**       | Integration / Performance                                                                                        |

---

## Data Integrity and Business Logic Tests

### TC-INT-4-051: Mark Cannot Be Duplicated

| Field               | Details                                                                                                                                                                     |
| ------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Test Case ID**    | TC-INT-4-051                                                                                                                                                                |
| **Test Scenario**   | Verify same mark cannot be applied twice (idempotency or error)                                                                                                             |
| **Preconditions**   | Item is marked as "Booked"                                                                                                                                                  |
| **Test Steps**      | 1. Item P001 is marked Booked (closed)<br>2. Attempt to mark P001 again (simulate direct API call)<br>3. Verify backend rejects or handles gracefully (item already closed) |
| **Test Data**       | Item: P001                                                                                                                                                                  |
| **Expected Result** | Backend rejects duplicate mark or returns idempotent response (no duplicate record)                                                                                         |
| **Priority**        | Medium                                                                                                                                                                      |
| **Test Type**       | Integration / Data Integrity                                                                                                                                                |

### TC-INT-4-052: Undo Non-Existent Mark

| Field               | Details                                                                                                                     |
| ------------------- | --------------------------------------------------------------------------------------------------------------------------- |
| **Test Case ID**    | TC-INT-4-052                                                                                                                |
| **Test Scenario**   | Verify undo fails gracefully if mark doesn't exist (already undone or invalid mark_id)                                      |
| **Preconditions**   | Frontend attempts to undo with invalid mark_id                                                                              |
| **Test Steps**      | 1. Send DELETE /marks/invalid_id<br>2. Verify backend returns 404 or appropriate error<br>3. Verify frontend displays error |
| **Test Data**       | mark_id: "invalid_id"                                                                                                       |
| **Expected Result** | Backend returns 404; frontend shows error; no data corruption                                                               |
| **Priority**        | Medium                                                                                                                      |
| **Test Type**       | Integration / Error Handling                                                                                                |

### TC-INT-4-053: Mark Timestamps Are Accurate

| Field               | Details                                                                                                                                            |
| ------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Test Case ID**    | TC-INT-4-053                                                                                                                                       |
| **Test Scenario**   | Verify mark timestamps are accurate (within 1 second of system time)                                                                               |
| **Preconditions**   | Item is marked                                                                                                                                     |
| **Test Steps**      | 1. Note system time before marking<br>2. Mark item<br>3. Query backend for mark timestamp<br>4. Verify timestamp is within 1 second of system time |
| **Test Data**       | None                                                                                                                                               |
| **Expected Result** | Mark timestamp is accurate (within 1 second of actual time)                                                                                        |
| **Priority**        | Low                                                                                                                                                |
| **Test Type**       | Integration / Data Integrity                                                                                                                       |

### TC-INT-4-054: Patient Ledger Entries Have Timestamps

| Field               | Details                                                                                                                                             |
| ------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Test Case ID**    | TC-INT-4-054                                                                                                                                        |
| **Test Scenario**   | Verify patient ledger entries include accurate timestamps                                                                                           |
| **Preconditions**   | "No response" mark creates ledger entry                                                                                                             |
| **Test Steps**      | 1. Mark item "No response"<br>2. Query GET /ledger?patient_id=P001<br>3. Verify ledger entry has timestamp field<br>4. Verify timestamp is accurate |
| **Test Data**       | None                                                                                                                                                |
| **Expected Result** | Ledger entry includes accurate timestamp                                                                                                            |
| **Priority**        | Low                                                                                                                                                 |
| **Test Type**       | Integration / Data Integrity                                                                                                                        |

### TC-INT-4-055: Multiple Patients - Score Isolation

| Field               | Details                                                                                                                   |
| ------------------- | ------------------------------------------------------------------------------------------------------------------------- |
| **Test Case ID**    | TC-INT-4-055                                                                                                              |
| **Test Scenario**   | Verify "No response" mark on one patient does not affect other patients' scores                                           |
| **Preconditions**   | P001 and P002 each have 1 item (scores: 10 and 8)                                                                         |
| **Test Steps**      | 1. Mark P001 item "No response"<br>2. Query worklist<br>3. Verify P001 score = 12<br>4. Verify P002 score = 8 (unchanged) |
| **Test Data**       | 2 patients                                                                                                                |
| **Expected Result** | P001 score increases; P002 score unchanged (isolation maintained)                                                         |
| **Priority**        | High                                                                                                                      |
| **Test Type**       | Integration / Business Logic                                                                                              |

### TC-INT-4-056: Undo Preserves Other Marks

| Field               | Details                                                                                                                      |
| ------------------- | ---------------------------------------------------------------------------------------------------------------------------- |
| **Test Case ID**    | TC-INT-4-056                                                                                                                 |
| **Test Scenario**   | Verify undoing one mark does not affect other marks on different items                                                       |
| **Preconditions**   | P001 marked Booked, P002 marked Contacted                                                                                    |
| **Test Steps**      | 1. Undo P001 Booked mark<br>2. Query database<br>3. Verify P001 mark deleted<br>4. Verify P002 mark still exists (untouched) |
| **Test Data**       | 2 marked items                                                                                                               |
| **Expected Result** | P001 mark deleted; P002 mark intact                                                                                          |
| **Priority**        | High                                                                                                                         |
| **Test Type**       | Integration / Data Integrity                                                                                                 |

### TC-INT-4-057: Backend Validates mark_type

| Field               | Details                                                                                                                                   |
| ------------------- | ----------------------------------------------------------------------------------------------------------------------------------------- |
| **Test Case ID**    | TC-INT-4-057                                                                                                                              |
| **Test Scenario**   | Verify backend rejects invalid mark_type                                                                                                  |
| **Preconditions**   | Frontend sends POST /marks with invalid mark_type                                                                                         |
| **Test Steps**      | 1. Send POST /marks with mark_type="InvalidType"<br>2. Verify backend returns 400 error<br>3. Verify error message names valid mark types |
| **Test Data**       | mark_type: "InvalidType"                                                                                                                  |
| **Expected Result** | Backend returns 400 with validation error; no mark created                                                                                |
| **Priority**        | Medium                                                                                                                                    |
| **Test Type**       | Integration / Validation                                                                                                                  |

### TC-INT-4-058: Backend Validates result_id Exists

| Field               | Details                                                                                                              |
| ------------------- | -------------------------------------------------------------------------------------------------------------------- |
| **Test Case ID**    | TC-INT-4-058                                                                                                         |
| **Test Scenario**   | Verify backend rejects mark for non-existent result_id                                                               |
| **Preconditions**   | Frontend sends POST /marks with invalid result_id                                                                    |
| **Test Steps**      | 1. Send POST /marks with result_id="nonexistent"<br>2. Verify backend returns 404 error<br>3. Verify no mark created |
| **Test Data**       | result_id: "nonexistent"                                                                                             |
| **Expected Result** | Backend returns 404; no mark created                                                                                 |
| **Priority**        | Medium                                                                                                               |
| **Test Type**       | Integration / Validation                                                                                             |

---

## Error Recovery and Edge Cases

### TC-INT-4-059: Retry Mark After Failure

| Field               | Details                                                                                                                |
| ------------------- | ---------------------------------------------------------------------------------------------------------------------- |
| **Test Case ID**    | TC-INT-4-059                                                                                                           |
| **Test Scenario**   | Verify user can retry mark after failure                                                                               |
| **Preconditions**   | First mark attempt fails (500)                                                                                         |
| **Test Steps**      | 1. Click mark button → fails with 500<br>2. Fix backend issue<br>3. Click mark button again<br>4. Verify mark succeeds |
| **Test Data**       | None                                                                                                                   |
| **Expected Result** | Retry succeeds; item moves to Done                                                                                     |
| **Priority**        | High                                                                                                                   |
| **Test Type**       | Integration / Error Recovery                                                                                           |

### TC-INT-4-060: Retry Undo After Failure

| Field               | Details                                                                                   |
| ------------------- | ----------------------------------------------------------------------------------------- |
| **Test Case ID**    | TC-INT-4-060                                                                              |
| **Test Scenario**   | Verify user can retry undo after failure                                                  |
| **Preconditions**   | First undo attempt fails                                                                  |
| **Test Steps**      | 1. Click Undo → fails<br>2. Fix backend<br>3. Click Undo again<br>4. Verify undo succeeds |
| **Test Data**       | None                                                                                      |
| **Expected Result** | Retry succeeds; item returns to Open                                                      |
| **Priority**        | Medium                                                                                    |
| **Test Type**       | Integration / Error Recovery                                                              |

### TC-INT-4-061: Backend Restart Preserves Marks

| Field               | Details                                                                       |
| ------------------- | ----------------------------------------------------------------------------- |
| **Test Case ID**    | TC-INT-4-061                                                                  |
| **Test Scenario**   | Verify marks persist after backend restarts                                   |
| **Preconditions**   | 3 items marked                                                                |
| **Test Steps**      | 1. Restart backend<br>2. Query GET /done<br>3. Verify all 3 marks still exist |
| **Test Data**       | None                                                                          |
| **Expected Result** | Marks persist in database; GET /done returns all marked items                 |
| **Priority**        | High                                                                          |
| **Test Type**       | Integration / Persistence                                                     |

### TC-INT-4-062: Frontend Network Error Handling (Mark)

| Field               | Details                                                                                                                                       |
| ------------------- | --------------------------------------------------------------------------------------------------------------------------------------------- |
| **Test Case ID**    | TC-INT-4-062                                                                                                                                  |
| **Test Scenario**   | Verify frontend handles network errors during mark                                                                                            |
| **Preconditions**   | Backend unreachable                                                                                                                           |
| **Test Steps**      | 1. Click mark button while backend is down<br>2. Verify error message: "Cannot reach server" or similar<br>3. Verify item remains on Open tab |
| **Test Data**       | None                                                                                                                                          |
| **Expected Result** | Network error message displayed; item stays open                                                                                              |
| **Priority**        | High                                                                                                                                          |
| **Test Type**       | Integration / Error Handling                                                                                                                  |

### TC-INT-4-063: Frontend Network Error Handling (Undo)

| Field               | Details                                                                                              |
| ------------------- | ---------------------------------------------------------------------------------------------------- |
| **Test Case ID**    | TC-INT-4-063                                                                                         |
| **Test Scenario**   | Verify frontend handles network errors during undo                                                   |
| **Preconditions**   | Backend unreachable                                                                                  |
| **Test Steps**      | 1. Click Undo while backend is down<br>2. Verify error message<br>3. Verify item remains on Done tab |
| **Test Data**       | None                                                                                                 |
| **Expected Result** | Network error message; item stays on Done                                                            |
| **Priority**        | High                                                                                                 |
| **Test Type**       | Integration / Error Handling                                                                         |

### TC-INT-4-064: Undo After Snackbar Auto-Dismiss

| Field               | Details                                                                                                                                          |
| ------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------ |
| **Test Case ID**    | TC-INT-4-064                                                                                                                                     |
| **Test Scenario**   | Verify undo still works from Done tab after snackbar auto-dismisses                                                                              |
| **Preconditions**   | Item is marked; snackbar auto-dismisses after 5 seconds                                                                                          |
| **Test Steps**      | 1. Mark item → snackbar appears<br>2. Wait 5 seconds (snackbar dismisses)<br>3. Navigate to Done tab<br>4. Click Undo<br>5. Verify undo succeeds |
| **Test Data**       | None                                                                                                                                             |
| **Expected Result** | Undo from Done tab works even after snackbar dismissed                                                                                           |
| **Priority**        | High                                                                                                                                             |
| **Test Type**       | Integration / E2E                                                                                                                                |

### TC-INT-4-065: Rapid Mark and Undo and Mark Again

| Field               | Details                                                                                                                                       |
| ------------------- | --------------------------------------------------------------------------------------------------------------------------------------------- |
| **Test Case ID**    | TC-INT-4-065                                                                                                                                  |
| **Test Scenario**   | Verify rapid mark → undo → mark again works correctly                                                                                         |
| **Preconditions**   | Item P001 is open                                                                                                                             |
| **Test Steps**      | 1. Mark P001 Booked<br>2. Immediately undo<br>3. Immediately mark P001 Contacted<br>4. Verify final state: P001 on Done tab, marked Contacted |
| **Test Data**       | Item: P001                                                                                                                                    |
| **Expected Result** | All operations succeed; final state is correct (Contacted)                                                                                    |
| **Priority**        | Medium                                                                                                                                        |
| **Test Type**       | Integration / Edge Case                                                                                                                       |

---

## Summary Statistics

- **Total Integration Test Cases**: 65
- **High Priority**: 50
- **Medium Priority**: 13
- **Low Priority**: 2
- **Coverage Areas**:
  - Mark API: 12 test cases
  - No Response Logic: 10 test cases (including UAT-7 Part 1)
  - Done Tab & Undo: 15 test cases
  - Cross-System Integration: 7 test cases
  - Performance: 4 test cases
  - Data Integrity: 8 test cases
  - Error Recovery: 9 test cases

---

## Test Execution Notes

### Prerequisites

- Both frontend (React + Vite) and backend (FastAPI) must be running
- Database must be accessible and in a known state before each test
- Test data should include multiple patients with varying scores

### UAT-7 Part 1 Coverage

The following test cases specifically address **UAT-7 Part 1** (Coordinator marking "No response"):

- TC-INT-4-017: Reason text updates after first No response
- TC-INT-4-018: Multiple No response marks increment count
- TC-INT-4-019: Patient with 2 unanswered calls has score +4

### Test Data Requirements

- Patients: P001, P002, P003 with varying results
- Test types: Glucose, HbA1c, CT Chest, Mammogram
- Bands: Normal, Abnormal, Suspicious
- Base scores: 8, 10, 12 (for re-ranking tests)

### Automation Recommendations

- **High priority** test cases should be automated first
- Use Playwright or Cypress for E2E flows (mark → Done tab → undo)
- Use pytest for backend API contract tests
- Group tests by US for parallel execution
- Mock backend delays for performance tests

### Critical Paths to Test First

1. **Closing marks (Booked/Contacted/No Action Needed)**: TC-INT-4-001 through TC-INT-4-003
2. **No response logic**: TC-INT-4-013 through TC-INT-4-019 (UAT-7 Part 1)
3. **Undo flow**: TC-INT-4-027 through TC-INT-4-035
4. **Empty state**: TC-INT-4-036

### Performance Baselines

- POST /marks: < 500ms (TC-INT-4-047)
- DELETE /marks: < 500ms (TC-INT-4-048)
- Worklist update after mark: < 1 second (TC-INT-4-011, TC-INT-4-049 - NFR2)
