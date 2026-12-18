# Code Summary — U3 Worklist rules (`u3-worklist-rules`)

All 17 plan steps are complete and checked off in `code-generation-plan.md`. Everything lives in the sibling back-end repo, `lab-followup-be`. No front-end change (U6/U7 own the worklist/item-detail screens).

## Files created, modified, or deleted

| Path | Change |
|------|--------|
| `lab-followup-be/src/resultloop/service/banding.py` | `Band` grows to `Normal \| Borderline \| Abnormal \| Unbanded` (BR11.1); `CatalogueEntry` gains `is_normal`, `normal_range`, `borderline_range`, `result_time_days`, `weight` for all 10 rows (FR1); new public `catalogue_entry()` and `parse_real_date()` for `worklist_rules` to reuse |
| `lab-followup-be/src/resultloop/service/worklist_rules.py` | **New.** The isolated module (nfr-design Q2): `is_open_row` (BR12), `days_overdue` (BR13), `score_item`/`ScorePart` (BR14), `unanswered_contacts` stub (BR14.7), `reason_and_next_step` (BR16), `sort_items` (BR15), `build_worklist_item` — the one response-building chokepoint (security-design Q1) |
| `lab-followup-be/src/resultloop/service/worklist.py` | **Deleted.** U1's `get_worklist`/`Worklist`/`ITEM_FIELDS` is fully replaced by `worklist_rules` + `Repository.read_open_items`; confirmed `routes.py` was its only importer before removing it |
| `lab-followup-be/src/resultloop/storage/tables.py` | `BANDS`/the `band` CHECK constraint grow from `(Abnormal, NotAbnormal, Unbanded)` to `(Normal, Borderline, Abnormal, Unbanded)` (BR11.1) |
| `lab-followup-be/src/resultloop/storage/repository.py` | `read_abnormal`/`read_view`/`WorklistView` removed; new `read_open_items(as_of, clinician=None)` (parameterised clinician filter, NFR6.11) and `find_by_id(result_id)` |
| `lab-followup-be/src/resultloop/api/routes.py` | `GET /worklist` rewritten to call `read_open_items` → `unanswered_contacts` (batched once) → `build_worklist_item` → `sort_items`, plus an optional `clinician` query parameter; new `GET /results/{result_id}` (registered after `/results/clear` so it never shadows the static `/results/load`/`/results/clear` paths) |
| `lab-followup-be/src/resultloop/api/schemas.py` | New `ScorePartSchema`; `WorklistItem` grows to every BR17.4 field (3-way `band`, `lab`, `lab_range`, `ordering_clinician`, `date_ordered`, `days_overdue`, `score`, `score_parts`, `reason`, `next_step`, `unanswered_contacts`); `date_resulted` removed from the public shape (not in entities.md's `WorklistItem`) |
| `lab-followup-be/openapi.json` | Regenerated via `scripts/export_openapi.py`; `test_contract.py`'s drift check confirms it matches |
| `lab-followup-be/tests/test_banding.py` | 3-way edge-case table rewritten (Normal/Borderline/Abnormal per test type); new `CatalogueEntry` field assertions |
| `lab-followup-be/tests/test_repository.py` | Generic storage tests switched from `read_abnormal()`/`read_view()` to `read_open_items(AS_OF)`/`count_results()`; new tests per BR12.1-BR12.5, `find_by_id`, and the clinician-filter parameterisation (SQL-metacharacter case) |
| `lab-followup-be/tests/test_worklist_rules.py` | **New.** 31 tests: both overdue clocks (BR13, including the day-1 edge case), every score part and BR14.8's zero-score guarantee, reason/next-step join order and the BR16.2 override, `sort_items` tie-breaking/stability, and `build_worklist_item`'s field completeness/plain-text round-trip |
| `lab-followup-be/tests/test_api_worklist.py` | Rewritten for the open-item shape: every open item listed (not only Abnormal), BR15.1 ranking, clinician filter + SQL-metacharacter case, plain-text round-trip, field completeness |
| `lab-followup-be/tests/test_api_item_detail.py` | **New.** `GET /results/{result_id}`: same shape as a worklist row, 404 for an unknown/malformed id with no other record's field leaking into the body, plain-text fields |
| `lab-followup-be/tests/test_contract.py` | Expected paths gain `GET /results/{result_id}`; `WorklistItem`/new `ScorePartSchema` property sets added |
| `lab-followup-be/tests/test_loader.py` | 4 assertions switched from the removed `read_abnormal()`/`read_view()` to a local `_abnormal()`/`_stored_rows()` helper (unrelated storage-mechanics tests, not worklist semantics) |
| `lab-followup-be/tests/test_api_errors.py` | `test_unexpected_exception_gives_plain_500` monkeypatches `repository.read_open_items` instead of the removed `routes.get_worklist` |
| `lab-followup-be/tests/test_api_load.py` | 4 "data unchanged after a failed load" assertions switched from a hard-coded 2-patient Abnormal-only list to `results_stored == 5`, since every row in the fixture is now an open item |
| `lab-followup-be/tests/test_performance.py` | `test_300_row_load_and_read`'s expected item count updated from 75 (1-in-4 Abnormal) to 300 (every row is open under BR12.3) |

## Key implementation decisions

- **`band()` derives Borderline as "neither Normal nor Abnormal."** Rather than encoding a third explicit Borderline predicate per test type, `band()` computes `Normal` when the catalogue's Normal column contains the value, `Abnormal` when its Abnormal column does, and `Borderline` otherwise. This is exactly FR1.2's rule ("a value between two listed bands is Borderline") for all 10 test types, including the gap below Creatinine's Normal floor that has no explicit low-Abnormal column. See `memory.md`.
- **`Repository.read_open_items` delegates the BR12 predicate to `worklist_rules.is_open_row`.** The repository method does the parameterised SQL read (optionally filtered by `clinician`); the open-item decision itself stays single-sourced in the isolated `worklist_rules` module, matching nfr-design's Q2 isolation requirement while keeping the plan's literal `Repository.read_open_items(as_of, clinician=None)` signature. See `memory.md` for the resulting storage→service import.
- **BR14.4 (retest +3) is gated on the same Borderline/Abnormal/overdue condition as BR14.2's weight part.** Without the gate, a Normal/complete item with a stray `followup_action="repeat test"` would score +3, breaking BR14.8's "scores exactly 0" guarantee. See `memory.md`.
- **The 404 message names the id** (`"No result with id {result_id}."`), following `rules.md` BR17.3 and `security-design.md`'s NFR6.13 section over `functional-spec.md`'s generic contract-table example. See `memory.md`.

## Test coverage summary

- Unit-scoped command exactly as written in `unit-test-instructions.md` (`test_banding.py test_repository.py test_worklist_rules.py test_api_worklist.py test_api_item_detail.py test_contract.py`): **102 passed**.
- Full back-end suite with coverage (`pytest --cov --cov-report=term-missing --cov-fail-under=80`): **184 passed**, **97.15%** total coverage — the 80% floor (NFR7.1) held, not relaxed. `banding.py` 99%, `worklist_rules.py` 97%, `storage/repository.py` 100% (all meet or exceed the plan's 95%/90% unit-level aims; `routes.py`/`api/schemas.py` both 100%).
- `ruff check .` and `ruff format --check .` both pass clean on the whole repository (team practice: CI blocks on either).
- No test was written but left unexecuted.

## No new data-model element beyond what upstream named

`CatalogueEntry`'s four added fields, `ScorePart`, and every `WorklistItem` added field are each named in `entities.md`. `is_open_row` and `_qualifies_for_weight_and_retest` are internal helper functions, not new data-model elements. Nothing in this build added a data-model element the plan did not already name.

## Deviations from the plan

None. Every file named in the plan's "Touches" line was touched; the additional test files touched (`test_loader.py`, `test_api_errors.py`, `test_api_load.py`, `test_performance.py`) were not named in the plan's summary line but were required to keep the whole repository's suite green after the schema/behavior change (the Testing Contract's mvp floor requires the full suite passing, not only this unit's new tests) — see `memory.md`'s Tradeoffs for the reasoning. No coverage or quality target was relaxed to make a step pass.
