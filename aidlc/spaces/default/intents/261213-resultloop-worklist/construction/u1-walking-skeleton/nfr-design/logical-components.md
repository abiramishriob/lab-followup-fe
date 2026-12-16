# Logical Components — U1 Walking skeleton (`u1-walking-skeleton`)

Inputs: `construction/u1-walking-skeleton/nfr-requirements/` (all six documents), `construction/u1-walking-skeleton/functional-design/functional-spec.md` (functional-spec), and the answers in `nfr-design-questions.md` (Q1–Q7, confirmed 2026-12-16). No contract-design or domain-design stage ran in this scope, so the components below are derived from those inputs only.

## Component inventory

### Front end — repo `lab-followup-fe`

| Component | Responsibility | Talks to |
|-----------|----------------|----------|
| App shell | React Router with two routes, Load and Worklist (BR6.2); the footer "Synthetic data — not real patients" (BR6.1) | Pages |
| Load page | File picker, sends the file, shows the LoadReport or the plain error | API client |
| Worklist page | Fetches and shows the abnormal items as plain text (BR3.3), the empty-state sentences (BR3.4), and the error message while keeping the last list (BR6.3) | API client |
| API client | The only module that calls the back end. Uses `fetch` with an abort timer (load 30 s, worklist 10 s), maps every failure to one plain message, logs failures to the console with the `X-Request-ID` value when present. No automatic retry (Q5). Base URL from `VITE_API_BASE_URL`. | Back end over HTTP |
| Contract types | TypeScript types generated from the back end's OpenAPI document (openapi-typescript), snake_case unchanged (BR5.1) | Used by the API client and pages |

### Back end — repo `lab-followup-be` (three layers, Q1)

| Layer | Component | Responsibility |
|-------|-----------|----------------|
| App | App factory | Reads configuration from environment variables, sets up JSON logging, CORS allow-list, the request middleware, exception handlers, and checks the database at start-up |
| App | Request middleware | Makes a UUID4 `request_id` per request, returns it in `X-Request-ID`, logs one `request` event with the route template (Q6). It is also the catch-all for unexpected failures, inside CORS (reliability-design). |
| Routes | Health, Results, Worklist, Not-built routes | HTTP only: Pydantic request and response shapes, status codes. Not-built routes (clear, marks, ledger) answer 501 `{message: "Not implemented yet"}` (BR5.2). No SQL, no rules. |
| Service | Loader | Streams the request body through a streaming multipart parser under the 5 MB cap, with nothing written to disk (Q4, security-design). Parses CSV with the standard `csv` module, applies BR1.x (header, skipped rows, counts, 5,000-row cap), bands each row (BR2.x), hands the rows to storage in one call, logs the `load` event |
| Service | Banding rules | The team catalogue and the Abnormal limits (BR2.1–BR2.3); pure functions with no I/O |
| Service | Worklist reader | Asks storage for abnormal rows in the fixed order (BR3.1, BR3.2) and shapes WorklistItems |
| Storage | Storage module | The only code that touches SQL. Owns two SQLAlchemy engines on one file: a write engine whose transactions begin `IMMEDIATE`, and a read engine whose transactions begin deferred. It also owns their connection hooks (Q2), the table definitions, folder and table creation at start-up (Q7), `replace_all(rows)` on the write engine, and `read_abnormal()` and `any_results()` on the read engine. It turns database errors into `StorageError`. |

```mermaid
flowchart LR
  subgraph FE["Front end (browser)"]
    Shell["App shell"] --> LoadPage["Load page"]
    Shell --> WorklistPage["Worklist page"]
    LoadPage --> Client["API client"]
    WorklistPage --> Client
  end
  subgraph BE["Back end (1 Uvicorn worker)"]
    MW["Request middleware"] --> Routes["Routes"]
    Routes --> Loader["Loader service"]
    Routes --> Reader["Worklist reader"]
    Loader --> Banding["Banding rules"]
    Loader --> Storage["Storage module"]
    Reader --> Storage
  end
  Client -- "HTTP JSON" --> MW
  Storage --> DB[("SQLite file")]
```

Text fallback: the pages call one API client; it calls the back end over HTTP. Inside the back end, middleware wraps the routes. Routes call the loader or the worklist reader. The loader uses the banding rules. Both services reach the database file only through the storage module.

## Failure domains and blast radius

| Failure | Domain | Blast radius | Handling |
|---------|--------|--------------|----------|
| Back end down or slow | Back end process | Every page call | The API client shows the plain message and keeps the last list (reliability-design) |
| Bad upload | One request | That load only | Refused before storage; nothing changes (security-design) |
| Load fails mid-write | One transaction | That load only | Rolled back; earlier results unchanged (reliability-design) |
| Database file unusable | Back end process | Whole back end | Fails at start-up naming the path; never starts half-working |
| Front-end bug on one page | One route | That page | The other route still works; errors go to the console |

## Isolation and shared resources

- The **database file** is the one shared resource. Only the storage module opens it, and every write goes through one exclusive transaction (scalability-design).
- The **banding rules** are pure functions, so they are tested without a database or HTTP.
- **Configuration** is read once by the app factory and passed down. No layer reads environment variables on its own.
- The **contract** is the generated OpenAPI document. The front end's types are generated from it, never written by hand.

## Verification and CI (NFR7.1, NFR7.2, NFR7.3)

| ID | Design |
|----|--------|
| NFR7.1 | Coverage: Vitest with the v8 coverage provider and a `lines: 80` threshold in `vite.config.ts` (front end); `pytest --cov --cov-fail-under=80` (back end). Either run fails below the floor. |
| NFR7.2 | Each repo's checks run as package scripts that CI calls in order. Front end: `npm run lint`, `npm run format:check`, `npm run typecheck` (`tsc --noEmit`), `npm test`. Back end: `uv run ruff check`, `uv run ruff format --check`, `uv run pytest`. The GitHub Actions workflows that call them are built in CI Pipeline. |
| NFR7.3 | `npm run verify` runs Playwright with two `webServer` entries. The first is the back end, started from `../lab-followup-be` with `uv run uvicorn ... --workers 1 --no-access-log` and `RESULTLOOP_DB_PATH` set to a fresh temporary file. The second is the front end (Vite) with `VITE_API_BASE_URL` pointing at it. Each waits for its URL (`/health` for the back end), and Playwright stops both when the run ends. The test loads the committed 5-row synthetic file through the Load page and asserts the worklist shows exactly its 2 abnormal rows. |

The banding rules, the loader and the storage module are each testable alone. The storage module's busy timeout and database path are constructor settings, so tests use a temporary file and a short timeout.

## Handed to Infrastructure Design

- One process, one database file, outbound calls: none.
- The storage module is the seam where a managed database replaces the SQLite file. That engine must offer an equivalent exclusive replace (scalability-design).
