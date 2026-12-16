# Tech Stack Decisions — U1 Walking skeleton (`u1-walking-skeleton`)

Inputs: `construction/u1-walking-skeleton/functional-design/functional-spec.md` (functional-spec), `construction/u1-walking-skeleton/functional-design/rules.md` (rules), `inception/requirements-analysis/requirements.md` (requirements NFR7, Constraints), `inception/practices-discovery/team-practices.md` (team-practices), and the answers in `nfr-requirements-questions.md` (Q1, Q4–Q7, confirmed 2026-12-16).

U1 sets up both repositories, so these choices hold for every later unit. Choices the team practices had already fixed are marked *team-practices*. The rest come from this stage's answers or are recommended here with their alternatives.

## Front end — repo `lab-followup-fe`

| Concern | Choice | Source |
|---------|--------|--------|
| Language and UI | TypeScript (strict) with React | team-practices |
| Build and dev server | Vite | Q4 |
| Runtime and packages | Node 22 LTS, pinned in the repo; npm with a committed lock file | Q4 |
| Routing (Load and Worklist pages, BR6.2) | React Router | recommended: the standard React router; alternative: a two-state switch with no URL routes, rejected because the final app has five screens with links between them |
| Calls to the back end | The browser's `fetch`, with an abort timer for the NFR2.3 limits, in one small API module | recommended: no extra library for two calls; alternative: a data-fetching library, which U6 may add when it needs caching |
| Contract types | TypeScript types generated from the back end's OpenAPI document (openapi-typescript), field names unchanged in snake_case (BR5.1) | recommended: keeps both sides on the one shared agreement (US1.4); alternative: hand-written types, rejected because they drift |
| Unit and component tests | Vitest with React Testing Library | team-practices |
| Browser tests and the end-to-end check | Playwright | team-practices, Q6 |
| Lint and format | ESLint and Prettier | team-practices |

## Back end — repo `lab-followup-be`

| Concern | Choice | Source |
|---------|--------|--------|
| Language and web framework | Python 3.12 with FastAPI, served by Uvicorn as a single worker process in U1 (NFR2.5) | team-practices, Q5 |
| Dependencies | uv with a committed lock file | Q5 |
| Storage | SQLite database file locally (Q1), reached only through one storage layer. The layer uses SQLAlchemy 2 Core (no ORM), so a managed database on AWS is a connection change. On SQLite it sets `journal_mode=DELETE`, `synchronous=FULL` and a 5 s busy timeout on every connection, and runs each replace in a `BEGIN IMMEDIATE` transaction (NFR3.1, NFR3.5). | Q1. SQLAlchemy is recommended; the alternative, the standard `sqlite3` module, was rejected because switching engines would mean rewriting every query. |
| Upload and CSV reading | FastAPI's multipart upload, read in chunks up to 5 MB; Python's standard `csv` module | recommended: the standard module handles quoted commas and line breaks (BR1.4) |
| Request and response shapes | Pydantic models, which FastAPI turns into the OpenAPI document | team-practices (the generated OpenAPI document is the contract) |
| Logging | Python's standard logging with a small JSON-lines formatter (Q7) | recommended: no extra dependency |
| Tests | pytest with pytest-cov; FastAPI's test client | team-practices |
| Lint and format | Ruff | team-practices |

## Configuration (environment variables)

| Variable | Side | Local default | Purpose |
|----------|------|---------------|---------|
| `VITE_API_BASE_URL` | front end | `http://localhost:8000` | Where the back end is (AC1.1.3) |
| `RESULTLOOP_DB_PATH` | back end | `./data/resultloop.db` (git-ignored) | Database file location |
| `RESULTLOOP_ALLOWED_ORIGINS` | back end | `http://localhost:5173` | Browser origins allowed (NFR6.5) |
| `RESULTLOOP_LOG_LEVEL` | back end | `info` | Log level (NFR9.7) |

## Testing and CI

| ID | Requirement | Source |
|----|-------------|--------|
| NFR7.1 | At least 80% line coverage in each repo, measured by Vitest coverage (front end) and pytest-cov (back end). Below the floor, the pull request does not merge. | NFR7, team-practices |
| NFR7.2 | Lint, format check, type check (TypeScript compiler) and tests run on every pull request in both repos with GitHub Actions. A red run blocks the merge. The workflow itself is built in CI Pipeline. | NFR7, team-practices |
| NFR7.3 | One command, `npm run verify` in the front-end repo, is the end-to-end check (Q6). It starts the back end from the sibling `lab-followup-be` folder and the front end, each on an empty temporary database. It loads a 5-row synthetic file with 2 abnormal results through the browser, checks the worklist lists exactly those 2, then stops both apps. The person authorises it as the Construction Verification Command. | AC2.1.3, team-practices |

## Not decided here

- AWS services for hosting the front end, the back end and the managed database: Infrastructure Design.
- The deploy workflow, environments and rollback: U9.
- NFR8 (deployment) has no requirement in U1: it runs locally only.
