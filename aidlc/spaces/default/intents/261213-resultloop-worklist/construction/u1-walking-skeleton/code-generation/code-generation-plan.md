# Code Generation Plan — U1 Walking skeleton (`u1-walking-skeleton`)

## Summary

- Builds: both repo scaffolds; a FastAPI back end (health, load, worklist, four 501 routes, SQLite storage, JSON logs) and a React app (shell, Load and Worklist pages); CI workflows; the `npm run verify` end-to-end check
- Touches: `../lab-followup-be/` (new `src/resultloop/`, `tests/`, `pyproject.toml`, `openapi.json`, `.github/`; adds `data/` to `.gitignore`) and this repo (new `src/`, `e2e/`, `package.json`, Vite/ESLint/Prettier/Playwright config, `.github/`; adds three lines to `.gitignore`)
- Tests: about 75 back-end pytest tests across 11 files, about 30 front-end Vitest/RTL tests across 6 files, 2 Playwright specs (the end-to-end check and the 3-width layout check)

Inputs: `functional-design/` (functional-spec, rules, entities), `nfr-requirements/`, `nfr-design/`, `infrastructure-design/` for this Unit, `inception/units-generation/unit-of-work.md` (U1), `inception/user-stories/stories.md` (US1.1–US1.4, US2.1), `inception/requirements-analysis/requirements.md`. Testing Contract: test-after, Standard strategy, mvp floor (80% lines per repo, CI before merge).

Repos and paths. **FE** = this repo (`lab-followup-fe`, the workspace root). **BE** = `../lab-followup-be` (recorded for review as `lab-followup-be@checkout`). Every path below starts with `FE:` or `BE:`.

## Carried-in decisions (from earlier gates)

