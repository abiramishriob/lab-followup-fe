# Functional Specification — U2 Import service (`u2-import-service`)

Inputs: `inception/units-generation/unit-of-work.md` (unit-of-work, U2), `inception/units-generation/unit-of-work-story-map.md` (unit-of-work-story-map, US2.2–US2.4), `inception/user-stories/stories.md` (US2.2–US2.4), `inception/requirements-analysis/requirements.md` (FR2–FR5), `construction/u1-walking-skeleton/functional-design/functional-spec.md` (U1 contract), `entities.md`, `rules.md`, and the answers in `functional-design-questions.md` (Q1–Q8, confirmed 2026-12-16).

## 1. What this unit delivers

U2 turns U1's one-shot "load always replaces everything" into the full import behaviour: a choice between Clear existing and Add on top, duplicate matching and merging, missing-information flags with the richer value parsing FR4 and FR1.3 ask for, refusal messages and limits, and the fuller load summary FR2.5 needs. It does not change banding beyond what U1 already decided (U3 owns the full Normal/Borderline/Abnormal split); it does not touch marks, the ledger's read side, or the worklist's ranking (U3/U4).

## 2. Contract (U1 subset + U2's additions)

U2 fills in exactly the additions U1's functional-spec already reserved for it (section "What later units add to load and worklist"): it **adds** `mode` to the request and `results_added`/`results_updated`/`rows_rejected`/`rows_flagged` to the response. It does not remove a U1 field from the request or response shape (BR5.2): `rows_read` stays as U1 defined it, and U1's `rows_stored`/`rows_skipped` fields stay in the response too, computed from U2's finer-grained counts (`rows_stored = results_added + results_updated`; `rows_skipped = count(rows_rejected)`), so a front end built to U1's `LoadReport` alone keeps reading the same two fields unchanged, while U2's fields are additions a client may also read.

