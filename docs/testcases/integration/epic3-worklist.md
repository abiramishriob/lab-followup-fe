# Epic 3: Worklist - Integration Test Cases

## Test Coverage Summary

This document contains **end-to-end integration** test cases for Epic 3: Worklist. These tests require both the React frontend and FastAPI backend repos to be running and validate full workflows including band calculation, ranking algorithms, open item rules, and cross-system behavior.

For frontend-only component and UI tests, see `epic3-worklist-ui.md`.

---

## US3.1 - Band from Our Catalogue

### TC-INT-3-001: Haemoglobin 10.0 is Borderline (Band Edge Inclusive)

| Field               | Details                                                                                                                                                                                                                  |
| ------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| **Test Case ID**    | TC-INT-3-001                                                                                                                                                                                                             |
| **Test Scenario**   | Verify haemoglobin value 10.0 g/dL is classified as Borderline (AC3.1.1)                                                                                                                                                 |
| **Preconditions**   | Both apps running; catalogue has Haemoglobin with Borderline 10.0-11.9 g/dL                                                                                                                                              |
| **Test Steps**      | 1. Load CSV with: `P001,Haemoglobin,10.0,g/dL,2024-01-15,LabCorp,""`<br>2. Query GET /worklist<br>3. Verify result band is "Borderline"<br>4. Navigate to frontend Open tab<br>5. Verify yellow Borderline chip displays |
| **Test Data**       | CSV: Haemoglobin 10.0 g/dL                                                                                                                                                                                               |
| **Expected Result** | Backend classifies as Borderline (edge is inclusive); frontend displays yellow chip                                                                                                                                      |
| **Priority**        | High                                                                                                                                                                                                                     |
| **Test Type**       | Integration / Business Logic                                                                                                                                                                                             |

### TC-INT-3-002: Haemoglobin 9.9 is Abnormal

| Field               | Details                                                                                                                                                                      |
| ------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Test Case ID**    | TC-INT-3-002                                                                                                                                                                 |
| **Test Scenario**   | Verify haemoglobin value 9.9 g/dL is classified as Abnormal (AC3.1.1)                                                                                                        |
| **Preconditions**   | Both apps running                                                                                                                                                            |
| **Test Steps**      | 1. Load CSV with: `P002,Haemoglobin,9.9,g/dL,2024-01-15,LabCorp,""`<br>2. Query GET /worklist<br>3. Verify result band is "Abnormal"<br>4. Verify frontend displays red chip |
| **Test Data**       | CSV: Haemoglobin 9.9 g/dL                                                                                                                                                    |
| **Expected Result** | Backend classifies as Abnormal; frontend displays red chip                                                                                                                   |
| **Priority**        | High                                                                                                                                                                         |
| **Test Type**       | Integration / Business Logic                                                                                                                                                 |

### TC-INT-3-003: Haemoglobin 12.0 is Normal

| Field               | Details                                                                                                                                                                       |
| ------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Test Case ID**    | TC-INT-3-003                                                                                                                                                                  |
| **Test Scenario**   | Verify haemoglobin value 12.0 g/dL is classified as Normal (AC3.1.1)                                                                                                          |
| **Preconditions**   | Both apps running                                                                                                                                                             |
| **Test Steps**      | 1. Load CSV with: `P003,Haemoglobin,12.0,g/dL,2024-01-15,LabCorp,""`<br>2. Query GET /worklist<br>3. Verify result band is "Normal"<br>4. Verify frontend displays green chip |
| **Test Data**       | CSV: Haemoglobin 12.0 g/dL                                                                                                                                                    |
| **Expected Result** | Backend classifies as Normal; frontend displays green chip                                                                                                                    |
| **Priority**        | High                                                                                                                                                                          |
| **Test Type**       | Integration / Business Logic                                                                                                                                                  |

### TC-INT-3-004: Creatinine 0.5 Between Bands is Borderline

| Field               | Details                                                                                                                                                                           |
| ------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Test Case ID**    | TC-INT-3-004                                                                                                                                                                      |
| **Test Scenario**   | Verify creatinine value falling between listed band edges is Borderline (AC3.1.2)                                                                                                 |
| **Preconditions**   | Both apps running; catalogue has Creatinine with gaps between bands                                                                                                               |
| **Test Steps**      | 1. Load CSV with: `P004,Creatinine,0.5,mg/dL,2024-01-15,LabCorp,""`<br>2. Query GET /worklist<br>3. Verify result band is "Borderline"<br>4. Verify frontend displays yellow chip |
| **Test Data**       | CSV: Creatinine 0.5 mg/dL (between bands)                                                                                                                                         |
| **Expected Result** | Backend classifies as Borderline (between-band rule); frontend displays yellow chip                                                                                               |
| **Priority**        | High                                                                                                                                                                              |
| **Test Type**       | Integration / Business Logic                                                                                                                                                      |

### TC-INT-3-005: Glucose 110 from Lab A is Borderline (Lab Range Displayed)

| Field               | Details                                                                                                                                                                                                                                            |
| ------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Test Case ID**    | TC-INT-3-005                                                                                                                                                                                                                                       |
| **Test Scenario**   | Verify glucose 110 from Lab A prints "Lab range: 70-110" and is Borderline (AC3.1.3 / UAT-6)                                                                                                                                                       |
| **Preconditions**   | Both apps running; Lab A prints range 70-110 mg/dL                                                                                                                                                                                                 |
| **Test Steps**      | 1. Load CSV: `P005,Glucose,110,mg/dL,2024-01-15,Lab A,"70-110"`<br>2. Query GET /worklist<br>3. Verify band is "Borderline"<br>4. Verify lab_range is "70-110"<br>5. Navigate to frontend<br>6. Verify yellow chip and "Lab range: 70-110" display |
| **Test Data**       | CSV: Glucose 110 mg/dL, Lab A, range 70-110                                                                                                                                                                                                        |
| **Expected Result** | Backend: band Borderline, lab_range 70-110; Frontend: yellow chip + lab range displayed                                                                                                                                                            |
| **Priority**        | High                                                                                                                                                                                                                                               |
| **Test Type**       | Integration / UAT-6                                                                                                                                                                                                                                |

### TC-INT-3-006: Glucose 110 from Lab B is Borderline (Different Lab Range)

| Field               | Details                                                                                                                                                                                                                                         |
| ------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Test Case ID**    | TC-INT-3-006                                                                                                                                                                                                                                    |
| **Test Scenario**   | Verify glucose 110 from Lab B prints "Lab range: 70-99" and is Borderline (AC3.1.3 / UAT-6)                                                                                                                                                     |
| **Preconditions**   | Both apps running; Lab B prints range 70-99 mg/dL                                                                                                                                                                                               |
| **Test Steps**      | 1. Load CSV: `P006,Glucose,110,mg/dL,2024-01-15,Lab B,"70-99"`<br>2. Query GET /worklist<br>3. Verify band is "Borderline"<br>4. Verify lab_range is "70-99"<br>5. Navigate to frontend<br>6. Verify yellow chip and "Lab range: 70-99" display |
| **Test Data**       | CSV: Glucose 110 mg/dL, Lab B, range 70-99                                                                                                                                                                                                      |
| **Expected Result** | Backend: band Borderline, lab_range 70-99; Frontend: yellow chip + lab range displayed                                                                                                                                                          |
| **Priority**        | High                                                                                                                                                                                                                                            |
| **Test Type**       | Integration / UAT-6                                                                                                                                                                                                                             |

### TC-INT-3-007: Both Lab A and Lab B Results Display Separately

| Field               | Details                                                                                                                                                                                                                                           |
| ------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Test Case ID**    | TC-INT-3-007                                                                                                                                                                                                                                      |
| **Test Scenario**   | Verify same patient with glucose 110 from both labs displays both results with their own lab ranges (UAT-6)                                                                                                                                       |
| **Preconditions**   | Both glucose results from TC-INT-3-005 and TC-INT-3-006 loaded                                                                                                                                                                                    |
| **Test Steps**      | 1. Load both CSV rows for P005<br>2. Query GET /worklist for P005<br>3. Verify 2 results returned<br>4. Verify Lab A shows range 70-110; Lab B shows 70-99<br>5. Navigate to frontend<br>6. Verify both results display with their own lab ranges |
| **Test Data**       | Two glucose results for same patient, different labs                                                                                                                                                                                              |
| **Expected Result** | 2 separate results display; each shows its own lab range; both are Borderline                                                                                                                                                                     |
| **Priority**        | High                                                                                                                                                                                                                                              |
| **Test Type**       | Integration / UAT-6                                                                                                                                                                                                                               |

### TC-INT-3-008: Catalogue Contains 10 Test Types

