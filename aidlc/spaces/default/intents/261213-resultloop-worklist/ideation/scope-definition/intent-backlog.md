# Intent Backlog — ResultLoop MVP

Proto-units of work, built from the in-scope list in `scope-document.md`, the intent statement (`aidlc/spaces/default/intents/261213-resultloop-worklist/ideation/intent-capture/intent-statement.md`), the feasibility assessment (`aidlc/spaces/default/intents/261213-resultloop-worklist/ideation/feasibility/feasibility-assessment.md`) and the constraint register (`aidlc/spaces/default/intents/261213-resultloop-worklist/ideation/feasibility/constraint-register.md`). These are not final units; Units Generation in Inception decides those.

## Prioritisation method

MoSCoW sets in or out (everything below is Must unless marked). WSJF orders the Musts: Cost of Delay (user value + time criticality + risk reduction, each 1–10) divided by relative size (1–5). The order then follows your value-first choice (Q6), with the test-type rules first because everything depends on them (Q1).

## Backlog

| Order | Proto-unit | MoSCoW | Value | Time crit. | Risk red. | Size | WSJF | Depends on |
|-------|-----------|--------|-------|-----------|-----------|------|------|-----------|
| 1 | PU-1 Test-type rules: 8–10 types, normal/abnormal values, result time + 1 day, weight | Must | 8 | 10 | 8 | 2 | 13.0 | — |
| 2 | PU-2 Sample results file (small, enough to show the worklist) | Must | 6 | 9 | 6 | 1 | 21.0 | PU-1 |
| 3 | PU-3 Load file, flag missing information | Must | 7 | 8 | 6 | 2 | 10.5 | PU-2 |
| 4 | PU-4 Open-item detection (abnormal or overdue, no follow-up) | Must | 10 | 8 | 7 | 2 | 12.5 | PU-1, PU-3 |
| 5 | PU-5 Urgency ranking (test-type weight, retest, delay) | Must | 10 | 7 | 5 | 2 | 11.0 | PU-4 |
| 6 | PU-6 Reason and suggested next step per item | Must | 8 | 6 | 4 | 1 | 18.0 | PU-4 |
| 7 | PU-7 Worklist screen ranked by urgency, filter by clinician | Must | 9 | 7 | 4 | 3 | 6.7 | PU-5, PU-6 |
| 8 | PU-8 Mark No Action Needed / Booked / Contacted | Must | 9 | 6 | 3 | 2 | 9.0 | PU-7 |
| 9 | PU-9 Per-patient ledger, feeding the ranking | Must | 7 | 5 | 3 | 3 | 5.0 | PU-8, PU-5 |
| 10 | PU-10 Clear existing / add on top; data kept after closing | Must | 5 | 4 | 3 | 2 | 6.0 | PU-3, PU-9 |
| 11 | PU-11 Full synthetic dataset with known data issues and 7 UAT cases | Must | 7 | 5 | 8 | 2 | 10.0 | PU-1 |
| 12 | PU-12 AWS deployment | Must | 6 | 6 | 7 | 3 | 6.3 | PU-7 |
| 13 | PU-13 Demo script: timed walkthrough, planted cases checked | Must | 6 | 7 | 5 | 1 | 18.0 | PU-11, PU-12 |

Scores are my relative estimates, for ordering only. PU-2 and PU-6 score highest because they are small and unblock the visible worklist.

## Won't Have (this time)

- Clinical interpretation or treatment advice
- Contacting patients or clinicians from the app
- Real lab connections or real patient data
- User accounts, roles, multiple clinics; showing the clinic
- Success counts or dashboards inside the app

## Cut order if time runs short

Clinician filter (part of PU-7) → ledger feeding the ranking (part of PU-9) → AWS deployment (PU-12, demo locally). Each cut needs your sign-off.

## Assumptions & Open Questions

- [assumption] WSJF scores and sizes are my estimates; the pod should re-size during Delivery Planning.
- [assumption] The cut order is my proposal (see `scope-document.md`).
