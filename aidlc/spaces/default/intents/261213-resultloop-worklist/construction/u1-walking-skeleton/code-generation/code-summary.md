# Code Summary — U1 Walking skeleton (`u1-walking-skeleton`)

Built from the approved `code-generation-plan.md`; all 18 steps are complete. Two repos: **FE** is `lab-followup-fe` (this workspace) and **BE** is `../lab-followup-be` (reviewed as `lab-followup-be@checkout`). Nothing has been committed or pushed.

## Files created or modified

### Back end (`../lab-followup-be/`)

| Area | Files |
|------|-------|
| Changed (existing) | `.gitignore` (adds `data/`) |
| Configuration | `pyproject.toml`, `uv.lock` (generated), `.python-version`, `.env.example`, `logging.json` |
| Contract | `openapi.json` (generated), `scripts/export_openapi.py` |
| CI | `.github/workflows/ci.yml`, `.github/CODEOWNERS` |
| App | `src/resultloop/`: `__init__.py`, `config.py`, `errors.py`, `logging_setup.py`, `middleware.py`, `main.py`; `api/` (`schemas.py`, `routes.py`); `service/` (`banding.py`, `upload_reader.py`, `loader.py`, `worklist.py`); `storage/` (`tables.py`, `engine.py`, `repository.py`) |
| Tests | `tests/`: `conftest.py` plus 13 test files (config, storage engine, repository, banding, upload reader, loader, API load, worklist, not-built, errors, logging, contract, performance) |

### Front end (this repo)

| Area | Files |
|------|-------|
| Changed (existing) | `.gitignore` (adds `test-results/`, `playwright-report/`, `e2e-logs/`; `!.env.example` was already there) |
| Configuration | `package.json`, `package-lock.json` (generated), `.nvmrc`, `index.html`, `tsconfig*.json`, `vite.config.ts`, `eslint.config.js`, `.prettierrc`, `.prettierignore`, `.env.example`, `playwright.config.ts` |
| CI | `.github/workflows/ci.yml` |
| App | `src/`: `config.ts`, `App.tsx`, `main.tsx`, `index.css`, `api/client.ts`, `api/schema.d.ts` (generated), `lib/fileCheck.ts`, `components/Shell.tsx`, `pages/LoadPage.tsx`, `pages/WorklistPage.tsx` |
| Tests | 6 Vitest files beside the code, plus `src/test/setup.ts` and `src/test/fakeApi.ts`; `scripts/check-api-types.mjs` with its test and fixture; `e2e/verify.spec.ts`, `e2e/layout.spec.ts`, `e2e/fixtures/skeleton-5-rows.csv` |

## How to run

