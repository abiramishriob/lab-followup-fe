# Team Allocation — ResultLoop MVP

Inputs: `bolt-plan.md`, `inception/units-generation/unit-of-work.md`, `delivery-planning-questions.md` Q1 and Q4, and the person's plan stated in Units Generation (one person on the whole front end, the back end by one person).

A **Bolt** is one build pass over a piece of the work that ends in something that runs. Team Formation was not part of this plan, so there are no formal **mobs** (a mob is a small group working on one Bolt together); the pod is two people, and AI-DLC's developer agent assists each of them during Construction.

## People

| Role | Owns | Units |
|------|------|-------|
| Front-end developer (FE) | `lab-followup-fe` (React + TypeScript, MUI) | U5, U6, U7; shares U1 and U8 |
| Back-end developer (BE) | back-end repo (FastAPI) | U2, U3, U4, U9; shares U1 and U8 |

Both own the OpenAPI contract jointly; any change needs the other's approval (team-practices). Each pull request is reviewed by the other person.

## Allocation by Bolt

| Bolt | Days | FE | BE | Assisted by |
|------|------|----|----|-------------|
| B1 Walking skeleton (U1) | 1–2 | FE scaffold, CI, app shell, minimal upload, bare list | BE scaffold, CI, contract skeleton, storage, minimal load and worklist endpoints | aidlc-developer-agent |
| B2 AWS (U9) | 3–4 | — | Deploy workflows, OIDC, smoke check, rollback (½ day start, finish alongside B3) | aidlc-developer-agent |
| B3 Ranked worklist (U3 + U6) | 3–4 | U6 screens against the contract | U3 rules and endpoints | aidlc-developer-agent |
| B4 Full import (U2 + U5) | 5–6 | U5 load screen | U2 import service | aidlc-developer-agent |
| B5 Marking and ledger (U4 + U7) | 6–7 | U7 screens | U4 service | aidlc-developer-agent |
| B6 Demo data and acceptance (U8) | 7–8 | UAT browser tests, demo script | Data generator, back-end UAT checks | aidlc-developer-agent |

## Load balance

| Person | Planned days | Note |
|--------|--------------|------|
| FE | ~8 | Front-end screens start against the contract before each back-end unit merges, then finish once it does |
| BE | ~8 | Heaviest on days 3–4 (U3 plus starting U9); U9 can slip to day 5 without blocking anyone |

The SO/BA (the person) owns the documents, answers questions during the build, and signs off any cut.
