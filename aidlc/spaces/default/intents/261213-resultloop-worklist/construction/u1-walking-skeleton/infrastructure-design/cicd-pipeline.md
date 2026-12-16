# CI/CD Pipeline — U1 Walking skeleton (`u1-walking-skeleton`)

Inputs: `construction/u1-walking-skeleton/nfr-design/logical-components.md` ("Verification and CI"), `security-design.md`, `observability-design.md`, `construction/u1-walking-skeleton/nfr-requirements/tech-stack-decisions.md` (NFR7.1–NFR7.3), team practices (Way of Working, Testing Posture, Deployment), and the answers in `infrastructure-design-questions.md` (Q1–Q6, confirmed 2026-12-16).

U1 builds **CI only**: checks on every pull request and every push to `main`, in both repos. Deployment (OIDC role, `demo` environment, commit-tagged builds, smoke check, rollback) is U9's. Branch protection and the two-sided contract approval are set up in CI Pipeline. This document names the checks they protect.

## Triggers

| Event | Repo | Runs |
|-------|------|------|
| `pull_request` to `main` | both | The repo's full workflow |
| `push` to `main` (after a squash-merge) | both | The same workflow, so `main` is proven green |
| `workflow_dispatch` | both | Manual re-run |

Concurrency: one run per branch (`concurrency: ci-${{ github.ref }}`). On pull requests a newer push cancels the older run. Runs on `main` are never cancelled, so every merge gets its own green-or-red result (`cancel-in-progress: ${{ github.event_name == 'pull_request' }}`).

## Secret scan step (both repos)

The gitleaks GitHub Action needs `pull-requests: read` and, on organisation repos, a licence key. So the workflows run the **gitleaks command-line tool** instead:

- A pinned release (version and SHA-256 checksum written in the workflow) is downloaded and its checksum verified.
- It runs `gitleaks git --redact --log-opts="<base>..<head>"` over the pull request's commits. On a push to `main`, it scans the pushed commits.
- It needs only `contents: read`, and the checkout uses `fetch-depth: 0` so the commit range exists.
- Any finding fails the step. `--redact` keeps the secret out of the log.

## Back-end workflow (`lab-followup-be/.github/workflows/ci.yml`)

One job on `ubuntu-latest` (Q3). Steps in order; any red step fails the job:

1. Check out, with full history for the secret scan.
2. **Secret scan:** the gitleaks command-line step above (Q5).
3. Install uv with caching keyed on `uv.lock`. Install Python 3.12 from `.python-version`.
4. **Locked install:** `uv sync --locked` (fails on an out-of-date lock file, NFR6.6).
5. **Lint:** `uv run ruff check`.
6. **Format check:** `uv run ruff format --check`.
7. **Contract drift:** a small script imports the app, writes `app.openapi()` to a temporary file and compares it with the committed `openapi.json`. A difference fails the step with "regenerate openapi.json and commit it" (Q6).
8. **Tests with coverage:** `uv run pytest --cov --cov-fail-under=80` (NFR7.1). Includes the concurrency, busy-timeout, cross-origin 500, log-privacy and timing tests (reliability-, observability-, performance-design).

## Front-end workflow (`lab-followup-fe/.github/workflows/ci.yml`)

One job on `ubuntu-latest` (Q3, Q4):

`actions/checkout` only writes inside the workspace. So this workflow checks out both repos side by side **inside** it, which keeps the same sibling layout developers have on their laptops:

```
$GITHUB_WORKSPACE/
  lab-followup-fe/   <- this repo (path: lab-followup-fe)
  lab-followup-be/   <- back end at main (path: lab-followup-be)
```

Every front-end step runs with `working-directory: lab-followup-fe`, so `../lab-followup-be` resolves exactly as it does locally.

1. Check out this repo into `lab-followup-fe/`, with `fetch-depth: 0` for the secret scan.
2. **Secret scan:** the gitleaks command-line step above, run in `lab-followup-fe/` (Q5).
3. Check out `lab-followup-be` at `main` into `lab-followup-be/`, authenticated with a **read-only deploy key**:
   - The public key is added to `lab-followup-be` as a deploy key without write access.
   - The private key is stored as the front-end repository secret `LAB_FOLLOWUP_BE_DEPLOY_KEY` and passed to `actions/checkout` as `ssh-key`.
   - This works whether the back-end repo is private or public. The workflow's own token can't read a second private repo.
   - The key is created once by a repo admin (an in-team setup task, like the OIDC role for U9) and is never written to a file.