| From | Item | Where in this plan |
|------|------|--------------------|
| NFR Requirements R-06 | Storage issues `BEGIN IMMEDIATE` via SQLAlchemy event hooks; the test asserts the second load waits | Steps 5–6 |
| NFR Design R-10 | Oversize-upload test drives the ASGI app with a counting `receive` (the test client buffers the whole body) | Step 8 |
| NFR Design R-11 | Past the cap, the back end reads and discards the rest of the body up to a 50 MB ceiling, then answers 413 so the browser sees the message. Over 50 MB it closes the connection. The front end also checks size before uploading and shows the size message itself (the person's instruction). | Steps 7, 13 |
| NFR Design R-13 | `verify` back end starts with `--log-config logging.json` and `RESULTLOOP_ALLOWED_ORIGINS=http://localhost:5173` | Step 16 |
| Infra Design point 1 | `main` pushes use a concurrency group keyed on `github.sha`, so no merge run is cancelled | Steps 11, 17 |
| Infra Design point 2 | gitleaks range: `pull_request.base.sha..pull_request.head.sha`; on push `event.before..github.sha`, full scan when `before` is all zeros | Steps 11, 17 |
| Infra Design point 3 | Front-end CI runs on same-repo pull requests only (forks and Dependabot get no secrets); the deploy key is created by a repo admin before the first front-end CI run | Step 17 |
| Infra Design point 4 | The back-end `webServer` output is captured with `tee` into `FE:e2e-logs/backend.log` (outside `test-results/`) and uploaded on failure | Steps 16, 17 |
| Functional Design BR1.6 | Both 413 refusals (over 5 MB, over 5,000 rows) answer with the rule's own sentence "Files are limited to 5 MB and 5,000 rows". It replaces the two sentences drafted in security-design, because the approved business rule names this text. | Step 7 |

## Changes to files that were already here

The work cannot be built cleanly without these, so they're named here:

- `FE:.gitignore` adds `!.env.example`, because its existing `.env.*` line would ignore the committed example file. It also adds `test-results/`, `playwright-report/` and `e2e-logs/`.
- `BE:.gitignore` adds `data/`, for the local database folder (NFR6.4, infrastructure-specification).
- `README.md` in both repos stays as it is. How to run the apps goes in `code-summary.md`.

## Data model

Table `results` (BE storage, the only stored entity, `entities.md` Result):

| Column | Type | Asked for by |
|--------|------|--------------|
| `result_id` | TEXT primary key (UUID4 string) | entities Result.result_id |
| `row_number` | INTEGER not null | entities Result.row_number; BR3.2 |
| `patient_id`, `patient_name`, `test_type`, `value`, `unit`, `lab_range`, `lab`, `ordering_clinician`, `date_ordered`, `date_resulted`, `date_reviewed`, `followup_action`, `followup_note`, `urgency_note`, `contact_attempts`, `contact_outcome` | TEXT (`patient_id` not null; the rest nullable) | entities Result (the 16 template columns); BR1.4 |
| `band` | TEXT not null, one of `Abnormal`, `NotAbnormal`, `Unbanded` | entities Result.band; BR2.1–BR2.3 |
| Index `ix_results_worklist (band, date_resulted, patient_id, test_type, row_number)` | index | performance-design "Ordering index"; BR3.2 |

Nothing else is stored. Mark and LedgerEntry exist only as contract shapes (BR5.2).

## Steps

### Back end (`BE:`)

- [x] **Step 1 — Project structure and production configuration skeleton** (US1.2; NFR6.4, NFR6.6, NFR9.7)
  - `BE:pyproject.toml` (Python ≥3.12; dependencies `fastapi`, `uvicorn`, `sqlalchemy>=2`, `python-multipart`; dev group `pytest`, `pytest-cov`, `ruff`, `httpx`; Ruff config; pytest config with `pythonpath=src`).
  - `BE:uv.lock` from `uv lock`, and `BE:.python-version` (3.12).
  - `BE:src/resultloop/__init__.py`.
  - `BE:src/resultloop/config.py`: `Settings` read once from `RESULTLOOP_DB_PATH`, `RESULTLOOP_ALLOWED_ORIGINS` and `RESULTLOOP_LOG_LEVEL`, with the documented defaults. A `*` origin is refused.
  - `BE:.env.example` and `BE:logging.json` (the JSON formatter for the `uvicorn` and `uvicorn.error` loggers).
  - `BE:.gitignore` gains `data/`.
- [x] **Step 2 — Bootstrap the test runner and record the unit command** (Testing Contract)
  - `BE:tests/conftest.py` with fixtures: temporary database path, `create_app(settings)` factory, and a synthetic CSV builder (fake names like "Test Patient A", IDs `SYN-0001`; BR5.5).
  - A smoke test `BE:tests/test_config.py`: defaults, env overrides, wildcard refused (5 tests).
  - Run the exact command from `unit-test-instructions.md`.
- [x] **Step 3 — Data model: implement** (BR1.4, BR2.x, BR3.2, BR4.1)
  - `BE:src/resultloop/storage/tables.py`: SQLAlchemy Core `results` table and index, exactly as in "Data model".
  - `BE:src/resultloop/storage/engine.py`: `make_engine(url, begin_sql, busy_ms)` with the `connect` hook (`isolation_level=None`, `journal_mode=DELETE`, `synchronous=FULL`, `busy_timeout`, `foreign_keys=ON`) and the `begin` hook. Plus `open_storage(path, busy_ms=5000)`, which creates the parent folder, builds the write engine (`BEGIN IMMEDIATE`) and the read engine (`BEGIN`), creates missing tables, and runs a write-probe that raises a clear start-up error naming the path (reliability-design).
- [x] **Step 4 — Data model: write and run its tests** (NFR3.1, NFR3.5 setup)
  - `BE:tests/test_storage_engine.py`, 7 tests:
    1. pragmas set on every new connection (journal_mode, synchronous, busy_timeout)
    2. the write engine issues `BEGIN IMMEDIATE`
    3. the read engine issues `BEGIN` (statement listener)
    4. tables and index created
    5. idempotent create
    6. folder created when missing
    7. unwritable path fails start-up naming the path
- [x] **Step 5 — Repository / data access: implement** (BR1.2, BR3.1, BR3.2, BR4.1, BR4.2; R-06)
  - `BE:src/resultloop/storage/repository.py`:
    - `replace_all(rows)` deletes and bulk-inserts in one write-engine transaction, with a test hook that can pause after `BEGIN`.
    - `read_abnormal()` returns rows ordered by `date_resulted, patient_id, test_type, row_number`.
    - `count_results()` is a `COUNT(*)`, for `results_stored`. It replaces the `EXISTS` check in performance-design, because the contract returns the count itself.
    - `read_view()` runs both reads in one read transaction.
    - Every SQLAlchemy or `sqlite3` error is turned into `StorageError` (defined in `BE:src/resultloop/errors.py`).
- [x] **Step 6 — Repository / data access: write and run its tests** (NFR3.1, NFR3.2, NFR3.5, NFR10.1; R-06)
  - `BE:tests/test_repository.py`, 9 tests:
    1. replace stores exactly the new rows
    2. a second replace removes the first load's rows
    3. a failure mid-insert rolls back and leaves earlier rows
    4. order is total and stable
    5. `count_results` on empty and loaded stores
    6. data survives disposing both engines and reopening (restart)
    7. a read after a load issues a plain `BEGIN`
    8. **second load waits:** two threads, the first paused after `BEGIN IMMEDIATE`; the second is still alive after 1 s with no exception, then both finish and the second file's rows are stored
    9. **busy timeout:** with `busy_ms=200` and the lock held by a raw connection, `replace_all` raises `StorageError` and the data is unchanged
- [x] **Step 7 — Business logic: implement** (BR1.1, BR1.3–BR1.6, BR2.1–BR2.3, BR3.1; NFR6.1, NFR6.2; R-11)
  - `BE:src/resultloop/service/banding.py`: the 10-entry catalogue (unit, value kind, Abnormal limits from BR2.1) and `band(row)`, following the BR2.2 bandable checks (case- and space-insensitive test type and unit; ISO `date_resulted`; plain decimals; mammogram whole number 1–5; CT category). Returns `Abnormal`, `NotAbnormal` or `Unbanded`.
  - `BE:src/resultloop/service/upload_reader.py`: reads an ASGI body stream into `python-multipart`'s streaming `MultipartParser`. The whole-body cap is 5 MB + 64 KB and the file-part cap is 5 MB, both raising `LoadRefused(413, "Files are limited to 5 MB and 5,000 rows")`. Before raising, it drains and discards the rest of the body up to a 50 MB ceiling (R-11). It requires exactly one `file` part (400 "Choose a CSV file to load."). Nothing is written to disk.
  - `BE:src/resultloop/service/loader.py`:
    1. Strict UTF-8 decode (400 "The file could not be read as CSV text.").
    2. `csv` parsing with `csv.Error` caught (same 400).
    3. A `patient_id` header is required (400 "The file has no patient_id column.").
    4. More than 5,000 data rows refused (413, BR1.6 sentence).
    5. Rows with a blank `patient_id` are skipped and counted.
    6. Text is kept exactly as read, and each kept row gets a `row_number` (header = 1) and a band.
    7. It calls `replace_all` and returns the LoadReport.
    8. It logs the `load` event with `outcome` stored, refused or failed.
  - `BE:src/resultloop/service/worklist.py`: shapes WorklistItems from `read_abnormal()`, plus `results_stored` from `count_results()`. Both run in one read transaction, and the contract requires the count (functional-spec section 2).
- [x] **Step 8 — Business logic: write and run its tests** (BR1.x, BR2.x; NFR6.1, NFR6.2; R-10)
  - `BE:tests/test_banding.py`, 14 tests: every catalogue type at and around its edges (inclusive as written), unknown type, unit mismatch, blank date (pending), unreadable value, mammogram 4/5 versus 3, CT Suspicious versus No finding, case and space insensitivity, lab range ignored.
  - `BE:tests/test_upload_reader.py`, 6 tests:
    1. a normal small multipart body
    2. no file part
    3. **counting-receive oversize test:** drives the ASGI app with a hand-written `receive` that yields 64 KB chunks forever, counts calls, and asserts a 413 after roughly the cap plus drain, never an endless read (R-10)
    4. body just under the cap accepted
    5. over the 50 MB ceiling closes without reading further
    6. nothing written to the temporary folder
  - `BE:tests/test_loader.py`, 8 tests:
    1. 5-row fixture gives 2 Abnormal rows
    2. blank `patient_id` rows skipped and counted
    3. quoted commas, quotes and line breaks kept unchanged
    4. rows_read = stored + skipped
    5. no header
    6. non-UTF-8 bytes
    7. a `csv.Error` field
    8. 5,001 rows refused with nothing stored
- [x] **Step 9 — API / endpoint: implement** (US1.2, US1.4; BR5.1–BR5.6; NFR6.5, NFR6.7, NFR9.1–NFR9.7)
  - `BE:src/resultloop/logging_setup.py`: JSON-lines formatter with the field allow-list.
  - `BE:src/resultloop/middleware.py`:
    - `request_id` (UUID4, incoming header ignored) and the `X-Request-ID` response header.
    - The `request` event logged with the route template (`unmatched` for 404), at debug level for `/health`.
    - A catch-all `try/except` that answers 500 with the route's sentence.
  - `BE:src/resultloop/errors.py`: `LoadRefused`, `StorageError`, the sentences table, and handlers for them, for Starlette `HTTPException` (404 "Not found.", 405 "Method not allowed.") and for request validation (400).
  - `BE:src/resultloop/api/schemas.py`: Pydantic models with snake_case fields: `Health`, `LoadReport`, `WorklistItem`, `WorklistResponse`, `ErrorBody`, `MarkRequest`, `Mark`, `LedgerEntry`, `LedgerResponse`, `ClearResponse`, `UndoResponse`.
  - `BE:src/resultloop/api/routes.py`:
    - `GET /health`, `POST /results/load` (raw `Request`, multipart body declared through `openapi_extra`), `GET /worklist`.
    - `POST /results/clear`, `POST /marks`, `DELETE /marks/{mark_id}`, `GET /patients/{patient_id}/ledger`: each answers 501 "Not implemented yet", takes no validated parameters, and declares its final request and response shapes in OpenAPI.
  - `BE:src/resultloop/main.py`: `create_app(settings)` adds the middleware with CORS last (outermost), sets `nosniff`, opens storage at start-up and logs a `startup` event; module-level `app`.
  - `BE:scripts/export_openapi.py` writes `BE:openapi.json`, which is committed.
- [x] **Step 10 — API / endpoint: write and run its tests** (AC1.2.1, AC1.2.2, AC1.4.1, AC2.1.1, AC2.1.2; NFR3.3, NFR6.3–NFR6.5, NFR9.x; perf NFR2.1, NFR2.2, NFR2.4)
  - `BE:tests/test_api_load.py`, 7 tests:
    1. 200 LoadReport for the 5-row fixture
    2. replace on a second load
    3. 400 for no header
    4. 413 sentence
    5. storage failure gives the 500 load sentence with data unchanged
    6. busy-timeout load gives the 500 load sentence
    7. no file part
  - `BE:tests/test_api_worklist.py`, 6 tests:
    1. empty store: `items` [] and `results_stored` 0
    2. only Abnormal rows listed
    3. order
    4. text returned unchanged (`<script>` stays a string)
    5. survives an app restart on the same file (AC2.1.2)
    6. snake_case fields
  - `BE:tests/test_api_not_built.py`, 4 tests: each of the four routes answers 501 "Not implemented yet", including `POST /marks` with a body.
  - `BE:tests/test_api_errors.py`, 6 tests:
    1. 404 and 405 give `{message}`
    2. an unexpected exception gives 500 "The server could not complete the request."
    3. a cross-origin 500 carries `Access-Control-Allow-Origin` and `X-Request-ID`
    4. another origin gets no allow header
    5. `nosniff` header
    6. health answers 200 `{status: "ok"}`
  - `BE:tests/test_logging.py`, 7 tests:
    1. every line parses as JSON with the base fields
    2. `X-Request-ID` equals the logged `request_id`
    3. `load` event per outcome
    4. no patient name or value appears
    5. the ledger route logs the template, never the ID
    6. health logs at debug only
    7. log level from env
  - `BE:tests/test_contract.py`, 3 tests:
    1. every endpoint is in `app.openapi()` with its fields (AC1.4.1)
    2. the committed `openapi.json` equals the generated one
    3. field names are snake_case
  - `BE:tests/test_performance.py`, 3 tests: 300-row load and read, 5,000-row read, 5,000-row load. Each asserts `budget × RESULTLOOP_PERF_FACTOR` (default 1).
- [x] **Step 11 — Back-end environment and CI configuration** (US1.3; AC1.3.1, AC1.3.2; NFR6.4, NFR6.6, NFR7.1, NFR7.2)
  - `BE:.github/workflows/ci.yml` per cicd-pipeline:
    - `contents: read`.
    - Concurrency `ci-${{ github.event_name == 'push' && github.sha || github.ref }}`, with cancel only on pull requests.
    - Pinned gitleaks command-line step, using the range from Infra point 2.
    - `uv sync --locked`.
    - `ruff check` and `ruff format --check`.
    - The OpenAPI drift check.
    - `pytest --cov --cov-fail-under=80`, with `RESULTLOOP_PERF_FACTOR=3`.
    - Actions pinned by SHA.
  - `BE:.github/CODEOWNERS` names both developers for `openapi.json`. It uses placeholder team handles, to be filled in by the person.

### Front end (`FE:`)

- [x] **Step 12 — Project structure, configuration, and test runner bootstrap** (US1.1; AC1.1.1–AC1.1.3; NFR6.3, NFR6.6, NFR7.1)
  - Vite React-TS scaffold, written by hand:
    - `FE:package.json`, with scripts `dev`, `build`, `preview`, `lint`, `format`, `format:check`, `typecheck`, `test`, `gen:api`, `verify`
    - `FE:package-lock.json`, `FE:.nvmrc` (22), `FE:index.html`
    - `FE:tsconfig.json`, `FE:tsconfig.app.json`, `FE:tsconfig.node.json`
    - `FE:vite.config.ts`: Vitest with jsdom, setup file, and v8 coverage with a `lines: 80` threshold
    - `FE:eslint.config.js` (typescript-eslint, react, react-hooks, `react/no-danger: error`), `FE:.prettierrc`, `FE:.prettierignore`
    - `FE:.env.example` (`VITE_API_BASE_URL=http://localhost:8000`)
    - `FE:src/test/setup.ts`
  - `FE:.gitignore` gains `!.env.example`, `test-results/`, `playwright-report/` and `e2e-logs/`.
  - `FE:src/config.ts` reads `VITE_API_BASE_URL`.
  - Smoke test `FE:src/config.test.ts`.
  - Run the exact command from `unit-test-instructions.md`.
- [x] **Step 13 — Frontend behavior: implement** (US2.1, US1.4; BR3.3, BR3.4, BR6.1–BR6.3; NFR2.3, NFR3.4, NFR5.1, NFR6.3, NFR9.6; R-11)
  - `FE:src/api/schema.d.ts`, generated by `openapi-typescript` from `../lab-followup-be/openapi.json` (`npm run gen:api`) and committed.
  - `FE:src/api/client.ts`:
    - `loadResults(file)` with a 30 s abort timer, and `getWorklist()` with a 10 s timer.
    - Errors map to `{message}`. Network failures give "Cannot reach the server. Try again.". Timeouts give "The server did not answer in time. Try again.".
    - On failure, `console.error` with the endpoint, the status and `X-Request-ID`.
    - No retries.
  - `FE:src/lib/fileCheck.ts`: refuses files over 5 MB before upload, with "Files are limited to 5 MB and 5,000 rows" (R-11, the person's instruction).
  - `FE:src/components/Shell.tsx`: header, nav links to Load and Worklist, and the footer "Synthetic data — not real patients".
  - `FE:src/pages/LoadPage.tsx`, with the states Idle, Loading (send disabled), Done (counts, then navigate to Worklist), Refused and Failed.
  - `FE:src/pages/WorklistPage.tsx`:
    - States: Loading, List, Empty (two messages chosen by `results_stored`, each with a link to Load) and Error.
    - The Error state keeps the last list.
    - Values are rendered as text children only.
  - `FE:src/App.tsx` (React Router routes `/load` and `/worklist`; `/` redirects to `/worklist`), `FE:src/main.tsx`, and `FE:src/index.css` (fluid layout, table wraps).
  - Interactive elements carry `data-testid`: `file-input`, `load-submit`, `nav-load`, `nav-worklist`, `worklist-table`, `worklist-row`, `retry`.
- [x] **Step 14 — Frontend behavior: write and run its tests** (BR3.3, BR3.4, BR6.1–BR6.3; NFR2.3, NFR5.1, NFR6.3, NFR9.6)
  - `FE:src/api/client.test.ts`, 8 tests: load success, worklist success, refusal message passed through, network failure sentence, timeouts with fake timers (30 s / 10 s), `X-Request-ID` logged, no retry.
  - `FE:src/lib/fileCheck.test.ts`, 3 tests: under, at and over 5 MB.
  - `FE:src/components/Shell.test.tsx`, 3 tests: footer on every route, nav links, no other wording.
  - `FE:src/pages/LoadPage.test.tsx`, 7 tests:
    1. send disabled while loading
    2. counts shown, then navigation
    3. refused message shown
    4. failure sentence
    5. oversize file refused without calling `fetch`
    6. double click sends once
    7. retry after a failure
  - `FE:src/pages/WorklistPage.test.tsx`, 8 tests:
    1. rows in the given order with all six fields
    2. both empty messages with links
    3. error keeps the last list
    4. a `<script>` / `<img onerror>` value renders as literal text
    5. timeout message
    6. loading state
    7. every on-screen string from the allowed set (NFR5.1)
    8. `data-testid`s present
- [x] **Step 15 — Contract types check** (US1.4; AC1.4.1)
  - `FE:scripts/check-api-types.mjs` regenerates the types to a temporary file and compares them with `FE:src/api/schema.d.ts`. It exits non-zero on a difference.
  - Used by CI and covered by one Vitest test (`FE:scripts/check-api-types.test.ts`) on a tiny fixture schema.
- [x] **Step 16 — End-to-end check `npm run verify`** (US2.1; AC2.1.1–AC2.1.3; NFR1.1, NFR7.3; R-13; Infra point 4)
  - `FE:playwright.config.ts`, with two `webServer` entries:
    - **Back end:** `cwd ../lab-followup-be`. Command `uv run uvicorn resultloop.main:app --app-dir src --workers 1 --no-access-log --log-config logging.json --port 8000 2>&1 | tee ../lab-followup-fe/e2e-logs/backend.log`. Env `RESULTLOOP_DB_PATH` set to a fresh temp file per run and `RESULTLOOP_ALLOWED_ORIGINS=http://localhost:5173`. Ready on `/health`, with a 60 s timeout.
    - **Front end:** `npm run dev -- --port 5173 --strictPort` with `VITE_API_BASE_URL`, ready on its URL.
    - `reuseExistingServer` is off in CI. Chromium only.
  - `FE:e2e/fixtures/skeleton-5-rows.csv`: 5 synthetic rows, exactly 2 Abnormal (Haemoglobin 8.9 and Potassium 6.1), one blank-free row per other type, all fake names.
  - `FE:e2e/verify.spec.ts`: load through the Load page, land on the Worklist, assert exactly 2 rows with their patient IDs, test types and values in BR3.2 order, then reload the page and assert the same 2 rows (AC2.1.2).
  - `FE:e2e/layout.spec.ts`: at 360, 768 and 1280 px, `scrollWidth <= clientWidth` on both pages (NFR1.1).
  - `npm run verify` runs both specs.
- [x] **Step 17 — Front-end environment and CI configuration** (US1.3; AC1.3.1, AC1.3.2; NFR6.4, NFR6.6, NFR7.1–NFR7.3; Infra points 1–4)
  - `FE:.github/workflows/ci.yml` per cicd-pipeline:
    - Runs only for same-repo pull requests (`if: github.event.pull_request.head.repo.full_name == github.repository || github.event_name == 'push'`).
    - Checks out both repos side by side with `path:`; the back end through `ssh-key: ${{ secrets.LAB_FOLLOWUP_BE_DEPLOY_KEY }}`.
    - Pinned gitleaks with the range from Infra point 2, and the `github.sha` concurrency group on `main`.
    - Locked installs, lint, format check, `check-api-types`, typecheck, `vitest --coverage`, the Playwright Chromium install, then `npm run verify`.
    - On failure, uploads `playwright-report/`, `test-results/` and `e2e-logs/`.
    - Actions pinned by SHA; `contents: read`.
- [x] **Step 18 — Documentation and traceability** (AC1.1.1, AC1.2.1)
  - Inline docstrings and comments where a rule is applied (BR IDs in comments).
  - FastAPI route descriptions, so the OpenAPI document explains each endpoint.
  - Run notes go in `code-summary.md` (README files stay unchanged).
  - `source-manifest.json` and `traceability.json` are written at Step 5 of the stage.

## Story-to-step traceability

| Story | Acceptance criteria | Steps |
|-------|---------------------|-------|
| US1.1 Front-end repo scaffold | AC1.1.1, AC1.1.2, AC1.1.3 | 12, 13, 14, 18 |
| US1.2 Back-end repo scaffold | AC1.2.1, AC1.2.2, AC1.2.3 | 1, 2, 9, 10 |
| US1.3 CI checks on every pull request | AC1.3.1, AC1.3.2, AC1.3.3 (squash-merge is a repo setting, CI Pipeline) | 11, 17 |
| US1.4 Shared API contract | AC1.4.1 (AC1.4.2 approval enforcement is CI Pipeline; CODEOWNERS added) | 9, 10, 11, 13, 15 |
| US2.1 Walking skeleton | AC2.1.1, AC2.1.2, AC2.1.3 | 3–10, 13, 14, 16 |

## Not in this plan

- Deployment to AWS, the OIDC role, the smoke check and rollback (U9).
- Branch protection, required reviewers and the squash-only merge setting (CI Pipeline).
- Creating the deploy key and its secret: the person does this from the instructions already given, before the first front-end CI run.

## Testing Contract

```json
{
  "version": 1,
  "methodology": "test-after",
  "source": "team",
  "ordering": "Implement each testable layer (API handler, domain rule, React component), then write and run that layer's tests before starting the next.",
  "scope": "mvp",
  "test_strategy": "standard",
  "project_type": "greenfield",
  "applicable_notes": [
    {
      "layer": "org",
      "text": "We treat tests as a first-class deliverable in every Bolt. The specific\nmethodology (TDD, BDD, ATDD, or classic test-after) is affirmed at\npractices-discovery and recorded in `team.md` under this heading with explicit\n`Methodology` and `Ordering` fields; Code Generation resolves those fields\nindependently from coverage, tooling, and scope notes.\n\nWhen no posture has been affirmed, our default per scope is:\n- **Methodology**: test-after\n- **Ordering**: implement each applicable testable layer, then write and run\n  that layer's tests.\n- `mvp`, `enterprise`, `feature`, `infra` add an 80% line-coverage\n  floor and CI execution before merge.\n- `bugfix`, `security-patch` add a targeted regression for the specific\n  bug/vulnerability and require the existing suite to remain green.\n- `express` uses the Minimal strategy: requirement-driven unit tests (one per\n  requirement, with a happy-path floor per component); existing tests remain\n  green.\n- `poc`, `refactor`, `workshop`, `classic` add no extra new-test floor and require the\n  existing suite to remain green.\n\nThe active `Test Strategy` still applies in every scope and determines test\nvolume/types. Scope floors are additive; they never reduce or replace the\nselected strategy.\n\nBuild and Test verifies defined coverage floors and affirmed quality targets;\nthey may not be weakened to make a step pass.\n\nAffirm a stricter posture in `team.md` if the team commits to one."
    },
    {
      "layer": "team",
      "text": "We treat tests as part of every Bolt, not a later phase. We build each piece,\nthen write and run its tests before moving on.\n\n- **Methodology**: test-after\n- **Methodology evidence**: the team chose test-after in the interview (Q4, option\n  A); it matches the `org.md` default and suits the two-week timeline.\n- **Ordering**: Implement each testable layer (API handler, domain rule, React\n  component), then write and run that layer's tests before starting the next.\n- **Coverage floor**: at least 80% line coverage in each repository, checked\n  automatically in CI before merge; a pull request below the floor does not merge.\n- **Acceptance cases**: the brief's seven UAT cases each become an automated\n  test.\n- **CI before merge**: lint, type check, tests and the coverage check run on every\n  pull request; a red run blocks the merge.\n- **Front-end tooling**: Vitest with React Testing Library for components; a\n  browser test (Playwright) for the end-to-end demo path.\n- **Back-end tooling**: pytest with pytest-cov; FastAPI's `TestClient` for API\n  tests."
    }
  ],
  "obligations": {
    "strategy": "standard",
    "strategy_volume": [
      "Five to eight tests per component.",
      "Unit tests plus integration tests for key boundaries.",
      "Add E2E, performance, or security tests when requirements demand them."
    ],
    "scope_floor": [
      "Meet an 80% line-coverage floor.",
      "Run the selected tests in CI before merge."
    ],
    "combination_rule": "Apply every selected-strategy obligation and every scope-floor obligation; neither replaces the other, and a targeted scope regression may add the narrowest necessary test type beyond the strategy default."
  },
  "plan_profile": {
    "methodology": "test-after",
    "runner_step": "Bootstrap the minimal test runner/configuration and record the exact unit-scoped command.",
    "runner_ready_before_first_test": true,
    "testable_layers": [
      "Data model / database behavior",
      "Repository / data access",
      "Business logic",
      "API / endpoint",
      "Frontend behavior"
    ],
    "steps": [
      "Project structure and production configuration skeleton.",
      "Bootstrap the minimal test runner/configuration and record the exact unit-scoped command.",
      "Data model / database behavior - implement.",
      "Data model / database behavior - write and run its tests after implementation.",
      "Repository / data access - implement.",
      "Repository / data access - write and run its tests after implementation.",
      "Business logic - implement.",
      "Business logic - write and run its tests after implementation.",
      "API / endpoint - implement.",
      "API / endpoint - write and run its tests after implementation.",
      "Frontend behavior - implement.",
      "Frontend behavior - write and run its tests after implementation.",
      "Environment/build configuration.",
      "Documentation and traceability."
    ]
  },
  "input_sha256": "sha256:38bacf19acc022c56c4c70846c4fd255010879d1383b80999f9ce130ca698143",
  "contract_sha256": "sha256:4c89eeff8a69f6e0cb185e94e61421eedf979062557ce02e30f075118a6d0e14"
}
```