| What | Command |
|------|---------|
| Back end install | `uv --directory ../lab-followup-be sync --locked` |
| Back end start (from `lab-followup-be`) | `uv run uvicorn resultloop.main:app --app-dir src --workers 1 --no-access-log --log-config logging.json --port 8000` |
| Front end install and start | `npm ci`, then `npm run dev` (http://localhost:5173) |
| End-to-end check (Construction Verification Command) | `npm run verify` (starts and stops both apps on a fresh database) |
| Regenerate the contract | In `lab-followup-be`: `uv run python scripts/export_openapi.py`; then here: `npm run gen:api` |

## Key implementation decisions

- **Storage:** two SQLAlchemy engines on one SQLite file. Loads use the write engine (`BEGIN IMMEDIATE`) and reads use the read engine (`BEGIN`). Each connection is set to `journal_mode=DELETE`, `synchronous=FULL` and `busy_timeout=5000`. Replace is one delete plus a bulk insert in one transaction. Errors become `StorageError`.
- **Upload:** the request body is streamed into python-multipart's parser. The caps are 5 MB + 64 KB for the whole body and 5 MB for the file. Past a cap, the rest of the body is drained up to 50 MB, then 413 is returned with the BR1.6 sentence. Over 50 MB, the answer carries `Connection: close`. Nothing is written to disk.
- **Errors:**
  - Every error body is `{message}`.
  - The request middleware catches unexpected failures inside CORS, so every 500 carries both the CORS header and `X-Request-ID`. Browser preflight (OPTIONS) answers come from the outermost CORS layer, by design, so they carry no `X-Request-ID` or `nosniff` header and write no log line.
  - 404 and 405 answer `{message}`, and validation errors answer 400 "The request was not valid."
  - The four not-built routes always answer 501 "Not implemented yet".
- **Logs:** JSON lines through a field allow-list, with the route-template path and the request id in an `X-Request-ID` header.
- **Front end:** one API client with 30 s and 10 s abort timers and no retries. "Cannot reach the server" is shown only when no answer arrived. An answer with no readable message, such as a proxy's HTML 502 or a body that is not JSON, shows "The server could not complete the request." Files over 5 MB are refused before upload. The Worklist page has a Refresh / Try again button and keeps the last list on error. File values render as text only.
- **Contract:** `openapi.json` is committed and drift-checked. FastAPI's default 422 schemas are removed (validation errors are 400). Extra response fields are allowed, so later units can add fields.

## Test coverage

| Repo | Tests | Result | Line coverage (floor 80%) |
|------|-------|--------|---------------------------|
| Back end | 91 pytest tests (13 files; banding edges parametrized) | 91 passed | 96.46% |
| Front end | 40 Vitest tests (7 files) | 40 passed | 91.04% |
| End to end | 4 Playwright tests (`verify` load/list/reload; layout at 360, 768, 1280 px) | 4 passed | — |

Also clean: Ruff check and format, `uv sync --locked`, the OpenAPI drift check, ESLint, Prettier, `tsc`, and `check-api-types`.

## Tests written but not executed in this stage

- **Both GitHub Actions workflows** (`.github/workflows/ci.yml` in each repo) have not run, because nothing has been pushed. They parse as valid YAML, and the action SHAs and the gitleaks 8.30.1 checksum were looked up. The first run needs:
  - the `LAB_FOLLOWUP_BE_DEPLOY_KEY` secret in the front-end repo;
  - real handles in `../lab-followup-be/.github/CODEOWNERS`, which holds `@YOUR-ORG/...` placeholders.

## Deviations from the plan

1. **Data model:** a `CHECK (band IN ('Abnormal','NotAbnormal','Unbanded'))` constraint enforces the plan's "one of" wording on the planned `band` column. No other table, column or index was added.
2. **Package versions:**
   - ESLint 9, because `eslint-plugin-react` does not support 10.
   - TypeScript 5.9, because `openapi-typescript` and `typescript-eslint` need 5.x.
   - `globals`, `@types/node@22` and `@testing-library/dom` were added as standard parts of the Vite React-TS setup.
   - The rest are current: Vite 8, Vitest 5, React 19, React Router 8.
3. **App creation:** `main.py` builds the module-level `app` lazily, so importing `create_app` never opens a database. `uvicorn resultloop.main:app` is unchanged.
4. **Front-end CI:** it also runs on manual `workflow_dispatch`, which the cicd design lists. The contract step runs `npm run check-api-types`, as the plan says.
5. **Playwright:** the per-run database lives in `e2e-logs/db-<time>-<pid>/`, which is git-ignored, not the system temp folder. `reuseExistingServer` is on locally and off in CI.
6. **Lint:**
   - Ruff rule N818 is off, because the design names `LoadRefused` and `StorageError`.
   - ESLint ignores `.claude` and `.aidlc`, the framework's own files.
7. **Test counts:** 91 back-end tests (about 75 planned) and 40 front-end tests (about 30 planned).
8. **Environment:** this machine runs Node 26, not the pinned 22; everything passed on 26. uv fetched CPython 3.12.14. Starlette warns that `httpx` with its test client is deprecated. It is kept because the plan names it.
