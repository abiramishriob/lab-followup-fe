# Units of Work — ResultLoop MVP

Inputs: `inception/requirements-analysis/requirements.md` (requirements), `inception/user-stories/stories.md` (stories), `inception/refined-mockups/mockups.md` (mockups), `inception/refined-mockups/interaction-spec.md` (interaction-spec), `inception/practices-discovery/team-practices.md`, and the answers in `units-generation-questions.md` (Q1–Q4, F1; confirmed and plan approved 2026-12-14).

Domain Design was skipped at the person's request, so there is no component catalogue; units are drawn from the requirements, stories and screens.

## How the work is split

- **By repository** (Q1, F1): one person builds the whole front end; one or two people build the back end. Three units touch both repos because their nature is cross-cutting (the walking skeleton, demo data and acceptance tests, deployment).
- **Two deployables** (Q4): the React front end (static files, repo `lab-followup-fe`) and the FastAPI back end (one service with its storage, separate back-end repo; name to be recorded). Units add to these; none is deployed on its own.
- **One shared agreement**: the FastAPI-generated OpenAPI document in the back-end repo, owned jointly (team-practices). Every front-end unit reaches its back-end unit only through it.

## Units

| Unit ID | Directory | Name | Kind | Repo | Size |
|---------|-----------|------|------|------|------|
| U1 | u1-walking-skeleton | Walking skeleton | service | both | L |
| U2 | u2-import-service | Import service | service | back end | M |
| U3 | u3-worklist-rules | Worklist rules | library | back end | L |
| U4 | u4-marking-ledger-service | Marking and ledger service | service | back end | M |
| U5 | u5-load-screen | Load screen | ui | front end | S |
| U6 | u6-worklist-screens | Worklist and detail screens | ui | front end | L |
| U7 | u7-marking-ledger-screens | Marking, Done and ledger screens | ui | front end | M |
| U8 | u8-demo-data-acceptance | Demo data and acceptance | packaging | both | M |
| U9 | u9-aws-deployment | AWS deployment | packaging | both | M |

Size: S ≈ 1 person-day, M ≈ 2–3, L ≈ 3–4.

### U1 — Walking skeleton (`u1-walking-skeleton`)

- **Owns:** both repo scaffolds (React + TypeScript with Prettier, ESLint, Vitest, React Testing Library, Playwright; FastAPI with Ruff, pytest, pytest-cov), CI on pull requests with the 80% coverage gate, the first version of the OpenAPI contract (load, worklist, mark, undo, ledger, clear endpoints declared), storage that survives restart, and the thin path: upload a small CSV → store → return results that are abnormal by the catalogue → list them on a page.
- **Builds:** the app shell (header, footer "Synthetic data — not real patients", routing) and a bare worklist list.
- **Delivers:** the single local end-to-end verification command (team-practices Walking Skeleton).
- **Boundaries:** minimal catalogue banding only (enough to tell abnormal from not); full rules belong to U3; full load behaviour to U2 and U5.
- **Deployment:** contributes to both deployables; runs locally.
- **Notes:** the contract shape set here is the one U2–U7 extend; changes need both sides' approval.

### U2 — Import service (`u2-import-service`)

- **Owns:** the `POST` load endpoint's full behaviour: Clear existing vs Add on top, duplicate matching (patient ID, test type, date ordered, lab), all-or-nothing storing, file-seeded contact attempts replaced on reload, refusals (empty, not CSV, no header, size/row limits), rejected rows, the load summary counts, value parsing including scan formats and unit check, and missing-information flags.
- **Boundaries:** does not decide bands or scores (U3); stores what was read.
- **Deployment:** part of the back-end service.

### U3 — Worklist rules (`u3-worklist-rules`)

- **Owns:** the 10-test catalogue, band decision (catalogue only), open-item rules, both overdue clocks (limit = result time + 1 day, first overdue day = 1), the priority score with its parts, the reason text and next-step precedence (Q7 of refined mockups), stable ordering, the clinician filter on the worklist query, and the worklist and item-detail read endpoints.
- **Boundaries:** a library used by the back-end service; reads unanswered-call counts through an interface that U4 fills (zero until U4 is in).
- **Deployment:** embedded in the back-end service.

### U4 — Marking and ledger service (`u4-marking-ledger-service`)

- **Owns:** mark, undo and No response endpoints; closing marks; double-submit protection; the per-patient ledger (coordinator and file entries, newest first); unanswered-call counts fed into U3's score (+2 on borderline, abnormal, overdue or missing-information items only); the Done list endpoint.
- **Boundaries:** does not change band or reason rules.
- **Deployment:** part of the back-end service.

### U5 — Load screen (`u5-load-screen`)

- **Owns:** screen S4: file choice, Add on top / Clear existing, the Clear confirmation dialog, loading state, summary panel with rejected rows, refusal messages; front-end size check.
- **Deployment:** part of the front end.

### U6 — Worklist and detail screens (`u6-worklist-screens`)

- **Owns:** screen S1 Open tab (two-line rows, band chips, score, reason, next step, clinician filter, empty/loading/error states), phone cards and tablet layout, screen S2 Item detail with "Why this rank", the synthetic-data footer on every screen.
- **Boundaries:** the mark buttons are placed on rows here but their behaviour is U7's.
- **Deployment:** part of the front end.

### U7 — Marking, Done and ledger screens (`u7-marking-ledger-screens`)

- **Owns:** MarkButtons behaviour on rows and detail, the Undo snackbar, the S1b Done tab with Undo, screen S3 Patient ledger with Undo for coordinator No response entries, the "Not saved" error.
- **Deployment:** part of the front end.

### U8 — Demo data and acceptance (`u8-demo-data-acceptance`)

- **Owns:** the synthetic data generator and the fixed ~300-row file with its planted-row key; the 7 UAT tests (Playwright end to end, plus back-end checks where useful); the timed demo script.
- **Deployment:** none; files and tests in the repos.

### U9 — AWS deployment (`u9-aws-deployment`)

- **Owns:** GitHub Actions deploy workflows in both repos with OIDC, the `demo` environment on AWS (services chosen in a later design step), commit-tagged builds, the post-deploy smoke check, written and rehearsed rollback.
- **Deployment:** the environment itself.
- **Notes:** first to cut (3rd) per the stories; the demo falls back to local if cut.

## Screen ownership

| Screen / control (mockups) | Unit |
|---------------------------|------|
| Header, footer notice, routing | U1 (shell), U6 (final layout) |
| S1 Worklist Open tab, filter, rows, states | U6 |
| S1 phone cards, tablet layout | U6 |
| Mark buttons, Undo snackbar | U7 |
| S1b Done tab | U7 |
| S2 Item detail, Why this rank | U6 |
| S3 Patient ledger | U7 |
| S4 Load results, Clear dialog, summary, refusals | U5 |