| Field               | Details                                                                                                                                                                  |
| ------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| **Test Case ID**    | TC-INT-3-008                                                                                                                                                             |
| **Test Scenario**   | Verify backend catalogue contains all 10 test types                                                                                                                      |
| **Preconditions**   | Backend is running                                                                                                                                                       |
| **Test Steps**      | 1. Query catalogue endpoint (or inspect database)<br>2. Verify all 10 test types exist: Haemoglobin, Glucose, HbA1c, LDL, TSH, Creatinine, ALT, Potassium, Mammogram, CT |
| **Test Data**       | None                                                                                                                                                                     |
| **Expected Result** | Catalogue contains exactly 10 test types with band definitions                                                                                                           |
| **Priority**        | High                                                                                                                                                                     |
| **Test Type**       | Integration / Configuration                                                                                                                                              |

### TC-INT-3-009: Band Edges Are Inclusive

| Field               | Details                                                                                                                                                                                      |
| ------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Test Case ID**    | TC-INT-3-009                                                                                                                                                                                 |
| **Test Scenario**   | Verify band edge values are inclusive (value equal to edge belongs to that band)                                                                                                             |
| **Preconditions**   | Both apps running                                                                                                                                                                            |
| **Test Steps**      | 1. Load glucose 70 mg/dL (edge of Normal/Borderline)<br>2. Verify band is Borderline (not Abnormal)<br>3. Load glucose 130 mg/dL (edge of Borderline/Abnormal)<br>4. Verify band is Abnormal |
| **Test Data**       | Glucose values at band edges                                                                                                                                                                 |
| **Expected Result** | Edge values are inclusive to the band they define; classification is correct                                                                                                                 |
| **Priority**        | High                                                                                                                                                                                         |
| **Test Type**       | Integration / Boundary                                                                                                                                                                       |

### TC-INT-3-010: Lab Printed Range Does Not Affect Band

| Field               | Details                                                                                                                                                                                                       |
| ------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Test Case ID**    | TC-INT-3-010                                                                                                                                                                                                  |
| **Test Scenario**   | Verify lab's printed range is displayed but does not change band classification                                                                                                                               |
| **Preconditions**   | Both apps running                                                                                                                                                                                             |
| **Test Steps**      | 1. Load glucose 110 mg/dL with lab range "50-100" (narrower than catalogue)<br>2. Verify band is still Borderline (based on catalogue, not lab range)<br>3. Verify lab_range "50-100" is stored and displayed |
| **Test Data**       | Glucose 110 mg/dL, lab range 50-100                                                                                                                                                                           |
| **Expected Result** | Band is Borderline (catalogue rule); lab range 50-100 is displayed separately                                                                                                                                 |
| **Priority**        | High                                                                                                                                                                                                          |
| **Test Type**       | Integration / Business Logic                                                                                                                                                                                  |

---

## US3.2 - Find the Open Items

### TC-INT-3-011: Abnormal Result with No Mark is Open (UAT-2)

| Field               | Details                                                                                                                                                                                                                                           |
| ------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Test Case ID**    | TC-INT-3-011                                                                                                                                                                                                                                      |
| **Test Scenario**   | Verify abnormal result with no mark appears on Open tab (AC3.2.1 / UAT-2)                                                                                                                                                                         |
| **Preconditions**   | Both apps running                                                                                                                                                                                                                                 |
| **Test Steps**      | 1. Load CSV with abnormal result: `P010,Glucose,200,mg/dL,2024-01-15,LabCorp,""`<br>2. Do not mark result<br>3. Query GET /worklist?tab=open<br>4. Verify result is in open list<br>5. Navigate to frontend Open tab<br>6. Verify result displays |
| **Test Data**       | Abnormal glucose 200 mg/dL, no mark                                                                                                                                                                                                               |
| **Expected Result** | Result appears in backend open list and frontend Open tab                                                                                                                                                                                         |
| **Priority**        | High                                                                                                                                                                                                                                              |
| **Test Type**       | Integration / UAT-2                                                                                                                                                                                                                               |

### TC-INT-3-012: 3-Day CT Ordered 4 Days Ago with No Result is Overdue (UAT-4)

| Field               | Details                                                                                                                                                                                                                             |
| ------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Test Case ID**    | TC-INT-3-012                                                                                                                                                                                                                        |
| **Test Scenario**   | Verify CT ordered 4 days ago (3-day test) with no result is open with "Result overdue by 1 day" (AC3.2.2 / UAT-4)                                                                                                                   |
| **Preconditions**   | Both apps running; today is 2024-01-19; catalogue has CT with result_time 3 days                                                                                                                                                    |
| **Test Steps**      | 1. Load CSV with CT ordered 2024-01-15, no result yet<br>2. Query GET /worklist?tab=open<br>3. Verify result is open<br>4. Verify reason includes "Result overdue by 1 day"<br>5. Navigate to frontend<br>6. Verify reason displays |
| **Test Data**       | CT ordered 2024-01-15 (4 days ago), no result, result_time 3 days                                                                                                                                                                   |
| **Expected Result** | Result is open; reason "Result overdue by 1 day"; step "Rebook test"                                                                                                                                                                |
| **Priority**        | High                                                                                                                                                                                                                                |
| **Test Type**       | Integration / UAT-4                                                                                                                                                                                                                 |

### TC-INT-3-013: 3-Day CT Ordered 3 Days Ago is Not Open (UAT-4)

| Field               | Details                                                                                                                                        |
| ------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------- |
| **Test Case ID**    | TC-INT-3-013                                                                                                                                   |
| **Test Scenario**   | Verify CT ordered 3 days ago (not yet overdue) is not listed as open (AC3.2.2 / UAT-4)                                                         |
| **Preconditions**   | Both apps running; today is 2024-01-18; catalogue has CT with result_time 3 days                                                               |
| **Test Steps**      | 1. Load CSV with CT ordered 2024-01-15, no result<br>2. Query GET /worklist?tab=open<br>3. Verify result is NOT in open list (not overdue yet) |
| **Test Data**       | CT ordered 2024-01-15 (3 days ago), no result, result_time 3 days                                                                              |
| **Expected Result** | Result is not in open list (not overdue until day 4)                                                                                           |
| **Priority**        | High                                                                                                                                           |
| **Test Type**       | Integration / UAT-4                                                                                                                            |

### TC-INT-3-014: Borderline Result 1-Day Test After 2 Days is Follow-Up Overdue

| Field               | Details                                                                                                                                                                |
| ------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Test Case ID**    | TC-INT-3-014                                                                                                                                                           |
| **Test Scenario**   | Verify borderline result dated 2 days ago for 1-day test with no mark is open with "follow-up overdue by 1 day" (AC3.2.3)                                              |
| **Preconditions**   | Both apps running; today is 2024-01-17; catalogue has test with result_time 1 day                                                                                      |
| **Test Steps**      | 1. Load CSV with borderline result dated 2024-01-15 (2 days ago), no mark<br>2. Query GET /worklist?tab=open<br>3. Verify reason includes "follow-up overdue by 1 day" |
| **Test Data**       | Borderline result dated 2024-01-15, result_time 1 day, no mark                                                                                                         |
| **Expected Result** | Result is open; reason includes "follow-up overdue by 1 day"                                                                                                           |
| **Priority**        | High                                                                                                                                                                   |
| **Test Type**       | Integration                                                                                                                                                            |

### TC-INT-3-015: Abnormal Result Reviewed with No Action Recorded (UAT-5)

| Field               | Details                                                                                                                                                                                                                                                                                                                          |
| ------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Test Case ID**    | TC-INT-3-015                                                                                                                                                                                                                                                                                                                     |
| **Test Scenario**   | Verify abnormal result with date_reviewed but no follow-up action or note is open with specific reason and step (AC3.2.4 / UAT-5)                                                                                                                                                                                                |
| **Preconditions**   | Both apps running                                                                                                                                                                                                                                                                                                                |
| **Test Steps**      | 1. Load abnormal result with date_reviewed set, no action, no note<br>2. Query GET /worklist?tab=open<br>3. Verify result is open<br>4. Verify reason: "Reviewed by clinician, no action recorded"<br>5. Verify step: "Inform patient of the clinician's review"<br>6. Navigate to frontend<br>7. Verify reason and step display |
| **Test Data**       | Abnormal result with date_reviewed, no action, no note                                                                                                                                                                                                                                                                           |
| **Expected Result** | Result is open; reason "Reviewed by clinician, no action recorded"; step "Inform patient of the clinician's review"                                                                                                                                                                                                              |
| **Priority**        | High                                                                                                                                                                                                                                                                                                                             |
| **Test Type**       | Integration / UAT-5                                                                                                                                                                                                                                                                                                              |

### TC-INT-3-016: Abnormal Result with File Note "Called Patient" is Open

