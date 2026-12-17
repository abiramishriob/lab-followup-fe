# Code Generation Plan — U3 Worklist rules (`u3-worklist-rules`)

## Summary

- Builds: the full open-items worklist (3-way band, both overdue clocks, priority score, reason/next-step, stable ordering) and the item-detail/clinician-filter endpoints, in `lab-followup-be`
- Touches: `src/resultloop/service/banding.py`, `src/resultloop/storage/tables.py`, `src/resultloop/storage/repository.py`, new `src/resultloop/service/worklist_rules.py`, `src/resultloop/api/routes.py`, `src/resultloop/api/schemas.py`, `openapi.json`, plus their test files
- Tests: ~28 back-end tests (unit + API/integration), per the Standard strategy and the 80%-coverage floor

Repo: `lab-followup-be` only — U3 adds no front-end behavior (the worklist/item-detail screens are U6/U7's).

Inputs: `construction/u3-worklist-rules/functional-design/` (functional-spec.md, rules.md BR11–BR17, entities.md), `construction/u3-worklist-rules/nfr-design/security-design.md` (the `build_worklist_item` chokepoint, BR17.4 field list), `construction/u3-worklist-rules/nfr-requirements/tech-stack-decisions.md` (server-UTC-equivalent clock = `date.today()`, matching `loader.py`'s existing convention), `inception/requirements-analysis/requirements.md` (FR1, FR5–FR10), `inception/units-generation/unit-of-work.md` (U3).

## Story-to-code-step traceability

| User story | Plan steps |
|---|---|
| US3.1 (full catalogue, 3-way band) | Steps 3–4 |
| US3.2 (open items, both overdue clocks) | Steps 5–8 |
| US3.3 (priority score, reason/next-step) | Steps 9–12 |
| US3.4 (worklist read, clinician filter, stable ordering) | Steps 13–16 |
| US3.5 (item detail) | Steps 13–16 |

## Steps

- [x] **Step 1: Test-runner readiness check.** Confirm the existing unit-scoped command (`unit-test-instructions.md`) runs clean on the current suite before any change (it already does — `pytest`/`pytest-cov` are bootstrapped from U1). No new runner needed.

- [x] **Step 2: Data model — extend `CatalogueEntry` (banding.py).** Add `normal_range`, `borderline_range`, `result_time_days`, `weight` to each of the 10 `CatalogueEntry` rows in `src/resultloop/service/banding.py`, from FR1's full table (entities.md `CatalogueEntry.added_attributes`; BR11.1). Change the CHECK constraint and `BANDS` tuple in `src/resultloop/storage/tables.py` from `("Abnormal", "NotAbnormal", "Unbanded")` to `("Normal", "Borderline", "Abnormal", "Unbanded")` (BR11.1). The lab's own printed range stays display-only and never bands (BR11.2, carried from BR2.1).
  - *Assumption note*: already-stored demo rows a later load doesn't touch keep their old 2-way band value in the database file; `loader.py` recomputes `band` on every add/update (existing behavior), so a fresh or re-run load self-heals this. No migration script — acceptable for synthetic demo data (project rules: synthetic data only, no production migration concern).

- [x] **Step 3: Data model tests.** Write/run `tests/test_banding.py` cases for the new 3-way `band()` (Normal/Borderline/Abnormal per FR1's three columns, edges inclusive, Borderline between Normal and Abnormal per FR1.2's creatinine example) and the extended `CatalogueEntry` fields. Run after Step 2, before Step 4.

- [x] **Step 4: Business logic — band decision (BR11).** Rewrite `band()` in `banding.py` to return the 3-way `Band` (`Literal["Normal", "Borderline", "Abnormal", "Unbanded"]`) using `normal_range`/`borderline_range` instead of the single `is_abnormal` callable. Keep `missing_information()` unchanged (BR9 is U2's, untouched).

- [x] **Step 5: Repository — open-items read (BR12) and clinician filter (BR17.1).** Replace `Repository.read_abnormal`/`read_view` with a `read_open_items(as_of, clinician=None) -> list[dict]` that selects every row meeting BR12.1–BR12.6 (Borderline/Abnormal always open; pending result-overdue open; Normal/complete/on-time never open; a flagged item always open regardless of band — BR12.4; a reviewed-no-action item stays open — BR12.5; a closed/marked item is excluded — BR12.6, handed off as an `N/A` to U4 since U3 owns no mark storage) and, when `clinician` is given, filters by `ordering_clinician` through the existing parameterised-query path (NFR6.11; same `tuple_`/`bindparam` pattern `repository.py` already uses). Add `find_by_id(result_id) -> dict | None` for item detail (BR17.3).

- [x] **Step 6: Repository tests.** Write/run `tests/test_repository.py` cases for `read_open_items` (each BR12 case) and `find_by_id` (found / not found), and the clinician-filter parameterisation test (NFR6.11: a value containing `'`, `;`, `--` matches nothing, never errors).

- [x] **Step 7: Business logic — overdue clocks (BR13).** Add `days_overdue(row, as_of) -> int | None` to new module `src/resultloop/service/worklist_rules.py` (NFR design's isolated module, logical-components.md): BR13.1's result-overdue formula for a pending result (`as_of - date_ordered - limit + 1`, `limit = result_time_days + 1`), BR13.2's follow-up-overdue formula for a resulted-but-open item (from `date_resulted`), BR13.3 (only one clock per item, uncapped).

- [x] **Step 8: Overdue-clock tests.** Write/run `tests/test_worklist_rules.py` cases for both clocks (on-time vs. overdue, the day-1 edge case per the user-story refinement Q5, and BR13.3's single-clock rule).

- [x] **Step 9: Business logic — priority score (BR14).** Add `score_item(row, as_of, unanswered_contacts) -> tuple[int, list[ScorePart], str, str]` to `worklist_rules.py`: band points (BR14.3), test-type weight×2 for Borderline/Abnormal/any overdue including pending (BR14.2, per functional-design Q2), retest +3 (BR14.4), days-overdue capped at 7 in the score only (BR14.5, uncapped in `days_overdue` display), missing-info +3 (BR14.6), unanswered-contacts +2 each — narrowed to exclude plain Normal/complete items (BR14.7, per functional-design Q3) — and the BR14.8 zero-score guarantee for a Normal/complete/on-time item. `ScorePart` is a small `@dataclass(frozen=True)` (`part`, `points`) matching entities.md's fixed enum.

- [x] **Step 10: Score tests.** Write/run `tests/test_worklist_rules.py` cases: each score part in isolation, the sum (BR14.1), the Normal/complete/on-time zero case (BR14.8), the days-capped-at-7 case, and the narrowed BR14.7 exclusion.

- [x] **Step 11: Business logic — reason/next-step (BR16) and the U4 stub interface.** Add `unanswered_contacts(patient_ids: list[str]) -> dict[str, int]` to `worklist_rules.py` as a stub returning `{}` (0 for every id) until U4 ships (BR14.7, entities.md), called once per worklist query (batched, per functional-design Q3). Add `reason_and_next_step(row, as_of, unanswered_count) -> tuple[str, str]`: BR16.1's FR9-phrase join in table order, BR16.2's unanswered-calls override taking precedence over every other condition's step, BR16.3 (no wording outside FR9).

- [x] **Step 12: Reason/next-step and stub tests.** Write/run `tests/test_worklist_rules.py` cases for BR16.1 (join order), BR16.2 (override precedence), and the stub always returning 0 for every patient_id.

- [x] **Step 13: Business logic — stable ordering (BR15) and `build_worklist_item` (security-design's chokepoint).** Add `sort_items(items) -> list[dict]` (score desc, then date, then patient_id — BR15.1, BR15.2 stability) and `build_worklist_item(row, as_of, unanswered_count) -> dict` to `worklist_rules.py`: the one function that reads `patient_name`, `lab`, `lab_range`, `ordering_clinician` as plain fields (NFR6.12) and assembles every BR17.4 field (entities.md `WorklistItem`) via the functions from Steps 4/7/9/11 — the sole place these are composed, per security-design.md's Q1 decision.

- [x] **Step 14: Ordering/assembly tests.** Write/run `tests/test_worklist_rules.py` cases for `sort_items` (tie-breaking, stability) and `build_worklist_item` (every BR17.4 field present, plain-text round-trip for a value containing `<script>`, per NFR6.12).

- [x] **Step 15: API/endpoint — `GET /worklist` rewrite and `GET /results/{result_id}` (BR17.1, BR17.3).** In `src/resultloop/api/routes.py`: rewrite the `worklist` handler to call `read_open_items` + `worklist_rules.unanswered_contacts` (batched once) + `build_worklist_item` + `sort_items`, with an optional `clinician` query parameter (BR17.1; omitted or `"All"` returns every clinician, per entities.md `WorklistQuery`). Add `GET /results/{result_id}`: calls `find_by_id` + `build_worklist_item`, 404 naming only the requested id (NFR6.13) when not found. In `src/resultloop/api/schemas.py`: grow `WorklistItem` with every BR17.4 field (band 3-way, lab, lab_range, ordering_clinician, date_ordered, days_overdue, score, score_parts, reason, next_step, unanswered_contacts — entities.md), add `ScorePartSchema`. Regenerate `openapi.json` via `scripts/export_openapi.py` (additive; U1/U2's pattern).

- [x] **Step 16: API tests.** Write/run `tests/test_api_worklist.py` (rewritten for the new shape) and a new `tests/test_api_item_detail.py`: BR17.1 (clinician filter, including the SQL-metacharacter case), BR17.3 (found / 404-unknown-id / 404-malformed-id, confirming the body never carries another record's field — NFR6.13), BR17.4 (every field present, as plain text), and the empty-list messages carried from BR17.2. Update `tests/test_contract.py` for the grown `openapi.json` (additive-only, per the existing drift check).

- [x] **Step 17: Documentation and traceability.** Update `code-summary.md` with what was built, deviations, and any test left unexecuted with its reason; write `source-manifest.json`; generate `traceability.json` via `aidlc engine sensor-traceability --stage code-generation --output-path <path> --write-upstream` and map every AC/BR to its implementation file.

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
