# Security Requirements — U1 Walking skeleton (`u1-walking-skeleton`)

Inputs: `construction/u1-walking-skeleton/functional-design/functional-spec.md` (functional-spec), `construction/u1-walking-skeleton/functional-design/rules.md` (rules), `inception/requirements-analysis/requirements.md` (requirements NFR4, NFR5, NFR6), project rules (synthetic data only; no clinical interpretation), and the answers in `nfr-requirements-questions.md` (Q1–Q7, confirmed 2026-12-16).

## Deployment shape

ResultLoop has one user (the care coordinator), uses synthetic data only, and has no sign-in (NFR6). U1 runs on a developer laptop. HTTPS and the AWS boundary come with U9 and Infrastructure Design. So the threats that matter here are hostile or broken input files, file text that runs as markup, secrets that leak into the repos, and real patient data creeping in.

## Requirements

| ID | Requirement | Applies to | Check |
|----|-------------|-----------|-------|
| NFR6.1 | The back end checks every upload itself, whatever the front end checked: size at most 5 MB and at most 5,000 data rows (BR1.6), reads as CSV text with a header holding `patient_id` (BR1.1). Anything else is refused and nothing stored changes. | Load endpoint | Back-end tests for an empty file, a binary file, a file with no header, and a file just over each limit |
| NFR6.2 | Reading stops once an upload passes 5 MB, so the back end never holds an unbounded file in memory. The uploaded file name is ignored and never used as a path. | Load endpoint | Back-end test with an oversized upload |
| NFR6.3 | Text from the file (names, notes, values) is shown as plain text, never as markup (BR3.3). The front end never inserts file text as HTML. | Worklist page | Component test with a value holding `<script>` and `<img onerror>` that renders as literal text |
| NFR6.4 | Neither repo holds a credential or key. The back-end address (front end), the database file location, the allowed browser origins and the log level come from environment variables with documented defaults for local use (AC1.1.3, AC1.2.3). | Both repos | Secret scan in CI (ci-pipeline); review |
| NFR6.5 | The back end answers browsers only from the configured front-end origins (cross-origin allow-list from an environment variable; local default: the front end's local address). No wildcard origin. | Back end | Back-end test that a request from another origin gets no allow header |
| NFR6.6 | Dependencies are pinned by lock files in both repos (npm lock file; uv lock file). CI installs exactly what is locked. | Both repos | CI install step fails on an out-of-date lock file |
| NFR6.7 | There is no sign-in, by decision (single user, synthetic data, NFR6). No endpoint claims to check a user. Endpoints that are not built yet answer 501 and change nothing (BR5.2). | Back end | Contract review |
| NFR4.1 | Only synthetic data is used: every sample file, test fixture and the end-to-end file holds made-up names and IDs (BR5.5). | Both repos | Review; fixtures are generated or hand-written as clearly fake |
| NFR4.2 | No patient name is written to any log, at any log level (BR5.4). | Back end | Back-end test that captures logs during a load and finds no names |
| NFR5.1 | The skeleton shows no clinical wording. The only judgement on screen is the band label "Abnormal" from the team catalogue (BR2.1), plus the fixed empty-state and error sentences from functional-spec. | Worklist page | Component test listing all on-screen strings |

## Threats considered

| Threat | Handling |
|--------|----------|
| Oversized or endless upload | NFR6.1, NFR6.2 |
| Malformed CSV, wrong encoding | Refused or read safely (BR1.1); exact encoding rules come with U2 |
| Markup or script inside file text | NFR6.3 |
| A spreadsheet formula inside file text (`=...`) | Shown as plain text. ResultLoop exports nothing, so there is no spreadsheet for it to run in. |
| Secrets in the repos | NFR6.4, plus the secret scan in CI |
| Another website calling the back end from a browser | NFR6.5 |
| Real patient data | NFR4.1, NFR4.2 |
| HTTPS, network exposure, cloud permissions | Out of U1. Infrastructure Design and U9 own them (NFR6 "HTTPS only on AWS"). |