| Field               | Details                                                                                                                                                                         |
| ------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Test Case ID**    | TC-INT-3-016                                                                                                                                                                    |
| **Test Scenario**   | Verify abnormal result with file note "called patient" is open with "Follow-up note needs checking" added to reason (AC3.2.5)                                                   |
| **Preconditions**   | Both apps running                                                                                                                                                               |
| **Test Steps**      | 1. Load abnormal result with note: "called patient"<br>2. Query GET /worklist?tab=open<br>3. Verify result is open<br>4. Verify reason includes "Follow-up note needs checking" |
| **Test Data**       | Abnormal result with note "called patient"                                                                                                                                      |
| **Expected Result** | Result is open; reason includes "Follow-up note needs checking" (in addition to other conditions)                                                                               |
| **Priority**        | High                                                                                                                                                                            |
| **Test Type**       | Integration                                                                                                                                                                     |

### TC-INT-3-017: Normal Complete Result is Open at Bottom (UAT-1)

| Field               | Details                                                                                                                                                                                                                                                                                                                          |
| ------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Test Case ID**    | TC-INT-3-017                                                                                                                                                                                                                                                                                                                     |
| **Test Scenario**   | Verify normal complete result is open at bottom with "Normal result" reason and "Mark No Action Needed" step (AC3.2.6 / UAT-1)                                                                                                                                                                                                   |
| **Preconditions**   | Both apps running                                                                                                                                                                                                                                                                                                                |
| **Test Steps**      | 1. Load CSV with normal result: `P020,Glucose,90,mg/dL,2024-01-15,LabCorp,""`<br>2. Query GET /worklist?tab=open<br>3. Verify result is in open list<br>4. Verify reason: "Normal result"<br>5. Verify step: "Mark No Action Needed"<br>6. Verify it appears at bottom (score 0)<br>7. Navigate to frontend<br>8. Verify display |
| **Test Data**       | Normal glucose 90 mg/dL                                                                                                                                                                                                                                                                                                          |
| **Expected Result** | Result is open; reason "Normal result"; step "Mark No Action Needed"; appears at bottom of list                                                                                                                                                                                                                                  |
| **Priority**        | High                                                                                                                                                                                                                                                                                                                             |
| **Test Type**       | Integration / UAT-1                                                                                                                                                                                                                                                                                                              |

### TC-INT-3-018: Result Overdue Calculation (Day 0 vs Day 1)

| Field               | Details                                                                                                                                                                                                                                    |
| ------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| **Test Case ID**    | TC-INT-3-018                                                                                                                                                                                                                               |
| **Test Scenario**   | Verify result overdue calculates correctly with day 0 logic (first overdue day = 0 days)                                                                                                                                                   |
| **Preconditions**   | Both apps running; today is 2024-01-19; test has result_time 3 days                                                                                                                                                                        |
| **Test Steps**      | 1. Load test ordered 2024-01-15 (4 days ago)<br>2. Expected overdue: date_ordered + result_time + 1 = 2024-01-15 + 3 + 1 = 2024-01-19<br>3. Days overdue: 2024-01-19 - 2024-01-19 = 0 days<br>4. Verify reason: "Result overdue by 0 days" |
| **Test Data**       | Test ordered 4 days ago, result_time 3 days                                                                                                                                                                                                |
| **Expected Result** | First overdue day shows "overdue by 0 days"                                                                                                                                                                                                |
| **Priority**        | High                                                                                                                                                                                                                                       |
| **Test Type**       | Integration / Business Logic                                                                                                                                                                                                               |

### TC-INT-3-019: Days Overdue Increments Correctly

| Field               | Details                                                                                                                                                      |
| ------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| **Test Case ID**    | TC-INT-3-019                                                                                                                                                 |
| **Test Scenario**   | Verify days overdue increments each day after overdue date                                                                                                   |
| **Preconditions**   | Both apps running; today is 2024-01-21; test ordered 2024-01-15, result_time 3 days                                                                          |
| **Test Steps**      | 1. Load overdue test<br>2. Expected overdue: 2024-01-19<br>3. Days overdue: 2024-01-21 - 2024-01-19 = 2 days<br>4. Verify reason: "Result overdue by 2 days" |
| **Test Data**       | Test ordered 6 days ago, result_time 3 days                                                                                                                  |
| **Expected Result** | Reason shows "Result overdue by 2 days"                                                                                                                      |
| **Priority**        | High                                                                                                                                                         |
| **Test Type**       | Integration                                                                                                                                                  |

### TC-INT-3-020: Open Item Rules - All Conditions

| Field               | Details                                                                                                                                                                                                        |
| ------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Test Case ID**    | TC-INT-3-020                                                                                                                                                                                                   |
| **Test Scenario**   | Verify all open item conditions: no mark + (Abnormal OR Borderline OR result overdue OR normal complete OR missing info OR reviewed no action)                                                                 |
| **Preconditions**   | Both apps running                                                                                                                                                                                              |
| **Test Steps**      | 1. Load 6 results, each meeting one open condition<br>2. Query GET /worklist?tab=open<br>3. Verify all 6 are in open list<br>4. Mark one result<br>5. Query again<br>6. Verify marked result is no longer open |
| **Test Data**       | 6 results with different open conditions                                                                                                                                                                       |
| **Expected Result** | All 6 results are open; marking removes from open list                                                                                                                                                         |
| **Priority**        | High                                                                                                                                                                                                           |
| **Test Type**       | Integration / Business Logic                                                                                                                                                                                   |

---

## US3.3 - Ranked by Priority with Reason for Rank

### TC-INT-3-021: Abnormal Potassium Score Calculation (UAT-3)

| Field               | Details                                                                                                                                                                                                                                                           |
| ------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Test Case ID**    | TC-INT-3-021                                                                                                                                                                                                                                                      |
| **Test Scenario**   | Verify abnormal potassium (weight 5) with no other factors scores 14 (10 + 4) with correct breakdown (AC3.3.1)                                                                                                                                                    |
| **Preconditions**   | Both apps running; catalogue has Potassium weight 5                                                                                                                                                                                                               |
| **Test Steps**      | 1. Load CSV with abnormal potassium, no other factors<br>2. Query GET /worklist<br>3. Verify score is 14<br>4. Verify score_parts: test_weight × 2 = 10, band = 4<br>5. Navigate to frontend<br>6. Expand "Why this rank"<br>7. Verify breakdown shows both parts |
| **Test Data**       | Abnormal potassium, weight 5, no other factors                                                                                                                                                                                                                    |
| **Expected Result** | Score 14; breakdown shows "Test weight × 2: 10", "Band (Abnormal): +4"                                                                                                                                                                                            |
| **Priority**        | High                                                                                                                                                                                                                                                              |
| **Test Type**       | Integration / UAT-3                                                                                                                                                                                                                                               |

### TC-INT-3-022: Normal Complete Potassium Score is 0

| Field               | Details                                                                                                                                                                                |
| ------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Test Case ID**    | TC-INT-3-022                                                                                                                                                                           |
| **Test Scenario**   | Verify normal complete potassium result scores 0 and sits below every borderline/abnormal/overdue item (AC3.3.2)                                                                       |
| **Preconditions**   | Both apps running                                                                                                                                                                      |
| **Test Steps**      | 1. Load normal potassium and 3 items (borderline, abnormal, overdue)<br>2. Query GET /worklist?tab=open<br>3. Verify normal potassium has score 0<br>4. Verify it appears last in list |
| **Test Data**       | Normal potassium + 3 other items                                                                                                                                                       |
| **Expected Result** | Normal potassium score 0; appears at bottom of list                                                                                                                                    |
| **Priority**        | High                                                                                                                                                                                   |
| **Test Type**       | Integration                                                                                                                                                                            |

### TC-INT-3-023: Days Overdue Caps at 7

| Field               | Details                                                                                                                   |
| ------------------- | ------------------------------------------------------------------------------------------------------------------------- |
| **Test Case ID**    | TC-INT-3-023                                                                                                              |
| **Test Scenario**   | Verify abnormal result overdue by 10 days adds max 7 points, not 10 (AC3.3.3)                                             |
| **Preconditions**   | Both apps running; today is 2024-01-25; test ordered 2024-01-10 (15 days ago), result_time 3 days                         |
| **Test Steps**      | 1. Load overdue test (10+ days overdue)<br>2. Query GET /worklist<br>3. Verify days_overdue score part is 7 (max), not 10 |
| **Test Data**       | Test overdue by 10 days                                                                                                   |
| **Expected Result** | Days overdue score capped at 7 points                                                                                     |
| **Priority**        | High                                                                                                                      |
| **Test Type**       | Integration / Business Logic                                                                                              |

### TC-INT-3-024: Equal Scores Ordered by Date Then Patient ID

