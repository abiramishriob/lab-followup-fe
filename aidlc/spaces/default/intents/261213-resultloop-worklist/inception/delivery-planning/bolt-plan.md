# Bolt Plan — ResultLoop MVP

Inputs: `inception/units-generation/unit-of-work.md`, `unit-of-work-dependency.md`, `unit-of-work-story-map.md` (units), `inception/user-stories/stories.md` (stories), `inception/requirements-analysis/requirements.md` (requirements), `inception/refined-mockups/mockups.md` (mockups), `inception/practices-discovery/team-practices.md` (team-practices), and the answers in `delivery-planning-questions.md` (Q1–Q6, confirmed 2026-12-14).

A **Bolt** is one build pass over a piece of the work that ends in something that runs and can be shown. Here each Bolt pairs a back-end unit with the screens that use it (Q4), so it ends in something the coordinator can see. The **walking skeleton** is the thinnest slice that runs end to end; it comes first (team-practices).

Team: two people, one front end (FE) and one back end (BE), about 8 build days (Q1). Days below are planning targets, not deadlines.

## Sequence

| # | Bolt | Units | Days | Who |
|---|------|-------|------|-----|
| B1 | Walking skeleton | U1 | 1–2 | FE + BE |
| B2 | AWS demo environment (parallel) | U9 | 3 (½ day), finish by 4 | BE |
| B3 | Ranked worklist | U3 + U6 | 3–4 | BE: U3, FE: U6 |
| B4 | Full import | U2 + U5 | 5–6 | BE: U2, FE: U5 |
| B5 | Marking and ledger | U4 + U7 | 6–7 | BE: U4, FE: U7 |
| B6 | Demo data and acceptance | U8 | 7–8 | FE + BE |

Every order respects the unit dependency graph: U1 first; U3 and U9 need only U1; U2 needs only U1; U5 follows U2; U4 follows U3; U7 follows U4 and U6; U8 follows U5, U6, U7.

## B1 — Walking skeleton (U1) · **walking skeleton**

- **Stories:** US1.1–US1.4, US2.1.
- **Definition of Done:** both repos scaffolded with formatter, linter, tests and CI (80% coverage gate) green; the OpenAPI document declares the load, worklist, mark, undo, ledger and clear endpoints; a minimal upload control in the app sends a 5-row synthetic file to the back end, which stores it and returns the abnormal results; the page lists them; data survives a restart; one local command runs the whole path end to end and passes.
- **Confidence hypothesis:** front end, back end and storage connect locally, and both developers can build to one contract from day 3.
- **Expected demo:** load the 5-row file in the browser, see the 2 abnormal results listed, restart the back end, see them still there.
- **Real check:** the local end-to-end command (chosen when Construction starts).
- **Note:** the minimal upload control and the 5-row fixture belong to U1 (they are extended by U5 and U8 later), so the slice runs before any later unit.

## B2 — AWS demo environment (U9) · in parallel from day 3

- **Stories:** US6.3. First to cut (3rd) if time runs short.
- **Definition of Done:** merge to `main` deploys each repo to the `demo` environment over HTTPS through GitHub Actions with OIDC; builds tagged with the commit; smoke check passes; rollback steps written and tried once.
- **Confidence hypothesis:** the skeleton runs on AWS the same as locally, so demo day carries no deployment surprise.
- **Expected demo:** the skeleton's 5-row load works on the demo URL.

## B3 — Ranked worklist (U3 + U6)

- **Stories:** US3.1–US3.5 (with U6: US3.6 for the worklist and detail screens, US6.2 footer).
- **Definition of Done:** the 10-test catalogue, bands, both overdue clocks, score with parts, reason and next-step precedence and the clinician filter are implemented and unit-tested; the six worked scores in the mockups (24, 15, 13, 7, 3, 0) are tests and pass; the Open tab, two-line rows, band chips, Item detail with "Why this rank", tablet and phone layouts are built against the contract.
- **Confidence hypothesis:** the ranking rules give the order the coordinator expects on the mockup examples — this is the team's biggest worry (Q6), so it is tested first.
- **Expected demo:** load a file with the six mockup rows and see them in the order 24, 15, 13, 7, 3, 0 with the right reasons and next steps; open row 1 and read its breakdown.

## B4 — Full import (U2 + U5)

- **Stories:** US2.2–US2.4.
- **Definition of Done:** Clear existing (with confirmation) and Add on top; duplicates updated once; file contact attempts replaced on reload; all-or-nothing storing; refusals and limits; scan value formats and unit check; missing-information flags; load summary with rejected rows; S4 screen complete.
- **Confidence hypothesis:** messy files (the brief's known data issues) load without losing or double-counting anything.
- **Expected demo:** load a file with a row missing its patient ID, a scan in "BI-RADS 4" form and a glucose in mmol/L; read the summary; add the same file on top and see counts unchanged.

## B5 — Marking and ledger (U4 + U7)

- **Stories:** US4.1–US4.3, US5.1, US5.2.
- **Definition of Done:** four marks with one tap; closing marks move items to Done with the Undo snackbar; No response re-ranks (+2 on borderline, abnormal, overdue or missing-information items only); Done tab and ledger with Undo; the +2 rule tested in U4.
- **Confidence hypothesis:** the coordinator can work the whole list and correct mistakes without losing history.
- **Expected demo:** mark rows Booked, Contacted and No response, watch the list change, undo one, open the ledger.

## B6 — Demo data and acceptance (U8)

- **Stories:** US6.1, US6.4, US6.5.
- **Definition of Done:** generator writes 280–320 rows over 110–130 days with every known data issue and each UAT case planted, with a key; the 7 UAT tests run in CI and pass; the timed demo script is rehearsed in 15 minutes or less on the demo environment (or locally if B2 was cut).
- **Confidence hypothesis:** every planted missed follow-up is found, and the demo fits its time.
- **Expected demo:** the full demo script.

## Cut order if time runs short

Agreed in User Stories, each needing the person's sign-off: clinician filter (in B3), then ledger feeding the ranking (in B5), then AWS (B2; the demo runs locally).