| Operation | Path | U2 behaviour | Request additions | Response additions |
|-----------|------|---------------|--------------------|---------------------|
| Load results | `POST /results/load` | Built out: mode, duplicate matching, refusals, summary | `mode: "clear_existing" \| "add_on_top"` (required); the CSV file (unchanged) | adds `results_added`, `results_updated`, `rows_rejected: [{row_number, reason}]`, `rows_flagged`; keeps U1's `rows_read`, `rows_stored`, `rows_skipped` (now derived, never dropped) |
| Worklist | `GET /worklist` | No change in U2 | — | — (U2 adds nothing to worklist; `missing_information` on an item is U3's addition, since U2's unbanded rows do not appear in U1/U2's Abnormal-only list, BR3.1) |

`Clear` (`POST /results/clear`, declared 501 by U1) stays 501: Q4 carries Clear existing on the load call itself, so this unit never builds the separate clear endpoint. It remains reserved for a later unit that might need it standalone; none currently does.

### Errors

Extends U1's `{message}` error shape with the refusal messages Group 8 names.

| Condition | Status | Message |
|-----------|--------|---------|
| mode missing or invalid (BR7.1) | 400 | "A load must say whether to clear existing results or add on top." |
| Empty file (BR8.1) | 400 | "The file is empty." |
| Not valid CSV (BR8.2) | 400 | "The file is not a valid CSV file." |
| Missing patient_id header (BR8.3) | 400 | "The file is missing its header row or the patient_id column." |
| Over 5 MB / 5,000 rows (BR8.4) | 413 | "Files are limited to 5 MB and 5,000 rows." |
| Unexpected failure during storing (BR8.6) | 500 | "The file could not be loaded. Nothing was changed." (unchanged from U1) |

## 3. Workflows

### WF1 — Load a file with a mode (US2.2, US2.3; BR7.1–BR7.5, BR8.1–BR8.6, BR9.1–BR9.4, BR10.1–BR10.2)

1. Receive the upload: the file and `mode`.
2. Refuse per BR7.1 (bad/missing mode), BR8.1 (empty), BR8.2 (not CSV), BR8.4 (size/row limits) — stop here on any refusal, nothing stored changes.
3. Parse the header; refuse per BR8.3 if `patient_id` is not a column.
4. For each data row, in file order:
   a. If `patient_id` is blank, classify rejected (BR8.5) with reason "No patient ID"; continue to the next row.
   b. Otherwise, if `mode = add_on_top`, look for a stored Result matching on `patient_id`, `test_type`, `date_ordered`, `lab` (BR7.3). If found, classify updated; else classify added.
   c. Compute `missing_information` for the row (BR9.1, using BR9.2–BR9.4 for value and date checks) independently of (b).
   d. Compute band from the merged/new row exactly as U1's BR2.1/BR2.2 do.
5. If `mode = clear_existing`, delete every stored Result, Mark and LedgerEntry (BR7.2).
6. In one transaction: apply step 5's deletions (if any); store every added and updated Result; for every added or updated Result, replace its file-seeded LedgerEntries from the row's `contact_attempts`/`contact_outcome` (BR7.5).
7. On an unexpected failure during step 6, roll back entirely and answer the 500 of section 2 (BR8.6).
8. On success, answer 200 with the LoadReport: `rows_read`, `rows_stored`, `rows_skipped`, `results_added`, `results_updated`, `rows_rejected`, `rows_flagged` (BR10.2).
9. Log the load's row counts (BR5.4, U1), extended with `results_added`/`results_updated`/`rows_flagged` alongside U1's kept `rows_stored`/`rows_skipped`.

### WF2 — Clear existing (US2.2; BR7.1, BR7.2, BR8.6)

Not a separate endpoint call (Q4): this is WF1 with `mode = clear_existing`, step 5 always running before step 6's single transaction. The front end's own confirmation ("This removes all results, marks and patient ledgers. Continue?") happens before the call is made at all; the back end does not ask again.

### WF3 — Add on top with a duplicate (US2.2; BR7.3–BR7.5, AC2.2.2, AC2.2.3)

WF1 with `mode = add_on_top` where step 4b finds a match. The matched Result is updated field-by-field (BR7.4: only the incoming row's non-blank fields win), its mark and ledger links are untouched, and its file-seeded ledger entries are replaced rather than appended to (BR7.5), so reloading the same file twice never doubles a contact count.

### WF4 — A row with missing information (US2.4; BR9.1–BR9.4)

WF1's step 4c in detail: `missing_information` lists, in order, "Unknown test type" when `test_type` is not one of the 10 catalogue names; "date_ordered" when that field is blank, unreadable, or after today; "value" when `date_resulted` is present but the value fails to read for its test type's rules (BR9.2 scan formats, BR9.3 unit match, or U1's plain numeric/date-resulted checks). The row is still stored (added or updated) and still counted in `rows_flagged`; it is never rejected for this alone (only BR8.5's blank `patient_id` rejects a row).

## 4. States

### Result lifecycle (U2 additions to U1's)

```
[not stored] --(new row, no match, patient_id present)--> [stored, added]
[stored] --(matching row arrives, add_on_top)--> [stored, updated (non-blank fields merged)]
[stored] --(mode = clear_existing)--> [not stored]
[any row, blank patient_id] --(rejected)--> [not stored, counted in rows_rejected]
```
<!-- Text fallback: a new row with a readable patient_id is stored as added, unless it matches a stored result under add_on_top (then updated); clear_existing removes every stored result first; a blank patient_id is never stored and is counted rejected. -->

`missing_information` is independent of this lifecycle: it is computed on every stored row (added or updated) and never changes whether the row is stored.

## 5. Entity relationships (derived from `entities.md`)

```mermaid
erDiagram
    RESULT ||--o{ LEDGER_ENTRY : "file-seeded entries"
    RESULT {
        text patient_id
        text test_type
        text date_ordered
        text lab
        list missing_information
    }
    LOAD_REPORT ||--o{ REJECTED_ROW : lists
    LOAD_REQUEST {
        enum mode
    }
```
<!-- Text fallback: a Result can have zero or more file-seeded LedgerEntries; a LoadReport lists zero or more RejectedRows; LoadRequest carries the new mode field. -->

## 6. Rules summary (derived from `rules.md`)

| Group | Covers |
|-------|--------|
| 7 | Clear existing / Add on top: mode, deletion, matching, field-level merge, ledger replacement |
| 8 | Refusal messages, size/row limits, blank-patient_id rejection, transaction scope |
| 9 | Missing-information reasons, scan-value formats, unit check, date checks |
| 10 | Row classification order and the load summary totals |

## 7. Assumptions

- [assumption] The front end's Clear existing confirmation dialog (FR2.2) is U5's responsibility; the back end clears unconditionally on `mode = clear_existing` and does not ask again. Without this, Q4's single-call design would need a second round trip.
- [assumption] "No patient ID" is U2's only rejection reason; every other data issue (unreadable test type, bad date, wrong unit) is a flag, not a rejection, so the row is still stored and visible once it is banded (or not).
- [assumption] File-seeded ledger entries carry the load's own timestamp for `recorded_at`, since the file has no timestamp for a contact attempt (FR13.2 names no such field).

## 8. Settled in later stages

- Worklist filtering, scoring and the open-item rules that use `missing_information` (FR5.4, FR8) are U3's.
- Reading the ledger back (`GET /patients/{id}/ledger`) and coordinator-made entries are U4's.
- The Clear confirmation dialog and the load summary panel's screen are U5's (US2.2, US2.3 front-end half).