| Field               | Details                                                                                                                                                                                                                                                                   |
| ------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Test Case ID**    | TC-INT-3-024                                                                                                                                                                                                                                                              |
| **Test Scenario**   | Verify items with equal scores are ordered by older result date first, then lower patient ID; order is stable (AC3.3.4)                                                                                                                                                   |
| **Preconditions**   | Both apps running                                                                                                                                                                                                                                                         |
| **Test Steps**      | 1. Load 3 items with same score: P002 dated 2024-01-10, P001 dated 2024-01-10, P003 dated 2024-01-15<br>2. Query GET /worklist?tab=open twice<br>3. Verify order: P001 (2024-01-10), P002 (2024-01-10), P003 (2024-01-15)<br>4. Verify order is identical on both queries |
| **Test Data**       | 3 items with same score, different dates/IDs                                                                                                                                                                                                                              |
| **Expected Result** | Order: older date first, then lower patient ID; order is stable across queries                                                                                                                                                                                            |
| **Priority**        | High                                                                                                                                                                                                                                                                      |
| **Test Type**       | Integration / Business Logic                                                                                                                                                                                                                                              |

### TC-INT-3-025: Borderline Glucose 110 vs Abnormal Glucose 130 Ranking (UAT-3)

| Field               | Details                                                                                                                                                                                                                                                                                                           |
| ------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Test Case ID**    | TC-INT-3-025                                                                                                                                                                                                                                                                                                      |
| **Test Scenario**   | Verify abnormal glucose 130 ranks higher than borderline glucose 110 for otherwise equal patients (AC3.3.5 / UAT-3)                                                                                                                                                                                               |
| **Preconditions**   | Both apps running                                                                                                                                                                                                                                                                                                 |
| **Test Steps**      | 1. Load glucose 110 (Borderline) and glucose 130 (Abnormal) for otherwise equal patients<br>2. Query GET /worklist?tab=open<br>3. Verify scores: Borderline < Abnormal (Borderline +1 vs Abnormal +4)<br>4. Verify abnormal appears first in list<br>5. Navigate to frontend<br>6. Verify abnormal appears higher |
| **Test Data**       | Borderline glucose 110, Abnormal glucose 130                                                                                                                                                                                                                                                                      |
| **Expected Result** | Abnormal glucose ranks higher than borderline glucose                                                                                                                                                                                                                                                             |
| **Priority**        | High                                                                                                                                                                                                                                                                                                              |
| **Test Type**       | Integration / UAT-3                                                                                                                                                                                                                                                                                               |

### TC-INT-3-026: Score Parts - Test Weight × 2

| Field               | Details                                                                                                                                                                                                               |
| ------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Test Case ID**    | TC-INT-3-026                                                                                                                                                                                                          |
| **Test Scenario**   | Verify test weight is multiplied by 2 for Borderline/Abnormal/overdue results                                                                                                                                         |
| **Preconditions**   | Both apps running; catalogue has various test weights                                                                                                                                                                 |
| **Test Steps**      | 1. Load abnormal Haemoglobin (weight 3), abnormal Potassium (weight 5)<br>2. Query GET /worklist<br>3. Verify Haemoglobin test_weight score part: 3 × 2 = 6<br>4. Verify Potassium test_weight score part: 5 × 2 = 10 |
| **Test Data**       | Abnormal Haemoglobin (weight 3), Abnormal Potassium (weight 5)                                                                                                                                                        |
| **Expected Result** | Test weight score = weight × 2 (6 and 10 respectively)                                                                                                                                                                |
| **Priority**        | High                                                                                                                                                                                                                  |
| **Test Type**       | Integration / Business Logic                                                                                                                                                                                          |

### TC-INT-3-027: Score Parts - Band Borderline +1

| Field               | Details                                                                                                                              |
| ------------------- | ------------------------------------------------------------------------------------------------------------------------------------ |
| **Test Case ID**    | TC-INT-3-027                                                                                                                         |
| **Test Scenario**   | Verify Borderline band adds 1 point to score                                                                                         |
| **Preconditions**   | Both apps running                                                                                                                    |
| **Test Steps**      | 1. Load borderline glucose (weight 2)<br>2. Query GET /worklist<br>3. Verify score_parts: test_weight 4, band 1<br>4. Total score: 5 |
| **Test Data**       | Borderline glucose                                                                                                                   |
| **Expected Result** | Band score part is +1 for Borderline                                                                                                 |
| **Priority**        | High                                                                                                                                 |
| **Test Type**       | Integration / Business Logic                                                                                                         |

### TC-INT-3-028: Score Parts - Band Abnormal +4

| Field               | Details                                                                                                                            |
| ------------------- | ---------------------------------------------------------------------------------------------------------------------------------- |
| **Test Case ID**    | TC-INT-3-028                                                                                                                       |
| **Test Scenario**   | Verify Abnormal band adds 4 points to score                                                                                        |
| **Preconditions**   | Both apps running                                                                                                                  |
| **Test Steps**      | 1. Load abnormal glucose (weight 2)<br>2. Query GET /worklist<br>3. Verify score_parts: test_weight 4, band 4<br>4. Total score: 8 |
| **Test Data**       | Abnormal glucose                                                                                                                   |
| **Expected Result** | Band score part is +4 for Abnormal                                                                                                 |
| **Priority**        | High                                                                                                                               |
| **Test Type**       | Integration / Business Logic                                                                                                       |

### TC-INT-3-029: Score Parts - Retest Ordered +3

| Field               | Details                                                                                                            |
| ------------------- | ------------------------------------------------------------------------------------------------------------------ |
| **Test Case ID**    | TC-INT-3-029                                                                                                       |
| **Test Scenario**   | Verify retest ordered or overdue repeat adds 3 points to score                                                     |
| **Preconditions**   | Both apps running                                                                                                  |
| **Test Steps**      | 1. Load abnormal result with retest ordered<br>2. Query GET /worklist<br>3. Verify score_parts includes retest: +3 |
| **Test Data**       | Abnormal result with retest ordered                                                                                |
| **Expected Result** | Retest score part is +3                                                                                            |
| **Priority**        | High                                                                                                               |
| **Test Type**       | Integration / Business Logic                                                                                       |

### TC-INT-3-030: Score Parts - Days Overdue +1 Each (Max 7)

| Field               | Details                                                                                                                                                            |
| ------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| **Test Case ID**    | TC-INT-3-030                                                                                                                                                       |
| **Test Scenario**   | Verify days overdue adds 1 point per day, max 7                                                                                                                    |
| **Preconditions**   | Both apps running                                                                                                                                                  |
| **Test Steps**      | 1. Load result overdue by 3 days<br>2. Verify score_parts days_overdue: +3<br>3. Load result overdue by 10 days<br>4. Verify score_parts days_overdue: +7 (capped) |
| **Test Data**       | Results overdue by 3 and 10 days                                                                                                                                   |
| **Expected Result** | Days overdue score: +1 per day, max +7                                                                                                                             |
| **Priority**        | High                                                                                                                                                               |
| **Test Type**       | Integration / Business Logic                                                                                                                                       |

### TC-INT-3-031: Score Parts - Missing Info +3

| Field               | Details                                                                                                        |
| ------------------- | -------------------------------------------------------------------------------------------------------------- |
| **Test Case ID**    | TC-INT-3-031                                                                                                   |
| **Test Scenario**   | Verify missing information adds 3 points to score                                                              |
| **Preconditions**   | Both apps running                                                                                              |
| **Test Steps**      | 1. Load result with missing value<br>2. Query GET /worklist<br>3. Verify score_parts includes missing_info: +3 |
| **Test Data**       | Result with missing value                                                                                      |
| **Expected Result** | Missing info score part is +3                                                                                  |
| **Priority**        | High                                                                                                           |
| **Test Type**       | Integration / Business Logic                                                                                   |

### TC-INT-3-032: Score Parts - Unanswered Calls +2 Each

| Field               | Details                                                                                                                         |
| ------------------- | ------------------------------------------------------------------------------------------------------------------------------- |
| **Test Case ID**    | TC-INT-3-032                                                                                                                    |
| **Test Scenario**   | Verify unanswered calls add 2 points each to score                                                                              |
| **Preconditions**   | Both apps running; result has 2 unanswered calls                                                                                |
| **Test Steps**      | 1. Load result with 2 unanswered calls<br>2. Query GET /worklist<br>3. Verify score_parts includes unanswered_calls: +4 (2 × 2) |
| **Test Data**       | Result with 2 unanswered calls                                                                                                  |
| **Expected Result** | Unanswered calls score: +2 per call                                                                                             |
| **Priority**        | High                                                                                                                            |
| **Test Type**       | Integration / Business Logic                                                                                                    |

### TC-INT-3-033: Complete Score Calculation with All Parts

