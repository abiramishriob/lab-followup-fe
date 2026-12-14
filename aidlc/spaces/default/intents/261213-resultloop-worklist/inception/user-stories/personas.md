# Personas — ResultLoop

Source: `inception/requirements-analysis/requirements.md` §1, `ideation/intent-capture/intent-statement.md`, `user-stories-questions.md` Q1–Q2.

## P1 — Care Coordinator (primary, the only user)

| | |
|---|---|
| **Role** | Makes sure every abnormal or overdue test result leads to a patient contact or a next step |
| **Goals** | See at once which results still need something done and which to chase first; record what happened in one tap; never miss a follow-up |
| **Pain points** | Checking the results list by hand takes about 10 hours; results arrive from several labs at different times with different printed ranges; follow-ups recorded only in free text; repeat tests never taken; patients who don't answer |
| **Context** | Works on a laptop at the desk, a tablet or a phone on the move; calls clinicians and patients by phone or in person, outside the app; uses only synthetic data in this MVP |
| **What they need from ResultLoop** | A ranked worklist with a one-line reason and a suggested step per item, four marks (No Action Needed, Booked, Contacted, No response), Undo, and a ledger per patient |
| **What they never get** | Clinical interpretation or treatment advice |

## P2 — Pod Developer (builds the product; Setup stories only)

| | |
|---|---|
| **Role** | Front-end or back-end developer in the Team 11 pod |
| **Goals** | Start building on day one with repos, checks and the shared API contract in place, so every merge to `main` stays demoable |
| **Context** | Two weeks in total; trunk-based work with one reviewer per pull request; React + TypeScript front end, FastAPI back end in a separate repo |

## People outside the app (not personas)

- **Clinician:** reviews borderline and abnormal results and says retest or no retest. Appears in the app only as the ordering clinician on a result and in the clinician filter.
- **Patient:** told the clinician's advice or asked to rebook. Appears only as a synthetic patient ID, a made-up name and a ledger.

## Relationships and priority

P1 is the product's reason to exist; every coordinator story is written for P1. P2 exists so that the setup work the person asked for (Q2) is visible and planned; P2 stories come first in build order but carry no user-visible value on their own.
