# Unit Test Instructions — U2 Import service (`u2-import-service`)

Testing Contract: test-after, Standard strategy (5-8 tests per component, plus integration tests at key boundaries), mvp floor (80% line coverage per repository, run in CI before merge). Every command below runs as written from the workspace root (`lab-followup-fe`), reaching the sibling back-end repo through `uv --directory ../lab-followup-be`. U2 makes no front-end change, so there is no front-end command in this file.

## Framework setup

Unchanged from U1: pytest with pytest-cov; FastAPI's test client (httpx) for API tests. Configuration stays in `../lab-followup-be/pyproject.toml` (`pythonpath = ["src"]`, `testpaths = ["tests"]`; `[tool.coverage.run] source = ["src/resultloop"]`). No new dependency.

Prerequisites: the back end's existing environment (`uv --directory ../lab-followup-be sync --locked`). No new prerequisite for this Unit.

## How to run this Unit's tests

Runner check, runnable before the first test step (Step 2):

```bash
uv --directory ../lab-followup-be run pytest tests/test_storage_engine.py -q
```

Back-end unit and integration tests for U2, listed by exact file:

```bash
uv --directory ../lab-followup-be run pytest -q tests/test_storage_engine.py tests/test_repository.py tests/test_banding.py tests/test_loader.py tests/test_api_load.py tests/test_logging.py tests/test_performance.py tests/test_contract.py
```

## Expected coverage targets

- **Floor:** at least 80% line coverage in the back-end repository (team Testing Posture; NFR7.1). Build and Test checks it on the whole repository's suite (U1's tests plus U2's), never lowered to make a run pass:

```bash
uv --directory ../lab-followup-be run pytest --cov --cov-report=term-missing --cov-fail-under=80
```

- **Unit-level aims, not gates:** `banding.py` (including the new `missing_information`) and `loader.py` 95%+, same as U1; `storage/repository.py` 90%+, including the new `find_matches`/`apply_load` paths.

## Mocking and stubbing

| What | How |
|------|-----|
| Back-end storage in API/repository tests | Real SQLite on a per-test temporary file (`tmp_path`), unchanged from U1. A forced write-phase failure is an insert that violates `NOT NULL`, or `apply_load` patched to raise `StorageError`, the same technique as U1's `replace_all` tests |
| Concurrency | Two threads, each with its own write-engine connection; the existing `threading.Event` test hook (`after_begin_hook`) pauses a load after `BEGIN IMMEDIATE`, extended to pair one `add_on_top` thread with one `clear_existing` thread |
| Logs | `caplog`, parsing each captured line as JSON, unchanged from U1 |
| Matching fixtures | Built with the new `matching_row()` conftest helper: a stored row plus a file row sharing `patient_id`/`test_type`/`date_ordered`/`lab` but differing in another field, to exercise BR7.3/BR7.4 |

## Test data

- Synthetic only (BR5.5; project rule "ALWAYS use synthetic test-result data only"). Names like "Test Patient A", IDs `SYN-0001`-`SYN-9999`.
- `tests/conftest.py` builds CSV text in memory, unchanged mechanism; the `upload()` helper now also sends a `mode` form field (default `"clear_existing"`, so U1's existing calls keep their old meaning unless a test passes `mode="add_on_top"` explicitly).
- No real exports, lab names or clinician names, unchanged from U1.

## Notes for Build and Test

- The timed tests (Step 11) read `RESULTLOOP_PERF_FACTOR` exactly as U1's do (unset means 1; CI sets it to 3).
- No front-end or end-to-end change: `npm run verify` is unaffected by this Unit and is not re-run here.
- U2's pull request regenerates and commits the grown `openapi.json`; per team practice, review of that file is by both developers (`CODEOWNERS`), and the front end only needs a follow-up type-regeneration pass if a later Unit reads U2's new fields.