| Field               | Details                                                                                                                                                                                                                             |
| ------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Test Case ID**    | TC-INT-3-033                                                                                                                                                                                                                        |
| **Test Scenario**   | Verify complete score calculation with all score parts present                                                                                                                                                                      |
| **Preconditions**   | Both apps running                                                                                                                                                                                                                   |
| **Test Steps**      | 1. Load abnormal potassium (weight 5), 2 days overdue, 1 unanswered call, missing info<br>2. Calculate expected: (5 × 2) + 4 + 2 + 2 + 3 = 21<br>3. Query GET /worklist<br>4. Verify score is 21<br>5. Verify score_parts breakdown |
| **Test Data**       | Abnormal potassium with all score factors                                                                                                                                                                                           |
| **Expected Result** | Score 21; score_parts shows all components: 10 + 4 + 2 + 2 + 3                                                                                                                                                                      |
| **Priority**        | High                                                                                                                                                                                                                                |
| **Test Type**       | Integration / Business Logic                                                                                                                                                                                                        |

### TC-INT-3-034: Ordering Algorithm - Score Desc, Date Asc, Patient ID Asc

| Field               | Details                                                                                                                                                                      |
| ------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Test Case ID**    | TC-INT-3-034                                                                                                                                                                 |
| **Test Scenario**   | Verify ordering algorithm applies all three tiers: score desc → date asc → patient_id asc                                                                                    |
| **Preconditions**   | Both apps running                                                                                                                                                            |
| **Test Steps**      | 1. Load 5 results with mixed scores, dates, IDs<br>2. Query GET /worklist?tab=open<br>3. Verify order follows: highest score first, then oldest date, then lowest patient ID |
| **Test Data**       | 5 results with varied scores/dates/IDs                                                                                                                                       |
| **Expected Result** | List is ordered correctly by all three tiers                                                                                                                                 |
| **Priority**        | High                                                                                                                                                                         |
| **Test Type**       | Integration / Business Logic                                                                                                                                                 |

---

## US3.4 - One-Line Reason and Suggested Step

### TC-INT-3-035: FR9 Fixed List - All 9 Conditions

| Field               | Details                                                                                                                                                                               |
| ------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Test Case ID**    | TC-INT-3-035                                                                                                                                                                          |
| **Test Scenario**   | Verify all 9 FR9 conditions produce correct reason and step (AC3.4.1)                                                                                                                 |
| **Preconditions**   | Both apps running                                                                                                                                                                     |
| **Test Steps**      | 1. Load 9 results, each meeting one FR9 condition<br>2. Query GET /worklist<br>3. Verify each result shows exact FR9 reason and step<br>4. Verify no wording outside FR9 list appears |
| **Test Data**       | 9 results matching FR9 table                                                                                                                                                          |
| **Expected Result** | All 9 results display correct FR9 reason and step; no custom wording                                                                                                                  |
| **Priority**        | High                                                                                                                                                                                  |
| **Test Type**       | Integration / Compliance                                                                                                                                                              |

### TC-INT-3-036: Abnormal Result with 1 Unanswered Call

| Field               | Details                                                                                                                                                                     |
| ------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Test Case ID**    | TC-INT-3-036                                                                                                                                                                |
| **Test Scenario**   | Verify abnormal result with 1 unanswered call shows "Call patient again" step and "Patient not reached 1 time" in reason (AC3.4.2)                                          |
| **Preconditions**   | Both apps running; result has 1 unanswered call                                                                                                                             |
| **Test Steps**      | 1. Load abnormal result with 1 unanswered call<br>2. Query GET /worklist<br>3. Verify step: "Call patient again"<br>4. Verify reason includes: "Patient not reached 1 time" |
| **Test Data**       | Abnormal result with 1 unanswered call                                                                                                                                      |
| **Expected Result** | Step "Call patient again"; reason includes "Patient not reached 1 time"                                                                                                     |
| **Priority**        | High                                                                                                                                                                        |
| **Test Type**       | Integration                                                                                                                                                                 |

### TC-INT-3-037: Abnormal Result with Retest Ordered

| Field               | Details                                                                                                                                                                       |
| ------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Test Case ID**    | TC-INT-3-037                                                                                                                                                                  |
| **Test Scenario**   | Verify abnormal result with retest ordered shows correct reason and step (AC3.4.3)                                                                                            |
| **Preconditions**   | Both apps running                                                                                                                                                             |
| **Test Steps**      | 1. Load abnormal result with retest_ordered flag<br>2. Query GET /worklist<br>3. Verify reason: "Abnormal result, retest ordered"<br>4. Verify step: "Call patient to rebook" |
| **Test Data**       | Abnormal result with retest ordered                                                                                                                                           |
| **Expected Result** | Reason "Abnormal result, retest ordered"; step "Call patient to rebook"                                                                                                       |
| **Priority**        | High                                                                                                                                                                          |
| **Test Type**       | Integration                                                                                                                                                                   |

### TC-INT-3-038: No Wording Outside FR9 List

| Field               | Details                                                                                                                                                                                            |
| ------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Test Case ID**    | TC-INT-3-038                                                                                                                                                                                       |
| **Test Scenario**   | Verify no custom wording or variations outside FR9 fixed list appear in any result (AC3.4.4)                                                                                                       |
| **Preconditions**   | Both apps running                                                                                                                                                                                  |
| **Test Steps**      | 1. Load various results covering all conditions<br>2. Query GET /worklist<br>3. For each result, verify reason and step text exactly matches FR9 table<br>4. Verify no paraphrasing or custom text |
| **Test Data**       | Various results                                                                                                                                                                                    |
| **Expected Result** | All reasons and steps match FR9 exactly; no variations                                                                                                                                             |
| **Priority**        | High                                                                                                                                                                                               |
| **Test Type**       | Integration / Compliance                                                                                                                                                                           |

### TC-INT-3-039: FR9 Precedence - Missing Information First

| Field               | Details                                                                                                                                                                                                         |
| ------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Test Case ID**    | TC-INT-3-039                                                                                                                                                                                                    |
| **Test Scenario**   | Verify missing information takes precedence over other conditions                                                                                                                                               |
| **Preconditions**   | Both apps running                                                                                                                                                                                               |
| **Test Steps**      | 1. Load abnormal result that also has missing value<br>2. Query GET /worklist<br>3. Verify reason: "Missing information: value" appears first<br>4. Verify step: "Check with lab" (from missing info condition) |
| **Test Data**       | Abnormal result with missing value                                                                                                                                                                              |
| **Expected Result** | Reason shows missing info first; step from missing info condition                                                                                                                                               |
| **Priority**        | High                                                                                                                                                                                                            |
| **Test Type**       | Integration / Business Logic                                                                                                                                                                                    |

### TC-INT-3-040: FR9 Precedence - Result Overdue Second

| Field               | Details                                                                                                                                                                   |
| ------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Test Case ID**    | TC-INT-3-040                                                                                                                                                              |
| **Test Scenario**   | Verify result overdue takes precedence over abnormal/borderline when both present                                                                                         |
| **Preconditions**   | Both apps running                                                                                                                                                         |
| **Test Steps**      | 1. Load result that is both overdue and abnormal<br>2. Query GET /worklist<br>3. Verify reason: "Result overdue by N days" appears first<br>4. Verify step: "Rebook test" |
| **Test Data**       | Overdue abnormal result                                                                                                                                                   |
| **Expected Result** | Reason shows result overdue first; step "Rebook test"                                                                                                                     |
| **Priority**        | High                                                                                                                                                                      |
| **Test Type**       | Integration / Business Logic                                                                                                                                              |

### TC-INT-3-041: Multiple Conditions - Reasons Joined with Semicolon

| Field               | Details                                                                                                                                                                                                                      |
| ------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Test Case ID**    | TC-INT-3-041                                                                                                                                                                                                                 |
| **Test Scenario**   | Verify multiple conditions join reasons with "; " and step is from first condition                                                                                                                                           |
| **Preconditions**   | Both apps running                                                                                                                                                                                                            |
| **Test Steps**      | 1. Load abnormal result with 1 unanswered call<br>2. Query GET /worklist<br>3. Verify reason: "Abnormal result, no follow-up recorded; Patient not reached 1 time"<br>4. Verify step: "Ask clinician" (from first condition) |
| **Test Data**       | Abnormal result + unanswered call                                                                                                                                                                                            |
| **Expected Result** | Reasons joined with "; "; step from first condition                                                                                                                                                                          |
| **Priority**        | High                                                                                                                                                                                                                         |
| **Test Type**       | Integration / Business Logic                                                                                                                                                                                                 |

### TC-INT-3-042: FR9 Condition 8 - Follow-Up Note Needs Checking (Adds to Reason)

| Field               | Details                                                                                                                                                                                                  |
| ------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Test Case ID**    | TC-INT-3-042                                                                                                                                                                                             |
| **Test Scenario**   | Verify "Follow-up note needs checking" adds to reason but does not change step                                                                                                                           |
| **Preconditions**   | Both apps running                                                                                                                                                                                        |
| **Test Steps**      | 1. Load abnormal result with file note "called patient"<br>2. Query GET /worklist<br>3. Verify reason includes "Follow-up note needs checking" appended<br>4. Verify step remains from primary condition |
| **Test Data**       | Abnormal result with file note                                                                                                                                                                           |
| **Expected Result** | "Follow-up note needs checking" added to reason; step unchanged                                                                                                                                          |
| **Priority**        | High                                                                                                                                                                                                     |
| **Test Type**       | Integration / Business Logic                                                                                                                                                                             |

