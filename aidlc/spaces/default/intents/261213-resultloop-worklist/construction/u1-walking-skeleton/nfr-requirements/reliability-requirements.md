# Reliability Requirements — U1 Walking skeleton (`u1-walking-skeleton`)

Inputs: `construction/u1-walking-skeleton/functional-design/functional-spec.md` (functional-spec), `construction/u1-walking-skeleton/functional-design/rules.md` (rules), `inception/requirements-analysis/requirements.md` (requirements NFR3, NFR8, NFR10), and the answers in `nfr-requirements-questions.md` (Q1, Q2, Q3, confirmed 2026-12-16).

## Availability

U1 runs locally, so it has no availability target. The demo environment's target, smoke check and rollback come with U9 (NFR8). The back end answers `GET /health` while it runs (BR5.3).

## Requirements

| ID | Requirement | Target | Check |
|----|-------------|--------|-------|
| NFR3.1 | Stored results survive closing the browser and restarting the back end (BR4.1). A load is reported successful only after its data is durably written to the database file. The database runs in SQLite's default rollback-journal mode (`journal_mode=DELETE`) with `synchronous=FULL`, set by the storage layer on every connection, so a committed load survives a crash or power loss. | 0 accepted loads lost across a back-end restart | Back-end test: load, restart the app against the same database file, read the worklist |
| NFR3.2 | A load is all or nothing (BR4.2). Removing the old results and storing the new ones happen in one database transaction. A failure part-way leaves the earlier results exactly as they were. | 0 half-applied loads | Back-end test that forces a storage failure mid-load |
| NFR3.3 | A failed load is reported to the coordinator ("The file could not be loaded. Nothing was changed.") and never shown as saved. An unexpected failure on any endpoint answers 500 with `{message}` and changes nothing (BR5.6). | Every failure reaches the screen | Component and back-end tests |
| NFR3.4 | When the back end can't be reached, refuses, or doesn't answer within the time limits (NFR2.3), the page shows a plain message and keeps the last list it showed (BR6.3). | No blank screen on failure | Component tests |
| NFR3.5 | Loads run one at a time, enforced by an exclusive SQLite write transaction (see scalability-requirements). | 0 interleaved loads | Back-end test firing two loads at once from separate connections |
| NFR10.1 | The same stored data always gives the same worklist order: result date, then patient ID, then test type, then row number (BR3.2). | Identical order across repeated reads and reloads of the same file | Back-end test loading the same file twice and comparing order |

## Recovery

- **Back end crashes or restarts:** it starts again on the same database file with nothing lost (NFR3.1).
- **The database file is missing on first run:** it is created empty, and the worklist says "No results loaded yet." (BR3.4).
- **The database file can't be opened or written:** the back end fails at start-up with a message naming the configured location. It doesn't start in a state where loads silently fail.
- Backups aren't needed locally. Clear and reload rebuild everything from the synthetic file. Demo-environment backups are decided in Infrastructure Design.
