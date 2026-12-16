# Unit Test Instructions — U1 Walking skeleton (`u1-walking-skeleton`)

Testing Contract: test-after, Standard strategy (5–8 tests per component, plus integration tests at key boundaries), mvp floor (80% line coverage per repository, run in CI before merge). Every command below runs as written from the workspace root (`lab-followup-fe`). Back-end commands reach the sibling repo through `uv --directory ../lab-followup-be`.

## Framework setup

| Repo | Runner | Configuration |
|------|--------|---------------|
| Back end (`../lab-followup-be`) | pytest with pytest-cov; FastAPI's test client (httpx) for API tests; a hand-written ASGI `receive` for the streaming upload test | `[tool.pytest.ini_options]` in `pyproject.toml` (`pythonpath = ["src"]`, `testpaths = ["tests"]`); `[tool.coverage.run] source = ["src/resultloop"]` |
| Front end (this repo) | Vitest with React Testing Library and jsdom; v8 coverage | `test` block in `vite.config.ts`, setup file `src/test/setup.ts` (jest-dom matchers, `fetch` mocks reset per test) |
| End to end | Playwright (Chromium) | `playwright.config.ts` with two `webServer` entries (back end from `../lab-followup-be`, front end Vite) |

Prerequisites: Node 22 with npm, Python 3.12, and uv on the PATH. Run `npm ci`, then `uv --directory ../lab-followup-be sync --locked`. For the end-to-end check only, also run `npx playwright install chromium`.

## How to run this Unit's tests

Runner check, runnable before the first test step (Steps 2 and 12):

```bash
uv --directory ../lab-followup-be run pytest tests/test_config.py -q
```

```bash
npx vitest run src/config.test.ts
```

Back-end unit and integration tests for U1, listed by exact file:

```bash
uv --directory ../lab-followup-be run pytest -q tests/test_config.py tests/test_storage_engine.py tests/test_repository.py tests/test_banding.py tests/test_upload_reader.py tests/test_loader.py tests/test_api_load.py tests/test_api_worklist.py tests/test_api_not_built.py tests/test_api_errors.py tests/test_logging.py tests/test_contract.py tests/test_performance.py
```

Front-end unit and component tests for U1, listed by exact file:

```bash
npx vitest run src/config.test.ts src/api/client.test.ts src/lib/fileCheck.test.ts src/components/Shell.test.tsx src/pages/LoadPage.test.tsx src/pages/WorklistPage.test.tsx scripts/check-api-types.test.ts
```

End-to-end check (the Construction Verification Command; it starts and stops both apps itself):

```bash
npm run verify
```

## Expected coverage targets

- **Floor:** at least 80% line coverage in each repository (team Testing Posture; NFR7.1). It is set as `--cov-fail-under=80` (back end) and `coverage.thresholds.lines: 80` in `vite.config.ts` (front end). Build and Test checks it on each repository's full suite. It is never lowered to make a run pass.
- U1 creates both repositories, so its tests are the whole suite today. Each floor check runs as a command of its own:

```bash
uv --directory ../lab-followup-be run pytest --cov --cov-report=term-missing --cov-fail-under=80
```

```bash
npx vitest run --coverage
```

- **Unit-level aims, not gates:** banding rules, loader and upload reader 95%+; storage 90%+; front-end API client and pages 85%+.

## Mocking and stubbing

| What | How |
|------|-----|
| Back-end storage in API tests | Real SQLite on a per-test temporary file (`tmp_path`). Storage failures are forced by patching `repository.replace_all` to raise `StorageError`, or by an insert that violates `NOT NULL`. |
| Concurrency | Two threads, each with its own write-engine connection; a `threading.Event` test hook pauses the first load after `BEGIN IMMEDIATE`. The busy-timeout test opens storage with `busy_ms=200` and holds the lock from a raw `sqlite3` connection. |
| Oversized upload | No test client. The test calls the ASGI app directly with a `receive` callable that yields 64 KB chunks and counts calls (R-10). |
| Logs | `caplog`, or a handler attached to the app's logger, capturing formatted lines; each line is parsed as JSON |
| Front-end network | `vi.stubGlobal('fetch', ...)` per test, returning `Response` objects; timeouts use `vi.useFakeTimers()` and an abortable pending promise |
| Console | `vi.spyOn(console, 'error')` to assert the logged `X-Request-ID` |
| Router | `MemoryRouter` with an initial entry per test |

## Test data

- Synthetic only (BR5.5; project rule "ALWAYS use synthetic test-result data only"). Names like "Test Patient A", IDs `SYN-0001`–`SYN-9999`.
- `tests/conftest.py` builds CSV text in memory. Larger files (300 and 5,000 rows) are generated in the test, never committed.
- `e2e/fixtures/skeleton-5-rows.csv` is the one committed data file: 5 rows, exactly 2 Abnormal by the catalogue (BR2.1).
- No real exports, lab names or clinician names. Fixtures use obviously fake values ("Synthetic Lab", "Dr Example").

## Notes for Build and Test

- The timed tests read `RESULTLOOP_PERF_FACTOR` (unset means 1). CI sets it to 3 (cicd-pipeline "Timed tests in CI").
- `npm run verify` needs `../lab-followup-be` beside this repo and port 8000 and port 5173 free. The back end's output goes to `e2e-logs/backend.log`.
- **Merge order in CI:** front-end CI checks out the back end at `main`. Merge the back-end pull request first, both U1's first one and any later change to `openapi.json`. Then regenerate the types here with `npm run gen:api` and open or re-run the front-end pull request. Until then the contract check and `npm run verify` cannot pass in front-end CI.
