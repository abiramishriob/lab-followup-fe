# Intent Capture & Framing — Questions

## Sources

- [desc] Initial description: "Build ResultLoop, the test result follow-up worklist described in /Users/yashu/Yashu/workspace/AI-400/assignments/Team-11-final-assignment.html. I am the SO/BA: run Ideation and Inception only and stop before Construction."
- [scope] Workflow-selected scope: `mvp`.

Background read for these questions: the assignment brief, copied into the project at `aidlc/spaces/default/knowledge/documents/Team-11-final-assignment.html`. Its content reaches the artifacts only through the answers below.

## Q1. [Product owner] What business problem is ResultLoop solving?

The brief describes a coordinator who checks a long results list against patient notes by hand to see whether a follow-up has happened.

A. Abnormal or overdue test results slip through without a follow-up, which can delay a diagnosis
B. The coordinator spends too much time checking the results list by hand
C. Both A and B: missed follow-ups are the risk, and manual checking time is the cost
D. Not yet defined
X. Other (please specify)

[Answer]: C

## Q2. [Product owner] Who is the primary user, and what pain are they experiencing?

A. A clinic care coordinator who must make sure abnormal results lead to a patient contact or next step; results arrive from several labs at different times, and chasing every result is not practical
B. Same as A, with ordering clinicians also using the worklist day to day
C. Not identified
X. Other (please specify)

[Answer]: A

## Q3. [Product owner] Which success measures matter for this MVP? (select all that apply)

These are the measures the brief suggests; targets come in the next question.

A. Share of abnormal results with a recorded follow-up inside the clinic's time limit
B. Number of missed follow-ups the tool finds
C. Time the coordinator spends checking the results list
D. Share of flagged items the coordinator agrees with
E. Coordinator confidence in the reasons shown
F. Not yet defined
X. Other (please specify)

[Answer]: A, B, D - There are totally 4 roles - clinician, coordinator, patient, Lab Assistant. 
Lab Assistant - Who performs the test and sends the results to coordinator
Coordinator - Who receives all the results from them and prioritises those and also consults either clinician or patient
Patient - obvious explanation
Clinician - Who tells the patient to take a test or re-test.

If results are normal, coordinator will not consult clinician - Mark it as no action needed and close it.
If abnormal and clinician says further scan needed then coordinator will inform patient and ask them to book a retest. Coordinator should note this follow up in his notes.
If abnormal and clinician says no further scans are needed then coordinator informs patient to follow the recommended medication.

## Q4. [Product owner] What targets should those measures have?

Success metrics must be measurable, so each chosen measure needs a number or a plan to get one.

A. Set targets now: the tool finds 100% of the missed follow-ups planted in the synthetic test data, the coordinator agrees with at least 80% of flagged items, and checking time drops by at least 50% against the manual baseline
B. Set targets during Requirements Analysis, after the data rules (overdue limits, borderline range) are decided
C. Not yet defined
X. Other (please specify)

[Answer]: A

## Q5. [Product owner] What triggered this initiative now?

A. The AI Pod Execution Challenge: a two-week MVP assignment for Team 11
B. Patient-safety risk at the clinic: missed follow-ups causing delayed diagnoses
C. Both A and B
D. Not identified
X. Other (please specify)

[Answer]: C

## Q6. [Product owner] Who are the key stakeholders? (select all that apply)

A. Care coordinator: the primary user
B. Ordering clinicians: they review results and, with the coordinator, keep final control over follow-up
C. Patients: indirect beneficiaries of timely follow-up
D. Clinic management: owners of the rules for how soon each test type must be followed up
E. Course instructors or evaluators of the challenge
F. Team 11 pod members (you as SO/BA, developers, testers)
G. Not identified
X. Other (please specify)

[Answer]: A. Only the coordinator.

## Q7. [Product owner] Who decides scope and priority, and who influences those decisions?

