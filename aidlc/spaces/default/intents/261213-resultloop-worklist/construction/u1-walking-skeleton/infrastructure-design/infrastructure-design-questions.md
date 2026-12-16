# Infrastructure Design Questions — U1 Walking skeleton (`u1-walking-skeleton`)

Inputs: `construction/u1-walking-skeleton/nfr-design/` (approved 2026-12-16), `construction/u1-walking-skeleton/nfr-requirements/tech-stack-decisions.md`, `construction/u1-walking-skeleton/functional-design/functional-spec.md`, `inception/units-generation/unit-of-work.md` (U1 and U9), `inception/delivery-planning/bolt-plan.md`, and team practices (Way of Working, Deployment). No domain-design `components.md` exists in this scope; the component topology comes from `nfr-design/logical-components.md`.

U1 runs locally (team practices: the skeleton runs locally, AWS follows after it is approved). U1 owns both repo scaffolds and CI on pull requests with the 80% coverage gate. U9 owns the AWS `demo` environment, the deploy workflows with OIDC, the smoke check and rollback. So these questions cover the local runtime, the pull-request pipeline, and what U1 hands to U9.

Write your choice after each `[Answer]:` tag (a letter, or your own words for X).

## Q1. [Back-end developer] When the AWS services are chosen

The team practices leave the AWS hosting to "an architecture decision for later stages". NFR Design handed one constraint forward: whatever database AWS uses must give the same exclusive replace as SQLite's `BEGIN IMMEDIATE`.

A. In U9's own Infrastructure Design. U1 records only the hand-over: one process, one SQLite file behind the storage module, the exclusive-replace constraint, the env vars, and `/health`.
B. Choose the AWS services now, in U1, so U9 only builds them.
X. Other (please specify)

[Answer]: A — **Mode:** chat

## Q2. [Both developers] How the apps run on a laptop

A. Native tools only: Node 22 with npm for the front end, Python 3.12 with uv for the back end. No containers in U1. U9 adds a container image if its hosting needs one.
B. Docker Compose running both apps.
C. Native tools for daily work, plus a back-end Dockerfile written now, so U9 starts from a tested image.
X. Other (please specify)

[Answer]: A — **Mode:** chat

## Q3. [Both developers] Shape of the pull-request workflow in each repo

A. One GitHub Actions workflow per repo on `pull_request` and on `push` to `main`, with one job running in order: locked install → lint → format check → type check (front end) → tests with the 80% coverage gate. Dependency caches for npm and uv. A red step fails the job and blocks the merge.
B. The same steps split into parallel jobs (lint, type check, tests) that must all pass.
X. Other (please specify)

[Answer]: A — **Mode:** chat

## Q4. [Both developers] Where the end-to-end check (`npm run verify`) runs in CI

It needs both repos, because it starts the back end from the sibling folder.

A. In the front-end repo's workflow on every front-end pull request: it checks out `lab-followup-be` at `main` beside it, installs both, and runs `npm run verify` with Playwright's Chromium. Back-end pull requests run only their own tests in U1.
B. In both repos: each checks out the other repo's `main` and runs `npm run verify`.
C. Locally only in U1. CI runs it from U9 onwards.
X. Other (please specify)

[Answer]: A — **Mode:** chat

## Q5. [Both developers] Secret scanning

A. A gitleaks step in both workflows on every pull request, failing the job on a finding. GitHub's own secret scanning and push protection are also switched on where the repo plan allows.
B. GitHub's own secret scanning only.
C. gitleaks only.
X. Other (please specify)

[Answer]: A — **Mode:** chat

## Q6. [Both developers] Keeping the OpenAPI contract and the front-end types in step

A. The back end commits its generated `openapi.json`. Its CI fails if the committed file differs from what the app generates. The front end generates its TypeScript types from that file in `../lab-followup-be` with an npm script and commits them. Its CI regenerates them from the back end's `main` and fails on a difference. The two-sided approval rule is set up later, in CI Pipeline.
B. No committed copies: the front end generates types from a running back end at build time.
X. Other (please specify)

[Answer]: A — **Mode:** chat

## Consolidated Summary Confirmation

- AWS services: chosen in U9's own Infrastructure Design; U1 records the hand-over (one process, one SQLite file behind the storage module, the exclusive-replace constraint, env vars, `/health`).
- Laptop runtime: native tools only, Node 22 with npm and Python 3.12 with uv; no containers in U1.
- Pull-request workflow: one GitHub Actions workflow per repo on pull requests and pushes to `main`, one job in order (locked install, lint, format check, type check, tests with the 80% coverage gate), npm and uv caches; a red step blocks the merge.
- End-to-end check in CI: in the front-end workflow on every front-end pull request, with `lab-followup-be` at `main` checked out beside it; back-end pull requests run their own tests.
- Secret scanning: gitleaks in both workflows on every pull request, plus GitHub secret scanning and push protection where the plan allows.
- Contract: the back end commits `openapi.json` and CI fails on drift; the front end commits types generated from it and CI regenerates them from the back end's `main` and fails on a difference; two-sided approval comes in CI Pipeline.

Does this all look correct before I generate the artifact?

- Looks correct
- Request changes

[Answer]: Looks correct
