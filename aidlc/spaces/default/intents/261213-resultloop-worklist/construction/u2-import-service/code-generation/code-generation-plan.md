# Code Generation Plan — U2 Import service (`u2-import-service`)

## Summary

- Builds: the full import behaviour on top of U1's skeleton — `mode` (clear_existing/add_on_top), duplicate matching and field-level merge, missing-information flags, file-seeded ledger entries, row rejection, and the fuller load summary
- Touches: `../lab-followup-be/src/resultloop/` (`storage/tables.py`, `storage/repository.py`, `service/loader.py`, `service/banding.py`, `api/schemas.py`, `api/routes.py`, `errors.py`, `logging_setup.py`) and `../lab-followup-be/tests/` (`conftest.py` plus extensions to `test_loader.py`, `test_repository.py`, `test_banding.py`, `test_api_load.py`, `test_logging.py`, `test_performance.py`); regenerates `../lab-followup-be/openapi.json`. No front-end change (U5 owns the Load screen's mode selector and confirmation dialog).
- Tests: about 32 new/extended back-end pytest tests across 6 files (Standard strategy: 5-8 per component plus integration tests at the write-transaction and API boundaries), plus the two existing concurrency tests extended to cover both modes

Inputs: `functional-design/` (functional-spec, rules, entities) for this Unit, `nfr-design/performance-design.md`, `security-design.md`, `reliability-design.md`, `observability-design.md`, `infrastructure-design/infrastructure-specification.md`, `inception/units-generation/unit-of-work.md` (U2), `inception/requirements-analysis/requirements.md` (FR2-FR5). Testing Contract: test-after, Standard strategy, mvp floor (80% lines per repository, CI before merge).

Repos and paths. **BE** = `../lab-followup-be` (the only repo this Unit touches). Every path below starts with `BE:`.

## Carried-in decisions (from earlier gates)

| From | Item | Where in this plan |
|------|------|--------------------|
| NFR Design Q1 | Bulk match-lookup query, one `SELECT ... WHERE (patient_id, test_type, date_ordered, lab) IN (...)`, chunked into batches of 200 tuples (800 bound params, under SQLite's 999 limit), built into an in-memory dict | Steps 5-6 |
| NFR Design Q2 | Matching stays inside the existing Loader service; no new sibling service | Steps 7-8 |
| NFR Design Q3 | Match computed in a classify phase (no writes), then one write-engine `BEGIN IMMEDIATE` transaction does every write (unchanged two-phase shape from U1) | Steps 5-8 |
| Reliability Design NFR3.7-3.9 | Write phase order: `clear_existing` deletes everything first; `add_on_top` bulk-inserts added rows, bulk-updates matched rows, then bulk-deletes and re-inserts file-seeded ledger entries for every row stored | Steps 5-6 |
| Security Design NFR6.8 | `mode` validated (one of the two literals) before the match-lookup query opens or any data row is read | Step 7 |
| Security Design NFR6.9 | Bulk lookup and bulk write statements use SQLAlchemy Core parameter binding only, no string interpolation | Steps 5-6 |
| Security Design NFR6.10 | Rejection/flag reasons are fixed strings from rules.md, never a formatted field value | Step 7 |
| Observability Design NFR9.8-9.11 | `logging_setup.ALLOWED_FIELDS` gains `mode, results_added, results_updated, rows_rejected, rows_flagged` (the log event's `rows_rejected` is always the count, never the list); `loader.log_load` passes them | Step 9 |
| Infrastructure Design Q1 | Composite index `(patient_id, test_type, date_ordered, lab)` added to `storage/tables.py`'s existing table definitions, created idempotently at start-up the same way U1's tables are | Step 3 |
| Functional Design BR8.5/BR9.1 | Only "No patient ID" rejects a row; every other issue (unreadable test type, bad date, wrong unit, future date_ordered) is a flag, the row is still stored | Steps 5, 7 |
| Functional Design BR7.4 | A match's update overwrites only the incoming row's non-blank fields; the matched row's `result_id`, Mark and LedgerEntry references never change | Step 6 |

## Changes to files that were already here

- `BE:tests/conftest.py`'s `upload()` helper gains a `mode` parameter, defaulting to `"clear_existing"` so U1's existing calls (which assumed U1's always-replace behaviour) keep passing unchanged; every new U2 test passes `mode` explicitly. The work cannot add a required request field cleanly without this.
- `BE:tests/conftest.py`'s `synthetic_row()` helper is unaffected; a new `matching_row()` helper is added for Add-on-top fixtures (Step 6).

## Data model

Extends the `results` table (BE storage, `entities.md` Result) and adds one new stored table for LedgerEntry (BE storage, `entities.md` LedgerEntry, U1 declared the shape with no storage):

| Table / Column | Type | Asked for by |
|-----------------|------|--------------|
| `results.missing_information` | TEXT, not null, default `'[]'` (JSON-encoded list of strings) | entities Result.missing_information; BR9.1 |
| Index `ix_results_match (patient_id, test_type, date_ordered, lab)` | index | tech-stack-decisions; performance-design "Bulk match lookup"; infrastructure-specification Q1 |
| `ledger_entries.entry_id` | TEXT primary key (UUID4 string) | entities LedgerEntry.entry_id |
| `ledger_entries.patient_id` | TEXT not null | entities LedgerEntry.patient_id |
| `ledger_entries.result_id` | TEXT nullable | entities LedgerEntry.result_id |
| `ledger_entries.test_type` | TEXT nullable | entities LedgerEntry.test_type |
| `ledger_entries.entry` | TEXT not null (one of the 4 `MarkValue` literals) | entities LedgerEntry.entry |
| `ledger_entries.source` | TEXT not null (`coordinator` or `file`) | entities LedgerEntry.source |
| `ledger_entries.recorded_at` | TEXT not null (ISO datetime) | entities LedgerEntry.recorded_at |
| Index `ix_ledger_result_source (result_id, source)` | index | BR7.5 (delete file-seeded entries for a result before re-creating them) |

Nothing else is stored. Mark exists only as a contract shape (BR5.2, unchanged — U4 owns it).

## Steps

- [x] **Step 1 — Data model: implement** (entities.md Result, LedgerEntry; BR9.1, BR7.5; infrastructure-specification Q1)
  - `BE:src/resultloop/storage/tables.py`: add `missing_information` column and `ix_results_match` index to `results`; add the new `ledger_entries` table and `ix_ledger_result_source` index, exactly as in "Data model". `metadata.create_all` already creates both idempotently (U1's mechanism, unchanged).
- [x] **Step 2 — Data model: write and run its tests** (Testing Contract runner check)
  - Extend `BE:tests/test_storage_engine.py` (+2 tests): the new index and table are created; re-opening an existing U1-shaped database (no `ledger_entries` table yet) still succeeds and creates it (idempotent `create_all` on a pre-existing file).
  - Run: `uv --directory ../lab-followup-be run pytest tests/test_storage_engine.py -q`
- [x] **Step 3 — Repository / data access: implement** (BR7.2-7.5, BR8.6; performance-design "Bulk match lookup"; NFR6.9)
  - `BE:src/resultloop/storage/repository.py`:
    - `find_matches(tuples: Sequence[tuple[str, str, str, str]]) -> dict[tuple, str]`: one `SELECT patient_id, test_type, date_ordered, lab, result_id FROM results WHERE (...) IN (...)` per 200-tuple chunk (parameter-bound), unioned into one dict keyed by the 4-field tuple, inside a read-engine transaction.
    - A `LoadPlan` dataclass: `clear: bool`, `added_rows: list[dict]`, `updated_rows: list[dict]` (full merged row, keyed by `result_id`), `ledger_delete_result_ids: list[str]` (file-seeded entries to replace; ignored when `clear` is set), `ledger_insert_rows: list[dict]`.
    - `apply_load(plan: LoadPlan) -> None`, replacing `replace_all` as the one write path: one `BEGIN IMMEDIATE` transaction. When `plan.clear`, bulk `DELETE` every `results` and `ledger_entries` row first (BR7.2). Then bulk `INSERT` `added_rows`; bulk `UPDATE ... WHERE result_id = ?` (as one `executemany`) for `updated_rows`; when not `clear`, bulk `DELETE FROM ledger_entries WHERE source = 'file' AND result_id IN (...)` for `ledger_delete_result_ids`; bulk `INSERT` `ledger_insert_rows`. Keeps the same `after_begin_hook` test seam U1 built.
    - `replace_all` is removed (fully superseded by `apply_load`; no caller outside tests after this Unit, and U1's loader.py is itself rewritten in Step 5).
  - `read_abnormal`, `count_results`, `read_view` are unchanged (U2 does not touch worklist reads, BR5.2).
- [x] **Step 4 — Repository / data access: write and run its tests** (NFR3.7-3.9; the reliability-design concurrency table)
  - Extend `BE:tests/test_repository.py` (+7 tests): `find_matches` returns the right subset across a 250-tuple input (crosses the 200-chunk boundary) and returns nothing for a tuple that does not exist; `apply_load` with `clear=True` wipes `results` and `ledger_entries` then inserts the new rows; `apply_load` with only `added_rows` behaves like a plain insert; `apply_load` updates only the named `updated_rows` and leaves every other stored row untouched; `apply_load`'s ledger replace deletes exactly the named results' `source='file'` rows and leaves `source='coordinator'` rows and other results' rows alone; a failure mid-`apply_load` rolls back every table; the second-load-waits test (already present) is extended with one `add_on_top` + one `clear_existing` pairing.
  - Run: `uv --directory ../lab-followup-be run pytest tests/test_repository.py -q`
- [x] **Step 5 — Business logic: implement, part 1 (value parsing)** (BR9.1-9.4)
  - `BE:src/resultloop/service/banding.py`: add `missing_information(row: Mapping[str, str | None], as_of: date) -> list[str]`, reusing `_key`, `_is_real_date`, `_BY_TEST_TYPE`, `_read_value`. Extends the mammogram reader to strip a case-insensitive leading `"BI-RADS "` or `"Category "` before the 1-5 check (BR9.2); the CT reader already accepts all three findings case-insensitively via `_CT_FINDINGS`, unchanged. Adds the `date_ordered` real-date and future-date check (BR9.4). Returns, in order, `"Unknown test type"`, `"date_ordered"`, `"value"` — only the ones that apply; empty when none do.
- [x] **Step 6 — Business logic: implement, part 2 (load, matching, summary)** (BR7.1-7.5, BR8.1-8.7, BR10.1-10.2; performance-design "One pass, now with a lookup step")
  - `BE:src/resultloop/service/loader.py`: rewrite `parse_rows` into a classify phase that, per row: trims/validates `patient_id` (BR8.5, reject); on `add_on_top`, looks up the match dict built from `find_matches` over the file's distinct 4-tuples (BR7.3); merges only non-blank incoming fields onto the matched row (BR7.4) or builds a new row with a fresh `result_id` (unchanged from U1); computes `missing_information` via Step 5's function independently of match/reject (BR9.1); decides the row's file-seeded ledger rows from `contact_attempts`/`contact_outcome` (BR7.5). `load()` validates `mode` first (BR7.1, NFR6.8; reuses `LoadRefused(400, ...)`), builds the `LoadPlan`, calls `repository.apply_load`, then returns the extended `LoadReport` (`rows_read, rows_stored, rows_skipped, results_added, results_updated, rows_rejected, rows_flagged`, computed per BR10.2). `log_load` passes the five new fields (Step 9).
  - `BE:src/resultloop/errors.py`: add `MODE_MESSAGE = "A load must say whether to clear existing results or add on top."` (BR7.1) alongside the existing load-refusal messages.
- [x] **Step 7 — Business logic: write and run its tests** (the acceptance cases behind US2.2-US2.4)
  - Extend `BE:tests/test_banding.py` (+6 tests): `missing_information` returns `[]` for a clean row; `"Unknown test type"` for an unrecognised type; `"date_ordered"` for blank/unreadable/future `date_ordered`; `"value"` for an unreadable mammogram/CT/numeric value; the `"BI-RADS 4"` and `"Category 4"` mammogram prefixes both read as category 4; a row with all three reasons lists them in order.
  - Extend `BE:tests/test_loader.py` (+10 tests): `add_on_top` with no match adds a new row; `add_on_top` with a match updates in place and blank incoming fields keep the stored value (BR7.4); a matched update's `result_id` and `missing_information`-independent flags are recomputed from the merged row; `clear_existing` wipes everything first, same as U1's old always-replace; a blank-`patient_id` row is rejected with "No patient ID" and the load continues; `mode` missing or invalid is refused 400 with the BR7.1 sentence before any row is read; a flagged row is still stored and counted in `rows_flagged`; `rows_read == results_added + results_updated + len(rows_rejected)`; file-seeded ledger entries are replaced (not accumulated) on a second `add_on_top` load of the same row; a row with `contact_attempts` not a positive integer, or `contact_outcome` other than "no response", seeds no ledger entry.
  - Run: `uv --directory ../lab-followup-be run pytest tests/test_banding.py tests/test_loader.py -q`
- [x] **Step 8 — API / endpoint: implement** (functional-spec section 2; BR10.2)
  - `BE:src/resultloop/api/schemas.py`: add `RejectedRow` (`row_number: int`, `reason: str`); extend `LoadReport` with `results_added: int`, `results_updated: int`, `rows_rejected: list[RejectedRow]`, `rows_flagged: int` (keeps `rows_read`, `rows_stored`, `rows_skipped`, BR5.2).
  - `BE:src/resultloop/api/routes.py`: `load_results` reads `mode` from the multipart form (alongside the existing `file` part) and passes it to `loader.load`; builds the response from every `LoadReport` field. Update the route's OpenAPI `description` and `_CSV_UPLOAD_BODY`'s declared `mode` field (required, enum).
- [x] **Step 9 — API / endpoint: write and run its tests** (NFR9.8-9.11; functional-spec "Errors")
  - Extend `BE:tests/conftest.py`'s `upload()` to send `mode` as a form field (default `"clear_existing"`, see "Changes to files that were already here").
  - `BE:src/resultloop/logging_setup.py`: add `mode, results_added, results_updated, rows_rejected, rows_flagged` to `ALLOWED_FIELDS`.
  - Extend `BE:tests/test_api_load.py` (+6 tests): the full `LoadReport` shape on a mixed `add_on_top` load (added, updated, rejected, flagged all present); `mode` missing/invalid gets 400 with the BR7.1 sentence and stores nothing; a second `add_on_top` load matching the first updates rather than duplicates; `clear_existing` still replaces everything (the existing U1 tests, now passing `mode="clear_existing"` explicitly); the OpenAPI `requestBody` declares `mode` as required.
  - Extend `BE:tests/test_logging.py` (+3 tests, NFR9.9-9.11): a mixed-outcome `add_on_top` load's `load` log line carries all ten fields (`request_id, mode, rows_read, rows_stored, rows_skipped, results_added, results_updated, rows_rejected, rows_flagged, outcome`); the line never carries a row number, reason string, or field value even when the fixture's rejected/flagged rows have distinctive values (NFR9.10); one test per mode asserts the logged `mode` matches what was requested.
  - Run: `uv --directory ../lab-followup-be run pytest tests/test_api_load.py tests/test_logging.py -q`
- [x] **Step 10 — Integration tests at the write-transaction boundary** (reliability-design "Concurrency and failure tests")
  - Extend `BE:tests/test_api_load.py` or `test_repository.py` (+3 tests, whichever already hosts the matching fixture): a rejected row never rolls back a load that also has good rows (200 with the right `rows_rejected` count, good rows stored); a forced failure during `apply_load`'s write phase rolls back every table (results and ledger_entries) for a mixed add/update load; the already-passing busy-timeout test is extended to cover one `add_on_top` call.
  - Run: `uv --directory ../lab-followup-be run pytest tests/test_repository.py tests/test_api_load.py -q`
- [x] **Step 11 — Performance tests** (performance-design "How the budgets are measured"; NFR2.7-2.9)
  - Extend `BE:tests/test_performance.py` (+3 tests): `clear_existing` at 300 and 5,000 rows stays under the U1 budgets (reusing its existing shape); `add_on_top` at 300 and 5,000 rows, pre-populated so every row matches (the worst case), stays under the same budgets; `find_matches` at 5,000 tuples averages under 5 ms/row, with a second run against a table built without `ix_results_match` (a throwaway engine/table, not the shared fixture) documenting the regression it prevents. Reads `RESULTLOOP_PERF_FACTOR` exactly as the existing tests do.
  - Run: `uv --directory ../lab-followup-be run pytest tests/test_performance.py -q`
- [x] **Step 12 — Environment / build configuration**
  - None beyond Step 1's schema change: no new dependency, environment variable, or CI step (infrastructure-specification, cicd-pipeline — both unchanged from U1 except the grown contract).
- [x] **Step 13 — Documentation and traceability**
  - Regenerate `BE:openapi.json` (`python scripts/export_openapi.py` or the project's documented command) so the committed contract reflects `mode` and the four new `LoadReport` fields; extend `BE:tests/test_contract.py` if it pins specific field names (+1-2 tests).
  - `code-summary.md`, `source-manifest.json`, `traceability.json` (Code Generation Step 5, after this subagent build finishes).

## Full back-end test command for this Unit

```bash
uv --directory ../lab-followup-be run pytest -q tests/test_storage_engine.py tests/test_repository.py tests/test_banding.py tests/test_loader.py tests/test_api_load.py tests/test_logging.py tests/test_performance.py tests/test_contract.py
```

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
