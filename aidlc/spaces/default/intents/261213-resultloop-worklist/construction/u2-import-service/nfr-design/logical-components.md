# Logical Components — U2 Import service (`u2-import-service`)

Inputs: `construction/u2-import-service/nfr-requirements/` (all seven documents), `construction/u2-import-service/functional-design/functional-spec.md` (functional-spec), `construction/u1-walking-skeleton/nfr-design/logical-components.md` (U1's component inventory, extended here), and the answers in `nfr-design-questions.md` (Q2, confirmed 2026-12-16).

## Component inventory — back end, repo `lab-followup-be`

U2 touches two of U1's components and adds no new one (Q2: matching logic extends the Loader rather than becoming a new sibling service).

| Layer | Component | Change in U2 |
|-------|-----------|---------------|
| Routes | Results route (`POST /results/load`) | Reads and validates `mode` before calling the Loader (security-design); the response shape grows with `results_added`, `results_updated`, `rows_rejected`, `rows_flagged` (functional-spec §2) |
| Service | **Loader (extended)** | Gains: the bulk match-lookup query (performance-design), per-row classification into add/update/reject (BR7.3, BR8.5), the non-blank field merge for updates (BR7.4), missing-information computation (BR9.1–BR9.4), and deciding each row's file-seeded LedgerEntry replacement (BR7.5). Still one read-classify-write pipeline; still hands a finished set of writes to storage in one call. |
| Service | Banding rules | Unchanged; still a pure function the Loader calls per row |
| Storage | Storage module | Gains: the bulk match-lookup query execution, the bulk `UPDATE` for matched Results, the bulk `DELETE`/`INSERT` for LedgerEntry replacement, and the new composite index (tech-stack-decisions). The transaction-control shape (two engines, `BEGIN IMMEDIATE` on the write engine) is unchanged. |

No new service is added. The Worklist reader, App factory, Request middleware and front-end components are all unchanged by U2.

```mermaid
flowchart LR
  subgraph BE["Back end (unchanged process shape)"]
    MW["Request middleware"] --> Routes["Results route"]
    Routes --> Loader["Loader service\n(+ matching, merge, flags, ledger)"]
    Loader --> Banding["Banding rules"]
    Loader --> Storage["Storage module\n(+ match query, bulk update,\nledger replace, composite index)"]
  end
  Storage --> DB[("SQLite file")]
```

Text fallback: the Results route still calls the one Loader service; the Loader now also computes matches, merges and ledger replacement before handing everything to the same storage module, which now also runs the bulk match query and the new bulk write statements against the same database file.

## Failure domains and blast radius (extending U1's table)

| Failure | Domain | Blast radius | Handling |
|---------|--------|--------------|----------|
| Bulk match-lookup query fails or times out | One request | That load only | Caught the same way any other `StorageError` is (reliability-design); the load fails before any write, so nothing changes |
| A row's update conflicts with another row's add (same tuple, inconsistent file) | One row, inside one load | That load's classification | BR7.3's match is keyed by the exact four-field tuple, so this can only happen if the file itself has two rows that fully collide; the second such row simply matches the first's now-pending update in the in-memory lookup table, same as a real duplicate — no special handling needed, this is BR7.4's normal "last value wins" merge applied twice in one load |
| Everything U1 already covers (back end down, bad upload, mid-write failure, database file unusable) | Unchanged | Unchanged | Unchanged; see U1's logical-components.md |

## Isolation and shared resources

Unchanged from U1: the database file is the one shared resource, reached only through the storage module; configuration is read once by the app factory. The in-memory match-lookup table (performance-design) is request-scoped — built fresh per load and discarded after, never shared across requests or cached.

## Verification and CI

Unchanged from U1 (NFR7.1–NFR7.3); U2 adds test cases within the existing coverage floor and CI pipeline, not a new CI step.

## Handed to Infrastructure Design

Unchanged from U1: the storage module remains the one seam for a managed database; the new composite index is a schema detail that Infrastructure Design's chosen engine must also support (every mainstream relational engine does).