A. You (SO/BA) decide; the rest of the pod influences
B. The instructors or evaluators set the frame; you decide priority inside it; the pod influences
C. The pod decides together
D. Not yet defined
X. Other (please specify)

[Answer]: A

## Q8. [Product owner] Are there communication requirements or a reporting cadence?

A. None beyond the approval points in this workflow
B. Daily pod check-in plus an end-of-week demo
C. A final presentation or demo to the instructors at the end of the two weeks
D. Not yet defined
X. Other (please specify)

[Answer]: C

## Q9. [Product owner] The plan for this work is the MVP plan. What should this first version leave out? (select all that apply)

A. Interpreting results clinically or recommending treatment
B. Contacting patients from the tool
C. Connecting to a real lab system or using real patient data (synthetic data only)
D. User accounts, roles, and multiple clinics
E. None beyond what the brief already says
X. Other (please specify)

[Answer]: A, C, D (only clinician uses it. We can show which clinic sent it)


---

The main aim is to help coordinator prioritise his work. He receives the results from multiple clinics for several patients and manually going through all those is heck of a work so we are building this app for him. Coordinator has to go through the priority list and mark those as 'No Action Needed', 'Booked' and 'Contacted'.

1. No Action Needed - results are normal so coordinator wont contact either patient or clinician. Jst mark that report as 'No Action Needed'.
2. Booked - results are abnormal and the coordinator contacted clinician and clinician recommended retest. Coordinator told patient the same and make them rebook the test.
3. Contacted - results are abnormal but the clinician did not recommend the restest so corordinator just told this to the patient. 

I need you also to do the following

1. Test types - We take around 8 - 10 tests. Assuming that all the clinics and patient will only do one of these tests.
2. For each test type, get the optimal values and abnormal values. Let's say if it is a BP test, optimal is 80/120 and abnormal is somewhere 60/150 etc.
3. For each test type - how many days it would take normally + buffer (1 day). Anything greater than this will be treated as overdue
4. While marking a worklist item (the result coordinator received from clinic), maintain it in ledger for each patient - Will also help in prioritising
5. Priority is by urgency.
6. To prioriotise the worklist, or the resports form clinics in other words, let's have a weightage for each action. Priorioties mentioned below
  - each test type has weightage. Those 8-10 test types should have weightage. For example, blood test is very low priority compared to some CT scan or something.
  - retest has weightage because retest means there is something serious so that needs more attention.
  - delayed has weightage because it is already delayed and patient is already in so much worry.

---

## Q10. [Product owner] Who actually uses the app?

Your answers point two ways: Q2 says the care coordinator is the primary user, while Q6 ("Only the clinician") and Q9 ("only clinician uses it") say the clinician. Your notes at the end say the app is built for the coordinator.

A. Only the care coordinator uses the app; clinicians, patients and lab assistants are people the coordinator deals with outside it
B. Only the clinician uses the app
C. Both the coordinator and the clinician use the app
X. Other (please specify)

[Answer]: corodinator.

## Q11. [Product owner] Which people should the stakeholder map include?

In Q3 you described four roles (lab assistant, coordinator, clinician, patient), and Q8 names a final demo to the instructors.

A. The four roles: coordinator, clinician, patient, lab assistant
B. The four roles plus the course instructors (final demo audience)
C. Coordinator and clinician only
D. Not identified
X. Other (please specify)

[Answer]: Coordinator uses the app and demo to the course instructors at the end of this assignment if you are  asking abt the outcome of this assignment.

## Q12. [Product owner] Where do the results come from, and what source should the worklist show?

The brief says results come from several labs; your notes say the coordinator receives them from multiple clinics, sent by a lab assistant.

A. Each result comes from a clinic (its lab assistant sends it); the worklist shows the clinic
B. Each result comes from a lab; the worklist shows the lab
C. Show both the clinic and the lab
X. Other (please specify)

[Answer]: Clinician is like a doctor and lab or lab assistant are used interchangably. Worklist show the lab. I think clinic is also kind of lab. Forget the clinic tho.

