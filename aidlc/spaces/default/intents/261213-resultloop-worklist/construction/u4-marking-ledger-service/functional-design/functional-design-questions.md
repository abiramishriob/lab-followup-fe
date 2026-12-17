# Functional Design Questions — U4 Marking and ledger service (`u4-marking-ledger-service`)

Inputs: `inception/units-generation/unit-of-work.md` (unit-of-work, U4), `inception/units-generation/unit-of-work-story-map.md` (US4.1–US4.3, US5.1–US5.2), `inception/user-stories/stories.md` (US4.1–US4.3, US5.1–US5.2), `inception/requirements-analysis/requirements.md` (FR8.4, FR11–FR13, NFR3), `construction/u1-walking-skeleton/` and `construction/u2-import-service/` and `construction/u3-worklist-rules/` (entities.md, rules.md, functional-spec.md, and the already-built code: `routes.py`, `schemas.py`, `tables.py`, `repository.py`, `worklist_rules.py`).

There is no component catalogue (`inception/domain-design/components.md`): Domain Design was skipped. U1 already declared the contract shapes for marking (`POST /marks`, `DELETE /marks/{mark_id}`, `GET /patients/{patient_id}/ledger`, the `Mark`/`LedgerEntry`/`LedgerResponse`/`UndoResponse` schemas, the `ledger_entries` table), and U2 already stores file-seeded `LedgerEntry` rows (source `file`) from `contact_attempts`/`contact_outcome`. U3 stubbed `unanswered_contacts(patient_ids) -> dict[patient_id, int]` (always 0) and wrote `BR12.6` ("a Result with a closing mark is never open") against a `is_open_row` that never checks for one, explicitly handing both off to U4. These questions cover only what U4 still has to settle: how a mark is stored, how closing and undo work, how the ledger and the score connect, and the one contract surface U1 never declared — the Done list.

**Mode:** chat

## Q1. [Architect] How is a mark stored, and how does "closing" reach U3's open-item filter?

`tables.py` already has `ledger_entries` (entry_id, patient_id, result_id, test_type, entry, source, recorded_at) with only file-seeded rows so far. `Mark`'s shape (`mark_id`, `result_id`, `mark`, `marked_at`) matches `LedgerEntry` closely enough that a separate `marks` table would duplicate it.

[Answer]: A coordinator mark of any of the 4 values is one `ledger_entries` row with `source="coordinator"`; `entry_id` doubles as `mark_id` (`POST /marks` returns it as `Mark.mark_id`). "Closing" is never a stored flag on `Result` — `read_open_items` excludes any `result_id` that has a coordinator-sourced row whose `entry` is in {No Action Needed, Booked, Contacted} (a `NOT EXISTS` subquery against `ledger_entries`, evaluated before `worklist_rules.is_open_row`'s per-row checks, since BR12.6 overrides every other BR12 rule). `is_open_row` keeps its current signature; the repository does the exclusion so U3's rule-by-rule logic is untouched. `find_by_id` (item detail) is unaffected — a closed Result is still a valid detail page, reached from the Done tab.

## Q2. [Architect] Double-submit protection (FR11.5) — what makes two quick taps record one mark?

AC4.1.3 double-taps a closing mark (Contacted); FR11.5's own wording ("marking the same item twice") is not limited to closing marks.

[Answer]: Before inserting, look for a coordinator-sourced `ledger_entries` row for the same `(result_id, entry)` whose `recorded_at` is within 2 seconds of `now()`. `recorded_at` is real wall-clock time (`datetime.now(UTC)`), the same precedent U2's loader already uses for file-seeded rows — there is no U3-style injected `as_of` convention at this granularity (U3's `as_of` is a day-granularity `date` used for overdue/scoring math). `now()` is a dependency-injected callable (real time by default, fixed in tests), the ordinary way time-sensitive code is made testable. If a recent match exists, `POST /marks` returns that existing row's `mark_id`/`marked_at` instead of inserting a new one (idempotent 201, not an error) — "one mark is recorded" either way, with no window for the front end to see a failure on a benign double-tap. Accepted limitation: a coordinator who genuinely repeats the same mark on purpose inside the window is also deduplicated; this cannot be told apart from an accidental double-tap and is flagged for NFR Requirements, not fixed here.