---

## US3.5 - Filter by Clinician

### TC-INT-3-043: Filter by Specific Clinician

| Field               | Details                                                                                                                                                                                                                                                                       |
| ------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Test Case ID**    | TC-INT-3-043                                                                                                                                                                                                                                                                  |
| **Test Scenario**   | Verify filtering by specific clinician returns only that clinician's items in ranked order (AC3.5.1)                                                                                                                                                                          |
| **Preconditions**   | Both apps running; worklist has items from 4 clinicians                                                                                                                                                                                                                       |
| **Test Steps**      | 1. Query GET /worklist?tab=open&clinician=Dr_B<br>2. Verify only Dr B's items are returned<br>3. Verify items remain in ranked order (score desc, date asc, patient_id asc)<br>4. Navigate to frontend<br>5. Select "Dr B" from filter<br>6. Verify only Dr B's items display |
| **Test Data**       | Items from Dr A, Dr B, Dr C, Dr D                                                                                                                                                                                                                                             |
| **Expected Result** | Only Dr B's items returned; maintained in ranked order                                                                                                                                                                                                                        |
| **Priority**        | High                                                                                                                                                                                                                                                                          |
| **Test Type**       | Integration                                                                                                                                                                                                                                                                   |

### TC-INT-3-044: Empty State for Clinician with No Open Items

| Field               | Details                                                                                                                                                                                         |
| ------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Test Case ID**    | TC-INT-3-044                                                                                                                                                                                    |
| **Test Scenario**   | Verify empty state message when selected clinician has no open items (AC3.5.2)                                                                                                                  |
| **Preconditions**   | Both apps running; Dr B has no open items                                                                                                                                                       |
| **Test Steps**      | 1. Query GET /worklist?tab=open&clinician=Dr_B<br>2. Verify empty array returned<br>3. Navigate to frontend<br>4. Select "Dr B" from filter<br>5. Verify empty state: "No open items for Dr B." |
| **Test Data**       | Dr B has zero open items                                                                                                                                                                        |
| **Expected Result** | Backend returns empty array; frontend displays "No open items for Dr B."                                                                                                                        |
| **Priority**        | High                                                                                                                                                                                            |
| **Test Type**       | Integration                                                                                                                                                                                     |

### TC-INT-3-045: Empty State When Nothing Loaded Yet

| Field               | Details                                                                                                                                                                               |
| ------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Test Case ID**    | TC-INT-3-045                                                                                                                                                                          |
| **Test Scenario**   | Verify empty state "No results loaded yet." with link to Load when no data exists (AC3.5.3)                                                                                           |
| **Preconditions**   | Both apps running; database is empty (no results loaded)                                                                                                                              |
| **Test Steps**      | 1. Query GET /worklist?tab=open<br>2. Verify empty array<br>3. Navigate to frontend Open tab<br>4. Verify empty state: "No results loaded yet."<br>5. Verify link to Load page exists |
| **Test Data**       | None (empty database)                                                                                                                                                                 |
| **Expected Result** | Backend returns empty array; frontend displays "No results loaded yet." with link to Load                                                                                             |
| **Priority**        | High                                                                                                                                                                                  |
| **Test Type**       | Integration                                                                                                                                                                           |

### TC-INT-3-046: Filter Options Include All Unique Clinicians

| Field               | Details                                                                                                                                                                                  |
| ------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Test Case ID**    | TC-INT-3-046                                                                                                                                                                             |
| **Test Scenario**   | Verify frontend filter dropdown lists all unique clinicians from worklist                                                                                                                |
| **Preconditions**   | Both apps running; worklist has items from 4 clinicians                                                                                                                                  |
| **Test Steps**      | 1. Query GET /worklist<br>2. Extract unique clinician names<br>3. Navigate to frontend<br>4. Open clinician filter dropdown<br>5. Verify dropdown includes "All" + all unique clinicians |
| **Test Data**       | Items from Dr A, Dr B, Dr C, Dr D                                                                                                                                                        |
| **Expected Result** | Dropdown shows: "All", "Dr A", "Dr B", "Dr C", "Dr D"                                                                                                                                    |
| **Priority**        | High                                                                                                                                                                                     |
| **Test Type**       | Integration                                                                                                                                                                              |

### TC-INT-3-047: Backend Supports Clinician Query Parameter

| Field               | Details                                                                                                         |
| ------------------- | --------------------------------------------------------------------------------------------------------------- |
| **Test Case ID**    | TC-INT-3-047                                                                                                    |
| **Test Scenario**   | Verify backend accepts and processes clinician query parameter                                                  |
| **Preconditions**   | Both apps running                                                                                               |
| **Test Steps**      | 1. Make request: GET /worklist?clinician=Dr_A<br>2. Verify 200 response<br>3. Verify only Dr A's items returned |
| **Test Data**       | None                                                                                                            |
| **Expected Result** | Backend correctly filters by clinician query parameter                                                          |
| **Priority**        | High                                                                                                            |
| **Test Type**       | Integration / API Contract                                                                                      |

---

## US3.6 - Works on Phone, Tablet and Laptop

### TC-INT-3-048: Cross-Browser Mobile Layout (Chrome)

| Field               | Details                                                                                                                                                                               |
| ------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Test Case ID**    | TC-INT-3-048                                                                                                                                                                          |
| **Test Scenario**   | Verify 360px mobile layout works correctly in Chrome without sideways scrolling (AC3.6.1)                                                                                             |
| **Preconditions**   | Chrome browser; viewport 360px × 640px                                                                                                                                                |
| **Test Steps**      | 1. Open worklist in Chrome at 360px<br>2. Load open items<br>3. Verify card layout displays<br>4. Verify no horizontal scrolling<br>5. Verify all 4 mark buttons visible on each card |
| **Test Data**       | Mock worklist with 5 items                                                                                                                                                            |
| **Expected Result** | Card layout displays; no horizontal scrolling; all mark buttons visible                                                                                                               |
| **Priority**        | High                                                                                                                                                                                  |
| **Test Type**       | Integration / Cross-Browser                                                                                                                                                           |

### TC-INT-3-049: Cross-Browser Tablet Layout (Safari)

| Field               | Details                                                                                                                           |
| ------------------- | --------------------------------------------------------------------------------------------------------------------------------- |
| **Test Case ID**    | TC-INT-3-049                                                                                                                      |
| **Test Scenario**   | Verify 768px tablet layout works correctly in Safari without sideways scrolling (AC3.6.2)                                         |
| **Preconditions**   | Safari browser; viewport 768px × 1024px                                                                                           |
| **Test Steps**      | 1. Open worklist in Safari at 768px<br>2. Load open items<br>3. Verify table layout displays<br>4. Verify no horizontal scrolling |
| **Test Data**       | Mock worklist with 5 items                                                                                                        |
| **Expected Result** | Table layout displays; no horizontal scrolling; all columns fit                                                                   |
| **Priority**        | High                                                                                                                              |
| **Test Type**       | Integration / Cross-Browser                                                                                                       |

### TC-INT-3-050: Cross-Browser Laptop Layout (Edge)

| Field               | Details                                                                                                                               |
| ------------------- | ------------------------------------------------------------------------------------------------------------------------------------- |
| **Test Case ID**    | TC-INT-3-050                                                                                                                          |
| **Test Scenario**   | Verify 1280px laptop layout works correctly in Edge without sideways scrolling (AC3.6.2)                                              |
| **Preconditions**   | Edge browser; viewport 1280px × 800px                                                                                                 |
| **Test Steps**      | 1. Open worklist in Edge at 1280px<br>2. Load open items<br>3. Verify full table layout displays<br>4. Verify no horizontal scrolling |
| **Test Data**       | Mock worklist with 10 items                                                                                                           |
| **Expected Result** | Full table layout displays; no horizontal scrolling; all columns visible                                                              |
| **Priority**        | High                                                                                                                                  |
| **Test Type**       | Integration / Cross-Browser                                                                                                           |

### TC-INT-3-051: All Screens Work in Chrome (AC3.6.2)

| Field               | Details                                                                                                                                                                    |
| ------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Test Case ID**    | TC-INT-3-051                                                                                                                                                               |
| **Test Scenario**   | Verify all worklist screens (Load, Open tab, detail) work in current Chrome at 360px, 768px, 1280px                                                                        |
| **Preconditions**   | Current Chrome browser                                                                                                                                                     |
| **Test Steps**      | 1. Test Load screen at all 3 viewports<br>2. Test Open tab at all 3 viewports<br>3. Test result detail at all 3 viewports<br>4. Verify no horizontal scrolling at any size |
| **Test Data**       | None                                                                                                                                                                       |
| **Expected Result** | All screens work correctly at all sizes; no horizontal scrolling                                                                                                           |
| **Priority**        | High                                                                                                                                                                       |
| **Test Type**       | Integration / Cross-Browser                                                                                                                                                |

