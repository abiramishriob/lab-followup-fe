# Constraint Register — ResultLoop

Sources: the approved intent statement (`aidlc/spaces/default/intents/261213-resultloop-worklist/ideation/intent-capture/intent-statement.md`), the assignment brief (via the intent capture answers), and `feasibility-questions.md`.

## Technical

| ID | Constraint | Source |
|----|------------|--------|
| C-T1 | Front end in React, back end in Python FastAPI, hosted on AWS | Q5 |
| C-T2 | This repository (lab-followup-fe) holds the front end only; the back end lives in a separate repository | Q4 |
| C-T3 | No connection to a real lab system or any other system; results arrive by the coordinator loading a file | Q1, intent statement |
| C-T4 | The demo runs deployed on AWS, using the team's existing AWS account | Q9 |

## Data

| ID | Constraint | Source |
|----|------------|--------|
| C-D1 | Synthetic data only; no real patient names or identifiers | Q3, intent statement |
| C-D2 | The team creates the synthetic data, and it must include the brief's known data issues (different ranges by lab, follow-ups only in free text, repeat tests not taken, results reviewed with no action noted) and the seven UAT cases | Q2 |
| C-D3 | A result with missing information must be flagged, never assumed handled | Assignment brief (key constraint) |

## Product and Regulatory

| ID | Constraint | Source |
|----|------------|--------|
| C-P1 | The tool must not interpret a result clinically or recommend treatment; flagging a value against a set range is not interpretation | Intent statement, assignment brief |
| C-P2 | The coordinator and clinician keep final control over follow-up; the tool suggests, the coordinator decides and marks | Assignment brief, intent statement |
| C-P3 | The tool does not contact patients or clinicians; calls happen outside it | Intent statement (Q13 of intent capture) |
| C-P4 | No formal regulation applies to synthetic data; the demo must state the data is synthetic | Q3 |

## Organisational

| ID | Constraint | Source |
|----|------------|--------|
| C-O1 | Two weeks in total, including this planning work | Q6 |
| C-O2 | The rest of the pod builds from these documents, so they must be complete enough to build from without you in the room | Q6 |
| C-O3 | You (SO/BA) decide scope and priority | Intent statement / stakeholder map |
| C-O4 | Final demo to the course instructors at the end of the two weeks | Intent statement / stakeholder map |
| C-O5 | No known blockers | Q8 |

## Assumptions & Open Questions

None.