## Q3. [Architect] Undo (`DELETE /marks/{mark_id}`) — what can be undone, and what happens to the score/Open-tab position?

FR12.2 undoes a closing mark; FR12.3 undoes an unanswered-contact entry. Neither says anything is undoable for a `source="file"` row.

[Answer]: `DELETE /marks/{mark_id}` deletes the `ledger_entries` row matching that `entry_id` **only when its `source` is `"coordinator"`**; a `file`-sourced id, or one that does not exist, answers 404 (reusing `BR17.3`'s "a 404 names the unknown id" wording from U3, never leaking whether a file-sourced row exists). There is no stored "open/closed" or "score" to roll back: once the closing-mark row (or the unanswered-contact row) is gone, the next worklist/ledger read recomputes everything from what is left — the item reopens at whatever rank its score now gives it (FR12.2), and a removed unanswered-contact row simply stops contributing its +2 (FR12.3). This is the same query-time-recomputation pattern U3 already uses for score and band; U4 adds no new derived/cached field.

## Q4. [Architect] `unanswered_contacts` — what counts, and how does it reach `BR16.2`'s "Call patient again" step?

U3's stub signature is `unanswered_contacts(patient_ids) -> dict[patient_id, int]`, and U3's `BR16.2` already reads "once a patient has at least one unanswered call" from the same data U4 now owns.

[Answer]: The count covers every `ledger_entries` row for that patient with `entry="No response"`, coordinator- or file-sourced alike (FR13.2: file-seeded contact attempts count from the first load, not only coordinator-made ones) — undone rows are gone from the table, so they stop counting automatically (Q3). U3's `worklist_rules.py` is deliberately storage-free (its own docstring says so), so the real count cannot live inside its always-0 `unanswered_contacts` stub, which only ever took a bare id list with no database handle. U4 instead adds `Repository.count_unanswered_contacts(patient_ids)` (one batched, parameterised query); `routes.py`'s two call sites move from `worklist_rules.unanswered_contacts(ids)` to `repository.count_unanswered_contacts(ids)` (the repository is already in scope there) and pass the result into `score_item`/`build_worklist_item` exactly as today. U3's `BR14.7`/`BR16.2` logic and those functions' signatures are untouched — only where the count is sourced from changes, on the same side of the dependency direction as the existing `repository.py` -> `worklist_rules.py` import, so no new circular import.

## Q5. [Architect] The Done list — what does it return, and in what shape, since U1 never declared this endpoint?

The unit brief says U4 "owns... the Done list endpoint," but U1's contract table only ever covers `/worklist`, `/results/{id}`, `/marks`, `/patients/{id}/ledger`. There is no declared shape for it yet.

[Answer]: Add `GET /done` (U4's own new contract surface, agreed with U7 the way U3 agreed `GET /results/{result_id}` with U6): returns closed items only, newest closing-mark first (`ORDER BY ledger_entries.recorded_at DESC`), each carrying enough to render the Done row and its Undo button — `result_id`, `mark_id` (the `ledger_entries.entry_id` to send to `DELETE /marks/{mark_id}`), `mark`, `marked_at`, plus the same display fields a worklist row already has (`patient_name`, `test_type`, `band`, `lab`, `lab_range`, `ordering_clinician`) via a new `DoneItem` schema — no score, reason or next_step, since a closed item is not ranked. No pagination or filtering at Minimal depth (the demo dataset is small); FR12.1 only asks for "newest mark first."

## Q6. [Architect] The patient ledger (`GET /patients/{patient_id}/ledger`) — ordering and an unknown patient

`LedgerResponse`/`LedgerEntry` are already declared (US5.1: "3 entries... newest first").

[Answer]: `ORDER BY recorded_at DESC` over every `ledger_entries` row (coordinator- and file-sourced alike) for that `patient_id`; an unknown or never-seen `patient_id` returns `200` with an empty `entries` list, not a 404 — the patient ID comes from a `Result` row the coordinator is already looking at, not from user-typed input, and AC5.1.2 ("No marks or calls recorded yet") describes it as a normal empty state, not an error.

## Consolidated Summary Confirmation

- Looks correct
- Request changes

[Answer]: Looks correct
