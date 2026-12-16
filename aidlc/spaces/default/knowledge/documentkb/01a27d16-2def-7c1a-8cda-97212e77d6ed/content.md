AI Pod Execution Challenge
ResultLoop
Test Result Follow-Up Tracking
Help a clinic's care coordinator find test results that need action and have not yet been followed up.
Primary user
Care coordinator
Format
Two-week MVP
Data
Synthetic only
Overview Data Challenge Validate
Overview
Scenario
A clinic orders blood tests, scans, and screening tests every day. Most come back normal, but some are outside the expected range and need a call, a repeat test, or a referral. Results arrive from several labs at different times.
The coordinator checks a long results list and compares it with the patient's notes to see whether a follow-up has happened. An abnormal result that is not followed up can mean a delayed diagnosis, and chasing every result is not practical.
Primary userA care coordinator responsible for making sure abnormal test results lead to a patient contact or next step.
Example situation
Five results arrive on Thursday. One is a clearly normal cholesterol test, one is a slightly raised blood sugar with no follow-up booked, one is an abnormal result from last week where the patient has not yet been contacted, and one is a repeat test the patient never took. The coordinator must decide which to chase first.
Data
Information available to the team
Assume the following synthetic results data are available, covering the last four months:
Test results with test type, value, and the lab's reference range
Date ordered, date resulted, and date reviewed by the clinician
Follow-up actions recorded: call, repeat test, referral, appointment
Patient contact attempts and outcomes
Clinic rules on how soon each test type must be followed up
Ordering clinician and urgency note, where given
Known data issues
The dataset contains results with different reference ranges by lab, follow-up actions recorded only in free text, repeat tests that were ordered but not taken, and results reviewed by a clinician with no action noted.
Challenge
Challenge
Create a two-week MVP that helps the coordinator turn a results list into a prioritized follow-up worklist.
These features define the expected depth of the MVP:
Open-loop detectionFind abnormal or overdue results where no follow-up action has been recorded within the clinic's time limit.
Priority rankingRank open items by how far outside the range the result is, test type, and time since result.
Reasons and next stepsShow a one-line reason and a suggested step for each item, such as call patient, rebook test, or ask clinician.
Team decisions
The brief deliberately leaves these open. There's no single correct answer; the team makes and justifies its own call on each one, and that choice will shape the solution.
How should results near the edge of the normal range be handled?
How long should a result wait before it is treated as overdue?
How should a missing follow-up note be distinguished from no follow-up needed?
How should the coordinator see the worklist by clinician or by urgency?
Expected MVP outcome
The coordinator should be able to load the results list and see a ranked worklist of open items with a reason and suggested next step for each, and be able to mark each item as contacted, booked, or no action needed.
Out of scope
The MVP does not need to interpret results clinically, contact patients, or connect to the lab system.
Validate
UAT scenarios
The solution should be testable against cases such as:
A clearly normal result with no follow-up needed
An abnormal result with no recorded action
A borderline result near the edge of the range
A repeat test ordered but not taken
A result reviewed by a clinician with no note
Results from two labs with different ranges
A patient who has been contacted twice without response
Success measures
Teams set targets and show evidence for measures such as:
Share of abnormal results with a recorded follow-up inside the time limit
Number of missed follow-ups found by the tool
Time the coordinator spends checking the results list
Share of flagged items the coordinator agrees with
Coordinator confidence in the reasons
Key constraints
The MVP must work with synthetic results data only.
The tool must not interpret a result clinically or recommend treatment.
A result with missing information must be flagged, never assumed to be handled.
The coordinator and clinician retain final control over follow-up.
Participant challenge brief | ResultLoop