### TC-INT-3-052: All Screens Work in Safari (AC3.6.2)

| Field               | Details                                                                                 |
| ------------------- | --------------------------------------------------------------------------------------- |
| **Test Case ID**    | TC-INT-3-052                                                                            |
| **Test Scenario**   | Verify all worklist screens work in current Safari at 360px, 768px, 1280px              |
| **Preconditions**   | Current Safari browser                                                                  |
| **Test Steps**      | 1. Test all screens at all 3 viewports<br>2. Verify no horizontal scrolling at any size |
| **Test Data**       | None                                                                                    |
| **Expected Result** | All screens work correctly at all sizes; no horizontal scrolling                        |
| **Priority**        | High                                                                                    |
| **Test Type**       | Integration / Cross-Browser                                                             |

### TC-INT-3-053: All Screens Work in Edge (AC3.6.2)

| Field               | Details                                                                                 |
| ------------------- | --------------------------------------------------------------------------------------- |
| **Test Case ID**    | TC-INT-3-053                                                                            |
| **Test Scenario**   | Verify all worklist screens work in current Edge at 360px, 768px, 1280px                |
| **Preconditions**   | Current Edge browser                                                                    |
| **Test Steps**      | 1. Test all screens at all 3 viewports<br>2. Verify no horizontal scrolling at any size |
| **Test Data**       | None                                                                                    |
| **Expected Result** | All screens work correctly at all sizes; no horizontal scrolling                        |
| **Priority**        | High                                                                                    |
| **Test Type**       | Integration / Cross-Browser                                                             |

---

## UAT Acceptance Tests

### TC-UAT-1: Normal Result Shows at Bottom with "Mark No Action Needed"

| Field               | Details                                                                                                                                                                                                  |
| ------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Test Case ID**    | TC-UAT-1                                                                                                                                                                                                 |
| **Test Scenario**   | UAT-1: Normal result is open at bottom with "Normal result" reason and "Mark No Action Needed" step (AC3.2.6)                                                                                            |
| **Preconditions**   | Both apps running                                                                                                                                                                                        |
| **Test Steps**      | 1. Load normal glucose 90 mg/dL<br>2. Navigate to Open tab<br>3. Verify result appears at bottom<br>4. Verify reason: "Normal result"<br>5. Verify step: "Mark No Action Needed"<br>6. Verify score is 0 |
| **Test Data**       | Normal glucose 90 mg/dL                                                                                                                                                                                  |
| **Expected Result** | UAT passes: Normal result at bottom; correct reason and step                                                                                                                                             |
| **Priority**        | High                                                                                                                                                                                                     |
| **Test Type**       | UAT                                                                                                                                                                                                      |

### TC-UAT-2: Abnormal Result with No Mark is Open

| Field               | Details                                                                                                                                                      |
| ------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| **Test Case ID**    | TC-UAT-2                                                                                                                                                     |
| **Test Scenario**   | UAT-2: Abnormal result with no mark is on Open tab (AC3.2.1)                                                                                                 |
| **Preconditions**   | Both apps running                                                                                                                                            |
| **Test Steps**      | 1. Load abnormal glucose 200 mg/dL<br>2. Do not mark<br>3. Navigate to Open tab<br>4. Verify result is listed<br>5. Verify reason includes "Abnormal result" |
| **Test Data**       | Abnormal glucose 200 mg/dL                                                                                                                                   |
| **Expected Result** | UAT passes: Abnormal result appears on Open tab                                                                                                              |
| **Priority**        | High                                                                                                                                                         |
| **Test Type**       | UAT                                                                                                                                                          |

### TC-UAT-3: Abnormal Glucose Ranks Higher Than Borderline Glucose

| Field               | Details                                                                                                                                                                                                      |
| ------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| **Test Case ID**    | TC-UAT-3                                                                                                                                                                                                     |
| **Test Scenario**   | UAT-3: Abnormal glucose 130 ranks higher than borderline glucose 110 for otherwise equal patients (AC3.3.5)                                                                                                  |
| **Preconditions**   | Both apps running                                                                                                                                                                                            |
| **Test Steps**      | 1. Load glucose 110 (Borderline) for P001<br>2. Load glucose 130 (Abnormal) for P002 (same date, same other factors)<br>3. Navigate to Open tab<br>4. Verify abnormal (P002) appears above borderline (P001) |
| **Test Data**       | Borderline glucose 110, Abnormal glucose 130                                                                                                                                                                 |
| **Expected Result** | UAT passes: Abnormal ranks higher than borderline                                                                                                                                                            |
| **Priority**        | High                                                                                                                                                                                                         |
| **Test Type**       | UAT                                                                                                                                                                                                          |

### TC-UAT-4: 3-Day CT Ordered 4 Days Ago with No Result is Overdue

| Field               | Details                                                                                                                                                                                                                                   |
| ------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Test Case ID**    | TC-UAT-4                                                                                                                                                                                                                                  |
| **Test Scenario**   | UAT-4: CT ordered 4 days ago (3-day test) with no result is open with "Result overdue by 1 day"; 3 days ago is not listed (AC3.2.2)                                                                                                       |
| **Preconditions**   | Both apps running; today is 2024-01-19; catalogue has CT with result_time 3 days                                                                                                                                                          |
| **Test Steps**      | 1. Load CT ordered 2024-01-15 (4 days ago), no result<br>2. Navigate to Open tab<br>3. Verify result is open with "Result overdue by 1 day"<br>4. Load CT ordered 2024-01-16 (3 days ago), no result<br>5. Verify second CT is NOT listed |
| **Test Data**       | CT ordered 4 days ago (overdue), CT ordered 3 days ago (not overdue)                                                                                                                                                                      |
| **Expected Result** | UAT passes: 4-day-old CT is overdue; 3-day-old CT is not listed                                                                                                                                                                           |
| **Priority**        | High                                                                                                                                                                                                                                      |
| **Test Type**       | UAT                                                                                                                                                                                                                                       |

### TC-UAT-5: Reviewed with No Action Shows Specific Reason and Step

| Field               | Details                                                                                                                                                                                                                  |
| ------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| **Test Case ID**    | TC-UAT-5                                                                                                                                                                                                                 |
| **Test Scenario**   | UAT-5: Abnormal result with date_reviewed but no follow-up action or note is open with "Reviewed by clinician, no action recorded" and "Inform patient of the clinician's review" (AC3.2.4)                              |
| **Preconditions**   | Both apps running                                                                                                                                                                                                        |
| **Test Steps**      | 1. Load abnormal result with date_reviewed, no action, no note<br>2. Navigate to Open tab<br>3. Verify reason: "Reviewed by clinician, no action recorded"<br>4. Verify step: "Inform patient of the clinician's review" |
| **Test Data**       | Abnormal result with date_reviewed, no action, no note                                                                                                                                                                   |
| **Expected Result** | UAT passes: Correct reason and step display                                                                                                                                                                              |
| **Priority**        | High                                                                                                                                                                                                                     |
| **Test Type**       | UAT                                                                                                                                                                                                                      |

### TC-UAT-6: Same Patient Glucose 110 from Two Labs Shows Both Lab Ranges

| Field               | Details                                                                                                                                                                                                                                                                                                                          |
| ------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Test Case ID**    | TC-UAT-6                                                                                                                                                                                                                                                                                                                         |
| **Test Scenario**   | UAT-6: Glucose 110 from Lab A prints "Lab range: 70-110" and from Lab B prints "Lab range: 70-99"; both are Borderline and each shows its own range (AC3.1.3)                                                                                                                                                                    |
| **Preconditions**   | Both apps running                                                                                                                                                                                                                                                                                                                |
| **Test Steps**      | 1. Load glucose 110 for P001 from Lab A with range "70-110"<br>2. Load glucose 110 for P001 from Lab B with range "70-99"<br>3. Navigate to Open tab<br>4. Verify both results are listed<br>5. Verify both have yellow Borderline chip<br>6. Verify Lab A shows "Lab range: 70-110"<br>7. Verify Lab B shows "Lab range: 70-99" |
| **Test Data**       | Two glucose 110 results from different labs with different ranges                                                                                                                                                                                                                                                                |
| **Expected Result** | UAT passes: Both results Borderline; each shows its own lab range                                                                                                                                                                                                                                                                |
| **Priority**        | High                                                                                                                                                                                                                                                                                                                             |
| **Test Type**       | UAT                                                                                                                                                                                                                                                                                                                              |

### TC-UAT-7: E2E Worklist Flow from Load to Display

