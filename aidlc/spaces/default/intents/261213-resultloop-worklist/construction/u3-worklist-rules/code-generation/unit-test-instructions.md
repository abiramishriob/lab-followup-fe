# Unit Test Instructions — U3 Worklist rules (`u3-worklist-rules`)

Testing Contract: test-after, Standard strategy (5-8 tests per component, plus integration tests at key boundaries), mvp floor (80% line coverage per repository, run in CI before merge). Every command below runs as written from the workspace root (`lab-followup-fe`), reaching the sibling back-end repo through `uv --directory ../lab-followup-be`. U3 makes no front-end change, so there is no front-end command in this file.

## Framework setup

Unchanged from U1/U2: pytest with pytest-cov; FastAPI's test client (httpx) for API tests. Configuration stays in `../lab-followup-be/pyproject.toml`. No new dependency.

Prerequisites: the back end's existing environment (`uv --directory ../lab-followup-be sync --locked`). No new prerequisite for this Unit.

## How to run this Unit's tests

Runner check, runnable before the first test step (Step 3):

```bash
uv --directory ../lab-followup-be run pytest tests/test_banding.py -q
```

Back-end unit and integration tests for U3, listed by exact file:

```bash
uv --directory ../lab-followup-be run pytest -q tests/test_banding.py tests/test_repository.py tests/test_worklist_rules.py tests/test_api_worklist.py tests/test_api_item_detail.py tests/test_contract.py
```

## Expected coverage targets

- **Floor:** at least 80% line coverage in the back-end repository (team Testing Posture; NFR7.1). Build and Test checks it on the whole repository's suite (U1/U2's tests plus U3's), never lowered to make a run pass:

```bash
uv --directory ../lab-followup-be run pytest --cov --cov-report=term-missing --cov-fail-under=80
```

- **Unit-level aims, not gates:** `service/banding.py` and the new `service/worklist_rules.py` 95%+ (pure functions, no I/O); `storage/repository.py`'s new `read_open_items`/`find_by_id` 90%+; `api/routes.py`'s two rewritten/new endpoints covered by every BR12/BR13/BR14/BR16/BR17 branch.

## Mocking and stubbing

| What | How |
|------|-----|
| Back-end storage in API/repository tests | Real SQLite on a per-test temporary file (`tmp_path`), unchanged from U1/U2 |
| `as_of` (the server clock) | Passed explicitly as a parameter to every `worklist_rules`/`banding` function under test — never patched via `datetime.now`/`date.today` — so overdue-clock and day-1-edge tests are deterministic (tech-stack-decisions.md: server UTC-equivalent clock, same convention as `loader.py`'s `date.today()`) |
| `unanswered_contacts` (U4's stub interface) | Called with a fixed `patient_ids` list in tests; asserted to return `{}` (every id implicitly 0) until U4 ships, per BR14.7 |
| A crafted `clinician`, patient name, lab, or lab-range value | A literal string containing `'`, `;`, `--` (NFR6.11) or `<script>...</script>` (NFR6.12) passed straight through `TestClient`, asserting no SQL error/wrong match and a literal-text round-trip respectively |

## Test data

- Synthetic only (project rule "ALWAYS use synthetic test-result data only"). Names like "Test Patient A", IDs `SYN-0001`–`SYN-9999`.
- `tests/conftest.py`'s existing `synthetic_row()`/`build_csv()` helpers are extended with the new template-independent fields this Unit needs for overdue/score tests (`date_ordered`, `date_reviewed`, `followup_action` already exist in `TEMPLATE_COLUMNS`; no new column is added by this Unit).
- No real exports, lab names or clinician names, unchanged from U1/U2.

## Notes for Build and Test

- No timed-test change: U3 adds no new NFR2 performance test; the existing `RESULTLOOP_PERF_FACTOR` mechanism is untouched.
- No front-end or end-to-end change: `npm run verify` is unaffected by this Unit and is not re-run here.
- U3's pull request regenerates and commits the grown `openapi.json` (additive: `GET /worklist`'s new fields and `clinician` parameter, plus the new `GET /results/{result_id}`); review of that file is by both developers (`CODEOWNERS`), per team practice.
