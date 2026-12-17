# Code Summary — U2 Import service (`u2-import-service`)

All 13 plan steps are complete and checked off in `code-generation-plan.md`. Everything lives in the sibling back-end repo, recorded here as `lab-followup-be@checkout/...`. No front-end change (U5 owns the Load screen's mode selector and confirmation dialog).

## Files created or modified

| Path | Change |
|------|--------|
| `lab-followup-be@checkout/src/resultloop/storage/tables.py` | `missing_information` column + `ix_results_match` index on `results`; new `ledger_entries` table + `ix_ledger_result_source` index |
| `lab-followup-be@checkout/src/resultloop/storage/engine.py` | Minor change to accommodate the new table in start-up's idempotent `create_all` path |
| `lab-followup-be@checkout/src/resultloop/storage/repository.py` | New `find_matches` (bulk, chunked `IN` lookup, 200 tuples/chunk) and `LoadPlan`/`apply_load` (the one write path, replacing `replace_all`) |
| `lab-followup-be@checkout/src/resultloop/service/banding.py` | New `missing_information()` (BR9.1-9.4); mammogram reader extended for `"BI-RADS "`/`"Category "` prefixes (BR9.2) |
| `lab-followup-be@checkout/src/resultloop/service/loader.py` | Classify phase rewritten for mode validation (BR7.1), matching (BR7.3), merge (BR7.4), rejection (BR8.5), flags, ledger rows (BR7.5); extended `LoadReport`/`log_load`; added `EMPTY_FILE_MESSAGE` and the exact BR8.1-8.3 wording |
| `lab-followup-be@checkout/src/resultloop/service/upload_reader.py` | `read_csv_upload` now also captures the `mode` form field (not named in the plan; see Deviations) |
| `lab-followup-be@checkout/src/resultloop/api/schemas.py` | New `RejectedRow`; `LoadReport` gains `results_added`, `results_updated`, `rows_rejected`, `rows_flagged` (keeps U1's three fields, BR5.2) |
| `lab-followup-be@checkout/src/resultloop/api/routes.py` | `load_results` reads `mode`; OpenAPI description and request body updated |
| `lab-followup-be@checkout/src/resultloop/errors.py` | `MODE_MESSAGE` (BR7.1) added |
| `lab-followup-be@checkout/src/resultloop/logging_setup.py` | `ALLOWED_FIELDS` gains `mode, results_added, results_updated, rows_rejected, rows_flagged` (NFR9.9) |
| `lab-followup-be@checkout/openapi.json` | Regenerated; `--check` confirms current |
| `lab-followup-be@checkout/tests/conftest.py` | `upload()` gains a `mode` parameter (default `"clear_existing"`, keeps U1's calls passing); new `matching_row()` helper |
| `lab-followup-be@checkout/tests/test_storage_engine.py`, `test_repository.py`, `test_banding.py`, `test_loader.py`, `test_api_load.py`, `test_logging.py`, `test_performance.py`, `test_contract.py`, `test_upload_reader.py` | Extended per the plan's per-step test counts |
| `lab-followup-be@checkout/tests/test_api_errors.py` | One `monkeypatch.setattr(repository, "replace_all", ...)` changed to `"apply_load"` (required because Step 3 removes `replace_all`) |

## Key implementation decisions

- **`find_matches` returns full stored rows, not just `result_id`.** BR7.4's merge ("only non-blank incoming fields overwrite; everything else keeps the stored value") needs the matched row's other field values before the merged row can be built. The one bulk chunked `SELECT` now selects every column instead of 5 — still one query, matching performance-design's shape. Internal method, no external contract change.
- **BR8.1-8.3 exact wording**, originally carried over from U1's looser strings, was brought into conformance with this Unit's own `rules.md`/`functional-spec.md` (verbatim: "The file is empty." / "The file is not a valid CSV file." / "The file is missing its header row or the patient_id column."), including adding the missing distinct empty-file check (BR8.1) that previously fell through to the header-check message.
- Mammogram value reading (shared by `band()` and `missing_information()`) now accepts `"BI-RADS 4"`/`"Category 4"` prefixes (BR9.2), which flips those two values from `Unbanded` to `Abnormal` relative to U1 — a plan-mandated, upstream-approved behavior change, not an incidental one.

## Clarification on BR7.5's "the new row's contact attempts"

For a matched/updated row, the file-seeded ledger entries are re-seeded from the row *after* BR7.4's merge, not from the raw incoming row in isolation: when the incoming row leaves `contact_attempts`/`contact_outcome` blank, BR7.4 keeps the stored value for those fields, and that post-merge value is what `_ledger_rows_for` reads. The net effect is idempotent (the same entries are recreated on a re-load), so this is not a behavioral gap, but it is the deliberate reading of BR7.5's "the new row's contact attempts" adopted here, recorded for a future reader rather than left implicit in the code alone.

## Deviations from the plan

- `service/upload_reader.py` was not named in the plan's "Touches" line but required a necessary change: `read_csv_upload` now returns `(body, mode)` instead of just `body`, because the route reads the multipart stream exactly once and `mode` must travel on the same request as the file (BR7.1). Its test file `test_upload_reader.py` was updated to match (+2 tests). This is the one file genuinely missing from the plan's file list; everything else matches.
- The BR8.1-8.3 wording fix (see above) was not a separate plan step; it surfaced during review of the first build pass as a real conformance gap against this Unit's own approved rules, not a style choice, and was corrected in a second pass before this summary was written.

## Test coverage summary

- Unit-scoped command (`test_storage_engine.py test_repository.py test_banding.py test_loader.py test_api_load.py test_logging.py test_performance.py test_contract.py`): **101 passed**.
- Full back-end suite with coverage (`pytest --cov --cov-report=term-missing --cov-fail-under=80`): **133 passed**, **97.00%** total coverage — the 80% floor (NFR7.1) held without being relaxed. `banding.py` 99%, `loader.py` 99%, `storage/repository.py` 100% (all meet or exceed the plan's 95%/90% unit-level aims).
- No test was written but left unexecuted.

## No new data-model element beyond what upstream named

`missing_information`, the `ix_results_match` index, and the `ledger_entries` table (with `ix_ledger_result_source`) are each named in `entities.md` or `tech-stack-decisions.md`/`infrastructure-specification.md`. Nothing in this build added a data-model element the plan did not already name.
