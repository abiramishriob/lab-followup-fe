# Intent Statement — ResultLoop

ResultLoop is a test result follow-up worklist. [desc]

## Problem Statement

Abnormal or overdue test results slip through without a follow-up, which can delay a diagnosis. [Q1]

Checking the results list by hand to find which results still need a follow-up takes the coordinator too much time. [Q1]

## Target Customer

The care coordinator is the only person who uses ResultLoop. [Q10] [Q6]

The coordinator must make sure abnormal results lead to a patient contact or a next step. Results arrive from several labs at different times, and chasing every result by hand is not practical. [Q2]

The coordinator talks to the clinician and the patient outside the app, by phone or in person, and records the outcome of each worklist item in the app as No Action Needed, Booked or Contacted. [Q13]

The worklist shows which lab sent each result. [Q12]

## Success Metrics

| Measure | Target | Source |
|---------|--------|--------|
| Coordinator time spent checking results | From about 10 hours by hand to under 4 hours with ResultLoop; this is the main criterion | [Q14] |
| Missed follow-ups the tool finds | 100% of the missed follow-ups planted in the synthetic test data | [Q3] [Q4] |
| Flagged items the coordinator agrees with | At least 80% | [Q3] [Q4] |
| Abnormal results with a recorded follow-up before they go overdue | Measured on the synthetic data; a result is overdue once it passes its test type's usual result time plus one buffer day, the same for every lab | [Q3] [Q16] |

## Initiative Trigger

ResultLoop is the Team 11 deliverable for the two-week AI Pod Execution Challenge, and it addresses the patient-safety risk of missed follow-ups causing delayed diagnoses. [Q5]

## Initial Scope Signal

- Workflow-selected scope: `mvp`. [scope]
- This work runs Ideation and Inception only and stops before Construction. [desc]
- Left out of the first version: interpreting results clinically or recommending treatment; connecting to a real lab system or using real patient data, so synthetic data only; user accounts, roles and multiple clinics. [Q9]
- Calls to patients and clinicians stay outside the app. [Q13]

## Assumptions & Open Questions

None.
