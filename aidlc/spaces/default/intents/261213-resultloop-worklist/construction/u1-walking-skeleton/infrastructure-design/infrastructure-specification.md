# Infrastructure Specification — U1 Walking skeleton (`u1-walking-skeleton`)

Inputs: `construction/u1-walking-skeleton/nfr-design/` (logical-components, performance-, security-, scalability-, reliability-, observability-design; approved 2026-12-16), `construction/u1-walking-skeleton/functional-design/functional-spec.md` (functional-spec), `inception/units-generation/unit-of-work.md` (U1, U9), team practices (Walking Skeleton, Deployment), and the answers in `infrastructure-design-questions.md` (Q1–Q6, confirmed 2026-12-16). No domain-design `components.md` exists in this scope; the component topology is `nfr-design/logical-components.md`.

U1 runs on developer laptops and in GitHub Actions only. It provisions no cloud resources. The AWS `demo` environment is U9's (Q1).

## Deployment

| Facet | Choice | Rationale |
|-------|--------|-----------|
| Compute model | Two local processes. **Back end:** `uv run uvicorn resultloop.main:app --workers 1 --no-access-log --log-config logging.json --port 8000`. **Front end:** `npm run dev` (Vite) on port 5173. No containers (Q2). | The team practices say the skeleton runs locally first. One worker matches NFR2.5. Native tools are the least setup for a two-week build. |
| Networking | Both apps on `localhost`. The browser at `http://localhost:5173` calls the back end at `http://localhost:8000`, which is cross-origin, so the CORS allow-list holds the Vite origin. Nothing listens beyond `localhost`. | security-design "Cross-origin access" |
| Storage | One SQLite file at `RESULTLOOP_DB_PATH` (default `./data/resultloop.db`, git-ignored; the folder is created at start-up). CI and the end-to-end check use a fresh temporary file per run. | reliability-design "Start-up check"; tests never share state |
| Environments | **Local:** each developer's laptop, with the two repos as sibling folders. **CI:** an ephemeral GitHub-hosted Ubuntu runner per workflow run. Front-end CI checks out both repos side by side inside the workspace, keeping the same sibling layout (cicd-pipeline). No cloud environment in U1. | Team practices: one AWS `demo` environment, built in U9 |
| IaC approach | None in U1; no cloud resources exist. The repos hold everything else as code: workflows, lock files, `.env.example`, `logging.json`. U9 chooses its IaC with its services. | Q1 |
| Resource sizing | Laptop: well under 1 vCPU and 300 MB RAM for both apps at 5,000 rows. CI runner: the standard GitHub-hosted size. | scalability-design "Data volume" |
| Toolchain pins | Node 22 LTS in `.nvmrc` and `engines`. Python 3.12 in `.python-version` and `requires-python`. `package-lock.json` and `uv.lock` committed. | tech-stack-decisions; NFR6.6 |

### Configuration

| Variable | Repo | Local default | CI and end-to-end value |
|----------|------|---------------|-------------------------|
| `VITE_API_BASE_URL` | front end | `http://localhost:8000` | `http://localhost:8000` |
| `RESULTLOOP_DB_PATH` | back end | `./data/resultloop.db` | A per-run temporary file |
| `RESULTLOOP_ALLOWED_ORIGINS` | back end | `http://localhost:5173` | `http://localhost:5173` |
| `RESULTLOOP_LOG_LEVEL` | back end | `info` | `info` |

No variable holds a secret. Each repo commits `.env.example`; `.env` is git-ignored (NFR6.4).

## Infrastructure Services

| Service | Role | Configuration | Notes |
|---------|------|---------------|-------|
| SQLite (Python's bundled `sqlite3`) | database | One file. Two SQLAlchemy engines (write: `BEGIN IMMEDIATE`; read: `BEGIN`). `journal_mode=DELETE`, `synchronous=FULL`, `busy_timeout=5000`. | reliability-design. Embedded, nothing to run. |
| Uvicorn | application server | One worker, access log off, JSON log config | NFR2.5, observability-design |
| Vite dev server | static and dev server | Port 5173. `vite build` output is the deployable U9 hosts. | performance-design |
| GitHub Actions | CI runner | Ubuntu latest, Node 22, Python 3.12, uv, Playwright Chromium | cicd-pipeline.md |
| Cache | — | None | performance-design "Caching" |
| Queue, search, CDN, DNS, load balancer | — | None in U1 | U9 decides any it needs |

## Shared Infrastructure

U1 is the first unit, and later units extend the same two apps rather than adding new resources. The table records what U1 creates that later units share.

| Shared Resource | Owner Unit | Consumer Units | Access Boundary |
|-----------------|------------|----------------|-----------------|
| SQLite database file and its tables | U1 (storage module) | U2, U3, U4, U5 | Only through the back end's storage module. No other process opens the file. |
| OpenAPI contract (`openapi.json` in `lab-followup-be`) | U1, jointly with front-end and back-end developers | U2–U8, front end | Changed only by back-end code. Committed and drift-checked in CI (Q6). `CODEOWNERS` names both developers for it from U1. Required two-sided approval comes in CI Pipeline. |
| Pull-request workflows in both repos | U1 | All units | Edited by pull request like any other file |
| Read-only deploy key for `lab-followup-be` (secret `LAB_FOLLOWUP_BE_DEPLOY_KEY` in the front-end repo) | U1 | Front-end CI | Reads one repo and writes none. Created once by a repo admin. |

## Hand-over to U9 (AWS `demo` environment)

| Item | What U9 receives from U1 |
|------|--------------------------|
| Back-end process | One process, one worker, configured only by the four env vars above. `GET /health` answers 200 `{status: "ok"}` with no database call. |
| Front-end build | `npm run build` produces static files. `VITE_API_BASE_URL` is set at build time. |
| Database | SQLite behind the storage module. A managed database must give an exclusive replace equivalent to `BEGIN IMMEDIATE` (scalability-design). Or keep SQLite on durable storage with one instance. |
| Origins | `RESULTLOOP_ALLOWED_ORIGINS` must hold the demo front end's HTTPS origin |
| Logs | JSON lines on standard output, ready for any log collector |
| HTTPS, IAM, OIDC role, smoke check, rollback | Not started in U1 (security-requirements "out of U1") |
