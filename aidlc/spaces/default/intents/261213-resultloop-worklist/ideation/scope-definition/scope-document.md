# Scope Document — ResultLoop MVP

Inputs: `aidlc/spaces/default/intents/261213-resultloop-worklist/ideation/intent-capture/intent-statement.md` (intent-statement), `aidlc/spaces/default/intents/261213-resultloop-worklist/ideation/feasibility/feasibility-assessment.md` (feasibility-assessment), `aidlc/spaces/default/intents/261213-resultloop-worklist/ideation/feasibility/constraint-register.md` (constraint-register), and the answers in `scope-definition-questions.md`.

## Goal of this version

Give the care coordinator one ranked worklist of test results that still need a follow-up, with a reason and next step for each, so they spend less time checking results by hand and miss fewer follow-ups. The coordinator marks each item No Action Needed, Booked or Contacted. Shown in a two-week build and a final demo to the instructors.

## In Scope (Must-Have)

| # | Capability | Source |
|---|-----------|--------|
| 1 | Load a results file; flag rows with missing information, never assume them handled | Q1, constraint C-D3 |
| 2 | Choose "clear existing" or "add on top" when loading; data is kept after the app closes; clear wipes everything, including the ledger | Q4, Q8 |
| 3 | Test-type rules for 8–10 test types: normal and abnormal values, usual result time plus one buffer day (overdue after that), priority weight. Decided before building | Q1, intent capture Q16 |
| 4 | Open-item detection: abnormal or overdue results with no recorded follow-up | Q1, intent statement |
| 5 | Priority ranking by urgency: test-type weight, retest, delay, and the patient's ledger (for example repeated unanswered contacts push a patient up) | Q1, Q2, intent capture notes |
| 6 | A one-line reason and a suggested next step for each open item | Q1, brief |
| 7 | One worklist ranked by urgency, with filtering by ordering clinician | Q3 |
| 8 | Marking each item No Action Needed, Booked or Contacted | Q1, intent statement |
| 9 | Per-patient ledger of every marked item | Q2 |
| 10 | Synthetic data file with the brief's known data issues and its seven UAT cases | Q1, feasibility Q2 |
| 11 | Deployed on AWS for the demo | Q1, constraint C-T4 |
| 12 | Demo script: timed walkthrough of a fixed results file, with planted cases checked by hand | Q5 |

## Out of Scope (Won't Have this time)

| Item | Source |
|------|--------|
| Interpreting results clinically or recommending treatment | Intent statement, constraint C-P1 |
| Contacting patients or clinicians from the app | Intent statement, constraint C-P3 |
| Connecting to a real lab system, or real patient data | Intent statement, constraint C-T3, C-D1 |
| User accounts, roles, multiple clinics | Intent statement |
| Showing the clinic on the worklist (the lab is shown) | Intent statement |
| Success counts or dashboards inside the app | Q5 (demo script chosen instead) |

## Scope vs. Timeline Check

Every capability above is a must-have, inside two weeks that also cover this planning (constraint C-O1). The usual guide is that must-haves fill no more than 60% of the time available. This plan is above that, so it has no slack. The feasibility assessment already rates time as the top risk. If time runs short, cut in this order, each with your sign-off:

1. Clinician filtering (keep the urgency list)
2. The ledger feeding the ranking (keep the ledger as history only)
3. AWS deployment (demo locally instead)

## Value Stream

```mermaid
flowchart LR
  A[Lab results file] --> B[Load: clear or add on top]
  B --> C[Check against test-type rules]
  C --> D[Open items: abnormal or overdue, no follow-up]
  D --> E[Rank by urgency + ledger]
  E --> F[Worklist with reason and next step]
  F --> G[Coordinator calls clinician / patient outside the app]
  G --> H[Mark: No Action Needed / Booked / Contacted]
  H --> I[Per-patient ledger]
  I --> E
```

Text version: results file → load (clear or add on top) → check against test-type rules → open items → rank by urgency and ledger → worklist with reason and next step → coordinator calls outside the app → marks the item → ledger records it and feeds the next ranking.

## Sequencing

Value first (Q6): get the ranked worklist on screen with sample data, then marking, the ledger and deployment. The test-type rules come before any of it (Q1). The only deadline is the final demo at the end of the two weeks (Q7).

## Assumptions & Open Questions

- [assumption] The cut order under "Scope vs. Timeline Check" is my proposal; you have not chosen it yet. Change it at this gate if you want a different order.
- Open for Requirements Analysis: the 8–10 test types with their values, result times and weights; which range decides "abnormal" (the lab's own or the team's); how free-text follow-up notes are treated; how much the ledger moves a patient up.