| Field               | Details                                                                                                                                                                                                                                                                                                                                                                    |
| ------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Test Case ID**    | TC-UAT-7                                                                                                                                                                                                                                                                                                                                                                   |
| **Test Scenario**   | UAT-7: Complete E2E flow: load CSV → see open items ranked with bands and reasons                                                                                                                                                                                                                                                                                          |
| **Preconditions**   | Both apps running; database is empty                                                                                                                                                                                                                                                                                                                                       |
| **Test Steps**      | 1. Load CSV with 10 results (mix of Normal, Borderline, Abnormal, overdue)<br>2. Verify load summary shows correct counts<br>3. Navigate to Open tab<br>4. Verify items are ranked correctly<br>5. Verify bands display correctly (green/yellow/red)<br>6. Verify reasons and steps display<br>7. Expand "Why this rank" on top item<br>8. Verify score breakdown displays |
| **Test Data**       | CSV with 10 mixed results                                                                                                                                                                                                                                                                                                                                                  |
| **Expected Result** | UAT passes: Complete flow works; all features display correctly                                                                                                                                                                                                                                                                                                            |
| **Priority**        | High                                                                                                                                                                                                                                                                                                                                                                       |
| **Test Type**       | UAT / E2E                                                                                                                                                                                                                                                                                                                                                                  |

---

## Cross-System Integration Tests

### TC-INT-3-054: API Contract - GET /worklist Response Format

| Field               | Details                                                                                                                                                                                                                              |
| ------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| **Test Case ID**    | TC-INT-3-054                                                                                                                                                                                                                         |
| **Test Scenario**   | Verify GET /worklist returns correct JSON format with all required fields                                                                                                                                                            |
| **Preconditions**   | Both apps running; worklist has items                                                                                                                                                                                                |
| **Test Steps**      | 1. Make GET /worklist request<br>2. Inspect response<br>3. Verify 200 status<br>4. Verify JSON array of items<br>5. Verify each item has: patient_id, test_type, value, band, lab_range, reason, step, score, score_parts, clinician |
| **Test Data**       | None                                                                                                                                                                                                                                 |
| **Expected Result** | 200 response with correctly formatted JSON array; all fields present                                                                                                                                                                 |
| **Priority**        | High                                                                                                                                                                                                                                 |
| **Test Type**       | Integration / API Contract                                                                                                                                                                                                           |

### TC-INT-3-055: API Contract - Tab Query Parameter

| Field               | Details                                                                                                                                                                                                                         |
| ------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Test Case ID**    | TC-INT-3-055                                                                                                                                                                                                                    |
| **Test Scenario**   | Verify GET /worklist accepts tab query parameter (open, closed, all)                                                                                                                                                            |
| **Preconditions**   | Both apps running                                                                                                                                                                                                               |
| **Test Steps**      | 1. Make GET /worklist?tab=open<br>2. Verify only open items returned<br>3. Make GET /worklist?tab=closed<br>4. Verify only closed items returned<br>5. Make GET /worklist (default)<br>6. Verify open items returned by default |
| **Test Data**       | None                                                                                                                                                                                                                            |
| **Expected Result** | Backend correctly filters by tab parameter                                                                                                                                                                                      |
| **Priority**        | High                                                                                                                                                                                                                            |
| **Test Type**       | Integration / API Contract                                                                                                                                                                                                      |

### TC-INT-3-056: Backend Band Calculation is Idempotent

| Field               | Details                                                                                                                |
| ------------------- | ---------------------------------------------------------------------------------------------------------------------- |
| **Test Case ID**    | TC-INT-3-056                                                                                                           |
| **Test Scenario**   | Verify same result value always produces same band (idempotent calculation)                                            |
| **Preconditions**   | Both apps running                                                                                                      |
| **Test Steps**      | 1. Load glucose 110 mg/dL multiple times<br>2. Query worklist after each load<br>3. Verify band is always "Borderline" |
| **Test Data**       | Glucose 110 mg/dL loaded 3 times                                                                                       |
| **Expected Result** | Band calculation is consistent; always "Borderline"                                                                    |
| **Priority**        | High                                                                                                                   |
| **Test Type**       | Integration / Data Integrity                                                                                           |

### TC-INT-3-057: Score Calculation is Idempotent

| Field               | Details                                                                                                                        |
| ------------------- | ------------------------------------------------------------------------------------------------------------------------------ |
| **Test Case ID**    | TC-INT-3-057                                                                                                                   |
| **Test Scenario**   | Verify same result with same conditions always produces same score                                                             |
| **Preconditions**   | Both apps running                                                                                                              |
| **Test Steps**      | 1. Query worklist multiple times<br>2. Verify same result has same score on each query<br>3. Verify score_parts are consistent |
| **Test Data**       | None                                                                                                                           |
| **Expected Result** | Score calculation is idempotent; same result = same score                                                                      |
| **Priority**        | High                                                                                                                           |
| **Test Type**       | Integration / Data Integrity                                                                                                   |

### TC-INT-3-058: Backend Performance - 100 Item Worklist Query

| Field               | Details                                                                          |
| ------------------- | -------------------------------------------------------------------------------- |
| **Test Case ID**    | TC-INT-3-058                                                                     |
| **Test Scenario**   | Verify GET /worklist responds within 500ms for 100 items                         |
| **Preconditions**   | Both apps running; database has 100 results                                      |
| **Test Steps**      | 1. Load 100 results<br>2. Make GET /worklist request<br>3. Measure response time |
| **Test Data**       | 100 results in database                                                          |
| **Expected Result** | Backend responds in under 500ms                                                  |
| **Priority**        | Medium                                                                           |
| **Test Type**       | Integration / Performance                                                        |

### TC-INT-3-059: Frontend Displays Worklist Within 1 Second

| Field               | Details                                                                                                |
| ------------------- | ------------------------------------------------------------------------------------------------------ |
| **Test Case ID**    | TC-INT-3-059                                                                                           |
| **Test Scenario**   | Verify frontend displays worklist within 1 second of navigation                                        |
| **Preconditions**   | Both apps running; worklist has 50 items                                                               |
| **Test Steps**      | 1. Navigate to Open tab<br>2. Measure time from navigation to full display<br>3. Verify under 1 second |
| **Test Data**       | 50 items in worklist                                                                                   |
| **Expected Result** | Worklist displays within 1 second                                                                      |
| **Priority**        | Medium                                                                                                 |
| **Test Type**       | Integration / Performance                                                                              |

### TC-INT-3-060: Worklist Data Persists After Backend Restart

| Field               | Details                                                                                                                      |
| ------------------- | ---------------------------------------------------------------------------------------------------------------------------- |
| **Test Case ID**    | TC-INT-3-060                                                                                                                 |
| **Test Scenario**   | Verify worklist data persists after backend restarts                                                                         |
| **Preconditions**   | Worklist has 10 items                                                                                                        |
| **Test Steps**      | 1. Query GET /worklist and record data<br>2. Restart backend<br>3. Query GET /worklist again<br>4. Verify same data returned |
| **Test Data**       | None                                                                                                                         |
| **Expected Result** | All worklist data persists; same items returned after restart                                                                |
| **Priority**        | High                                                                                                                         |
| **Test Type**       | Integration / Persistence                                                                                                    |

---

## Summary Statistics

- **Total Integration Test Cases**: 60
- **High Priority**: 55
- **Medium Priority**: 5
- **Low Priority**: 0
- **Coverage Areas**:
  - Band Calculation: 10 test cases
  - Open Item Rules: 10 test cases
  - Ranking Algorithm: 14 test cases
  - Reason & Step Logic: 8 test cases
  - Clinician Filter: 5 test cases
  - Responsive Layouts: 6 test cases
  - UAT Acceptance: 7 test cases

---

## Test Execution Notes

### Prerequisites

- Both frontend (React + Vite) and backend (FastAPI) must be running
- Database must be accessible and in a known state before each test
- Test catalogue with 10 test types must be configured in backend
- System date/time must be controllable for overdue testing

### Test Data Location

- Synthetic CSV files should be in: `/tests/test-data/epic3/`
- Include: various band values, overdue dates, clinician assignments
- Include: edge cases (band edges, between-band values, multiple labs)

### Automation Recommendations

- **High priority** test cases should be automated first
- Use Playwright or Cypress for E2E automation
- Use pytest for backend business logic and API contract tests
- Group tests by US for parallel execution
- UAT tests should be run manually with stakeholders before automation

### Execution Order

1. Run US3.1 band calculation tests first (foundation)
2. Run US3.2 open item rule tests
3. Run US3.3 ranking algorithm tests
4. Run US3.4 reason/step tests
5. Run US3.5 filter tests
6. Run US3.6 responsive tests last (manual)
7. Run UAT tests for stakeholder sign-off

### Manual Testing Focus

- UAT acceptance tests with stakeholders
- Cross-browser responsive testing on actual devices
- Score breakdown "Why this rank" verification
- Overdue date calculations with real system dates
