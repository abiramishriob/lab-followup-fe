# Risk and Sequencing Rationale — ResultLoop MVP

Inputs: `bolt-plan.md`, `inception/units-generation/unit-of-work-dependency.md` (dependency graph), `inception/requirements-analysis/requirements.md`, `delivery-planning-questions.md` Q2, Q3, Q6, and team-practices (walking skeleton on).

A **Bolt** is one build pass over a piece of the work that ends in something that runs. The order is: the **walking skeleton** first (the thinnest end-to-end slice, required by team practices), then a mix of value and risk (Q2): the ranked worklist next for value, with AWS started in parallel for risk.

## Heuristic

**WSJF** (Weighted Shortest Job First, from Reinertsen's cost-of-delay work as used in SAFe) ranks each Bolt after the skeleton by (value + urgency + risk reduction) ÷ size (Q3). Scores are 1–10; size is in person-days.

| Bolt | Value | Urgency | Risk reduction | Total | Size | WSJF |
|------|-------|---------|----------------|-------|------|------|
| B2 AWS (U9) | 3 | 6 | 9 | 18 | 2 | **9.0** |
| B3 Ranked worklist (U3 + U6) | 10 | 8 | 8 | 26 | 4 | **6.5** |
| B6 Demo data and acceptance (U8) | 5 | 7 | 6 | 18 | 3 | **6.0** |
| B4 Full import (U2 + U5) | 6 | 5 | 5 | 16 | 3 | **5.3** |
| B5 Marking and ledger (U4 + U7) | 8 | 5 | 5 | 18 | 4 | **4.5** |

Scoring notes:
- **B3** carries the most value (the ranked list with reasons is the product) and the most worrying risk: the ranking rules being wrong or hard to test (Q6).
- **B2** is small and removes the demo-day deployment risk, so it scores highest; it runs in parallel with B3 rather than in front of it because only the back-end person can do it.
- **B6** scores above B4 and B5 but depends on all screens (U5, U6, U7), so the graph forces it last. This is the one place the order departs from the score.
- **B4** before **B5**: import is needed to show the brief's known data issues; marking is needed for the full demo. B4 is smaller, so it goes first.

## How the order meets the graph

Allowed by the dependency graph: U1 → (U3, U9, U2 in any order) → U6 after U3, U5 after U2, U4 after U3 → U7 after U4 and U6 → U8 last. The plan's order U1, U9 ∥ U3+U6, U2+U5, U4+U7, U8 is one valid path. No dependency is broken.

## Risks addressed by the order

| Risk | Where it is tackled | How |
|------|---------------------|-----|
| Ranking rules wrong or hard to test (top worry, Q6) | B3, days 3–4 | The six worked scores from the mockups become the first tests |
| Front end and back end drift apart | B1 | Contract skeleton agreed on day 1–2; every change approved by both |
| Demo environment fails on the day | B2, from day 3 | Deployed and smoke-checked a week before the demo; rollback rehearsed |
| Messy files lose or double-count data | B4 | Duplicate, reload and all-or-nothing behaviour tested |
| Running out of time | Throughout | Cut order agreed: clinician filter, then ledger in ranking, then AWS |

## Open risks carried into Construction

- Review findings accepted as risk in earlier stages (requirements R-01..R-08, stories R-01..R-09, mockups R-01..R-10, units R-01..R-05) are resolved during Functional Design of the owning unit where they still apply. The largest: U3/U4/U6 read data that U2 fills (units R-01); the plan puts U2 after U3, so U1's data model must hold those fields from the start.
- No component catalogue or contract design document (skipped at the person's request): the OpenAPI document from B1 is the only interface record.