## Q13. [Product owner] How do the coordinator's calls to the clinician and the patient happen?

Q9 did not list "contacting patients from the tool" as left out, and the brief puts contacting patients out of scope.

A. Outside the app (phone, in person); the app only records the outcome as No Action Needed, Booked or Contacted
B. The app sends the messages to the patient and clinician
X. Other (please specify)

[Answer]: A

## Q14. [Product owner] Should the "checking time drops by at least 50%" target stay?

You chose the targets in Q4 A, which include a checking-time target, but in Q3 you did not pick checking time as a measure.

A. Keep it: add coordinator checking time as a success measure
B. Drop it: keep only the targets for missed follow-ups found and coordinator agreement
X. Other (please specify)

[Answer]: If manually it takes 10 hrs and with this app now it should take less than 4 hrs - This is the main and very important criteria. This stays. In Q3 I didnt get what's "within clinic time" means.

## Q15. [Product owner] Besides the coordinator and the instructors, should the stakeholder map list the people the app affects but who never open it?

A stakeholder is anyone who cares how the product turns out, not only its users. From your Q11 answer: the coordinator uses the app and the instructors see the final demo. The clinician, patient and lab assistant never open the app, but its worklist decides whom the coordinator calls and in what order.

A. Yes: coordinator (user), instructors (demo audience), plus clinician, patient and lab assistant as affected parties who don't use the app
B. No: only the coordinator and the instructors
C. Only the coordinator
X. Other (please specify)

[Answer]: B

## Q16. [Product owner] What is "the clinic's time limit" in the follow-up measure (Q3 A)?

Asked in chat after Q3 and Q14.

A. One rule per test type: the usual time to get that test's result plus one buffer day; past that a result is overdue. The same rule applies whichever lab sent it
B. Different time limits per lab or clinic
X. Other (please specify)

[Answer]: A — in your words: "Test followed up is only based on the rule we have not by lab or clinic. Each test type we decide will have the time it should take to get the result plus one buffer day." **Mode:** chat

## Consolidated Summary Confirmation

- Problem: abnormal or overdue results slip through without follow-up (delayed diagnosis risk), and checking the results list by hand costs the coordinator too much time (Q1)
- User: only the care coordinator uses ResultLoop; results arrive from several labs at different times (Q2, Q10)
- Coordinator marks each worklist item No Action Needed (normal result), Booked (abnormal, clinician asked for a retest, patient told to rebook) or Contacted (abnormal, no retest, patient told the clinician's advice); calls to clinician and patient happen outside the app (notes, Q13)
- Success measures: share of abnormal results followed up before going overdue; number of missed follow-ups found; share of flagged items the coordinator agrees with; coordinator checking time (Q3, Q14)
- Targets: 100% of the missed follow-ups planted in the synthetic data found; coordinator agrees with at least 80% of flagged items; checking time from about 10 hours by hand to under 4 hours (Q4, Q14)
- Overdue rule: per test type, usual result time plus one buffer day, the same for every lab (Q16)
- Trigger: the two-week AI Pod Execution Challenge, and the patient-safety risk of missed follow-ups (Q5)
- Stakeholders: the coordinator (user) and the course instructors (final demo audience) (Q6, Q15)
- Decisions: you (SO/BA) decide scope and priority; the pod influences (Q7)
- Communication: a final demo to the instructors at the end of the two weeks (Q8)
- Out of the first version: clinical interpretation or treatment advice, real lab connections or real patient data, user accounts/roles/multiple clinics; the worklist shows the lab, not the clinic (Q9, Q12)
- Carried to Requirements Analysis: 8–10 test types with normal and abnormal values, turnaround days per type, a per-patient ledger, and priority weighting by test type, retest and delay (notes)

Does this all look correct before I generate the artifact?

- Looks correct
- Request changes

[Answer]: Looks correct
