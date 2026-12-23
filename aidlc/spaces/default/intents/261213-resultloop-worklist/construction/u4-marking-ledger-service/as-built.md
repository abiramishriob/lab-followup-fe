# As-built record: U4 Marking and ledger service

> **Written after the build, on 2026-12-23, by reading the merged code and tests.** This is not an AI-DLC stage output. No AI-DLC questions, plan approval, review or gate took place for this work, and `aidlc-state.md` and the audit log are unchanged. See `../AS-BUILT-NOTE.md`.

**Stories:** US4.1, US4.2, US4.3, US5.1, US5.2 (back-end part)
**Design:** `functional-design/functional-spec.md` and `rules.md`, approved 2026-12-17
**Code:** `lab-followup-be`, commit `87e8111`, merged in pull request #3

## What was built

| Endpoint | What it does |
| --- | --- |
| `POST /marks` | Saves one of the four marks. A repeat of the same mark on the same item within 2 seconds returns the first one. |
| `DELETE /marks/{mark_id}` | Undoes a coordinator's mark. Unknown IDs and entries from the file both get the same 404. |
| `GET /done` | Lists closed items, newest first. |
| `GET /patients/{patient_id}/ledger` | Lists every mark and unanswered contact, newest first. An unknown patient gets an empty list. |

| File | Change |
| --- | --- |
| `src/resultloop/api/routes.py`, `schemas.py` | The four endpoints and the `DoneItem` and `DoneResponse` shapes |
| `src/resultloop/storage/repository.py` | `insert_mark`, `delete_mark`, `read_done_items`, `read_ledger`, `count_unanswered_contacts` |
| `src/resultloop/storage/tables.py`, `engine.py` | The `ix_ledger_patient` index, also added to existing databases at start-up |
| `src/resultloop/main.py` | A clock that tests can set |
| `openapi.json` | The updated contract |

## Design choices seen in the code

- "Closed" is never stored. An item is closed while a coordinator's closing mark exists for it, so Undo only has to delete that entry.
- The double-tap check and the insert share one `BEGIN IMMEDIATE` transaction, so two taps at once cannot both be saved.
- The unanswered count is read from storage and passed to U3's scoring, which did not change.

## Rules check

Tests are in `tests/test_api_marks.py`.

| Rule | Status | Test or note |
| --- | --- | --- |
| BR18.1, BR18.2 Closing marks | Met | `test_mark_returns_201_and_a_closing_mark_leaves_the_open_list` |
| BR18.3 No response stays open | Met | `test_no_response_does_not_close_and_raises_the_score` |
| BR18.4 Any mark on any band | Met | `test_every_closing_mark_closes_and_any_band_is_accepted` |
| BR18.5 Double tap | Met | `test_double_tap_within_two_seconds_is_one_mark` |
| BR19.1 Done list | Met | `test_done_lists_closed_items_newest_first_and_never_no_response` |
| BR19.2 Undo reopens the item | Partly | `test_undo_a_closing_mark_reopens_the_item`. See gap 1. |
| BR19.3 Undo removes the +2 | Met | `test_undo_no_response_removes_its_two_points` |
| BR19.4 Only coordinator entries | Met | `test_undo_404_for_unknown_and_for_file_sourced_ids_alike` |
| BR20.1, BR20.2 Ledger | Met | `test_ledger_lists_newest_first_and_unknown_patient_is_empty` |
| BR20.3, BR20.4 File contacts count | Met | `test_file_seeded_no_response_counts_like_a_coordinator_one` |

## Gaps

1. **An item closed twice needs two undos.** The API accepts a second closing mark on an item that is already closed. Undoing the newer one leaves the older one, so the item stays closed. A throwaway test on 2026-12-23 confirmed this.
2. **"Reached" contacts do not show in the ledger (AC5.2.2).** The score is correctly unchanged, but the ledger is empty. The approved design already listed this as a known gap.
3. **The Done list has no patient ID.** `DoneItem` carries the name only, which affects FR16.2 on the Done tab.
4. **Not designed or reviewed under AI-DLC:** the non-functional requirements stage was started but not finished, and the later stages were not run.