4. Set up Node 22 from `lab-followup-fe/.nvmrc` with the npm cache keyed on `lab-followup-fe/package-lock.json`. Install uv, with the cache keyed on `lab-followup-be/uv.lock`, and Python 3.12 for the back end.
5. **Locked installs:** `npm ci` in `lab-followup-fe/`, and `uv sync --locked` in `lab-followup-be/`.
6. **Lint:** `npm run lint` (ESLint, including `react/no-danger`).
7. **Format check:** `npm run format:check` (Prettier).
8. **Contract types:** `npm run gen:api` regenerates the TypeScript types from `../lab-followup-be/openapi.json`, then `git diff --exit-code` on the generated file. A difference means the front end is behind the back end's `main` (Q6).
9. **Type check:** `npm run typecheck` (`tsc --noEmit`).
10. **Tests with coverage:** `npm test -- --coverage`, with the 80% lines threshold in `vite.config.ts` (NFR7.1).
11. **Browsers:** `npx playwright install --with-deps chromium`, cached by Playwright version.
12. **End-to-end:** `npm run verify` (NFR7.3). Its two Playwright `webServer` entries:

    | Entry | `cwd` | Command and environment | Ready when | Output |
    |-------|-------|-------------------------|------------|--------|
    | Back end | `../lab-followup-be` | `uv run uvicorn resultloop.main:app --workers 1 --no-access-log --log-config logging.json --port 8000`, with `RESULTLOOP_DB_PATH` set to a fresh temporary file and `RESULTLOOP_ALLOWED_ORIGINS=http://localhost:5173` | `http://localhost:8000/health` answers 200 (timeout 60 s) | `stdout: 'pipe'`, `stderr: 'pipe'`; a small reporter hook also writes the back end's lines to `test-results/backend.log` |
    | Front end | `.` | `npm run dev -- --port 5173 --strictPort`, with `VITE_API_BASE_URL=http://localhost:8000` | `http://localhost:5173` answers (timeout 60 s) | piped |

    `reuseExistingServer` is false in CI, so each run starts on its own empty database. It loads the 5-row synthetic file and expects exactly the 2 abnormal rows. This settles R-13 carried from NFR Design.
13. **On failure only:** upload `lab-followup-fe/playwright-report/` and `lab-followup-fe/test-results/` (traces and `backend.log`) as artefacts kept 7 days.

## Timed tests in CI

The performance budgets (NFR2.1, NFR2.2, NFR2.4) are local targets on a developer laptop. Shared CI runners are slower and noisier. So the timed tests read `RESULTLOOP_PERF_FACTOR`: unset (1) locally, and `3` in the CI workflow. A test asserts `elapsed < budget × factor`. CI still catches a large regression without failing on runner noise, and the local run keeps the real target.

## Stage → gate mapping

| Stage | Gate | Requirement |
|-------|------|-------------|
| Secret scan | Any finding fails | NFR6.4 |
| Locked install | Out-of-date lock file fails | NFR6.6 |
| Lint, format check, type check | Any error fails | NFR7.2 |
| Contract drift / contract types | Any difference fails | US1.4 (one shared contract) |
| Tests with coverage | A failing test, or under 80% lines, fails | NFR7.1, NFR7.2 |
| End-to-end | The 2 abnormal rows aren't listed | NFR7.3 |
| Merge | Requires every check above green plus one reviewer's approval (team practices) | Branch protection, configured in CI Pipeline |

## Ordering across the two repos

The front end tests against the back end's `main`, so a contract change lands in this order:

1. A back-end pull request changes the API and commits the new `openapi.json`. It merges once both sides agree; the approval rule comes in CI Pipeline.
2. A front-end pull request regenerates the types and adapts the pages. Its CI now passes against the new back-end `main`.

Because the contract only grows in U1–U7 (BR5.2), step 1 never breaks the front end's `main`. A removal or rename would need both pull requests ready together. That is a CI Pipeline concern.

**Until CI Pipeline turns on branch protection:**
- U1 commits a `CODEOWNERS` file in `lab-followup-be` naming both developers for `openapi.json`, so any pull request that changes the contract automatically asks the front-end developer for review.
- The working agreement from team practices applies: a contract change merges only after both sides agree.
- If a back-end merge still breaks the front end, front-end CI goes red at step 8 on the next pull request. It names the drift, and the fix is a front-end pull request that regenerates the types.

## Deployment, promotion and rollback

| Concern | U1 |
|---------|----|
| Deployment strategy | None. Nothing deploys in U1. U9 adds deploy-on-merge to `demo`. |
| Environment promotion | None. One future environment (`demo`), no production tier (team practices). |
| Rollback | For code: revert the squash-merge commit on `main` (one commit per pull request). Deployed-build rollback comes in U9. |
| Feature flags | None. Unbuilt endpoints answer 501 instead (BR5.2). |
| Artefacts | CI artefacts only, on failure. Commit-SHA-tagged builds come in U9. |

## Secrets management in CI

| Item | Handling |
|------|----------|
| Application secrets | None exist. Every env var above is a non-secret default. |
| Cross-repo checkout | A read-only deploy key on `lab-followup-be`. Its private half is the front-end repository secret `LAB_FOLLOWUP_BE_DEPLOY_KEY`, never in a file. It can read one repo and write none. |
| AWS credentials | None in U1. U9 uses GitHub's OIDC role, with no stored keys (team practices). |
| Workflow permissions | `permissions: contents: read` at the workflow level. No write scopes. |
| Third-party actions | Pinned to a full commit SHA (checkout, setup-node, setup-uv, upload-artifact). The gitleaks command-line tool is pinned by version and SHA-256 checksum. |
