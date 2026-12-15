# Feasibility & Constraints — Questions

These build on the approved intent statement (`ideation/intent-capture/intent-statement.md`): a worklist for the care coordinator, synthetic data only, two-week MVP, final demo to the instructors.

## Q1. [Product owner] Does ResultLoop have to connect to any existing system?

The brief rules out connecting to a real lab system. This asks how the results list gets into the app instead.

A. No connections: the coordinator loads a results file (for example CSV or spreadsheet) into the app
B. The results are built into the app as fixed demo data; no loading step
C. Both: demo data built in, plus the option to load a file
D. Not yet defined
X. Other (please specify)

[Answer]: A

## Q2. [Product owner] Who provides the synthetic results data?

The brief says the data covers four months and includes known issues: different reference ranges by lab, follow-ups recorded only in free text, repeat tests ordered but not taken, and results reviewed with no action noted.

A. The course provides the dataset
B. The team creates it, including the known data issues and the UAT cases from the brief
C. Not yet defined
X. Other (please specify)

[Answer]: B. We can take that role of creating the testdata.

## Q3. [Compliance] What regulatory or privacy rules apply, given the data is synthetic?

A. None formally, but the data must contain no real patient names or identifiers, and the demo must say it is synthetic
B. Show health-data good practice anyway (for example access control and an audit trail), as if it were real patient data
C. Not applicable
X. Other (please specify)

[Answer]: A

## Q4. [Developer] How is the code organised? This folder is named lab-followup-fe.

The "fe" suggests a front end. Knowing whether there is a separate back end changes how much work fits into two weeks.

A. This repository is the front end only; a separate back-end repository exists or will be created
B. Front end and back end both live in this repository
C. A front-end-only app: data is loaded and processed in the browser, no back end
D. Not yet defined
X. Other (please specify)

[Answer]: A

## Q5. [Developer] Are there technology or skill constraints the team must work within?

This is about limits, not the final choice; the technology is chosen in Inception.

A. Yes, the team must use a particular language or framework (please name it)
B. No constraint: choose what fits best in Inception
C. Not yet defined
X. Other (please specify)

[Answer]: A - react for frontend, python fastAPI for backend and aws for cloud

## Q6. [Delivery] How does the two-week timeline split, and who builds it?

A. Two weeks in total, including this planning; the rest of the pod builds from these documents
B. Two weeks for building after this planning is done; the rest of the pod builds it
C. You build it yourself (with AI help) within the two weeks
D. Not yet defined
X. Other (please specify)

[Answer]: A

## Q7. [Operations] Where does ResultLoop run for the final demo?

A. Locally on a laptop
B. Hosted in the cloud (please name the provider or account, for example an AWS account)
C. Not yet defined
X. Other (please specify)

[Answer]: either A or B

## Q8. [Delivery] Is anything likely to block or slow the work?

A. Nothing known
B. Other course work competes for the pod's time
C. Not yet defined
X. Other (please specify)

[Answer]: A

## Q9. [Operations] Which is the commitment for the demo: local or AWS?

Q7 says "either A or B" and Q5 names AWS for cloud. The plan needs one firm target; the other can be a stretch goal. Deploying to AWS adds setup work inside the two weeks.

A. Must run locally for the demo; deploying to AWS is a stretch goal if time allows
B. Must be deployed to AWS for the demo, and the team already has an AWS account
C. Must be deployed to AWS for the demo, but there is no AWS account yet
X. Other (please specify)

[Answer]: B

## Consolidated Summary Confirmation

- No connections to other systems: the coordinator loads a results file (for example CSV or spreadsheet) into the app (Q1)
- The team creates the synthetic data, including the brief's known data issues and UAT cases (Q2)
- No formal regulation applies; the data has no real patient names or identifiers and the demo says it is synthetic (Q3)
- This repository (lab-followup-fe) is the front end only; a separate back-end repository exists or will be created (Q4)
- Required technology: React for the front end, Python FastAPI for the back end, AWS for the cloud (Q5)
- Two weeks in total including this planning; the rest of the pod builds from these documents (Q6)
- The demo runs deployed on AWS; the team already has an AWS account (Q7, Q9)
- No known blockers (Q8)

Does this all look correct before I generate the artifact?

- Looks correct
- Request changes

[Answer]: Looks correct
