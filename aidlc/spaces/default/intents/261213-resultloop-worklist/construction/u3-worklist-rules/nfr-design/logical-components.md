# Logical Components — U3 Worklist rules (`u3-worklist-rules`)

Inputs: `construction/u3-worklist-rules/nfr-requirements/` (security-requirements, tech-stack-decisions, traceability), `construction/u3-worklist-rules/functional-design/functional-spec.md` and `rules.md` (BR11–BR17), `construction/u2-import-service/nfr-design/logical-components.md` (the component inventory U3 extends), and the answers in `nfr-design-questions.md` (Q2, confirmed 2026-12-17).

## Component inventory — back end, repo `lab-followup-be`

Per Q2, U3's logic is its own isolated module (`worklist_rules`), not folded into the Loader (U2) or the eventual marking service (U4). It adds one new component and extends one existing one.

| Layer | Component | Change in U3 |
|-------|-----------|---------------|
| Routes | **Worklist route (new)** | `GET /worklist?clinician=...` and `GET /results/{result_id}` (BR17.1, BR17.3); both call the same `worklist_rules.build_worklist_item` |
| Service | **Worklist rules (new, isolated module)** | Band decision (BR11), open-item rules (BR12), both overdue clocks (BR13), priority score and its parts (BR14), stable ordering (BR15), reason/next-step precedence (BR16); the one shared response-building function `build_worklist_item` (security-design, Q1); calls out to U4's `unanswered_contacts(patient_ids)` interface (stubbed, returns 0 until U4 ships) |
| Service | Loader (U1/U2) | Unchanged; U3 does not touch the Loader's read-classify-write pipeline |
| Storage | Storage module | Gains: the read-only worklist query (filtered by `ordering_clinician` when `clinician` is supplied) and the by-id lookup for item detail; both go through the existing parameterised-query path, no new write path |

No existing component gains a write capability; no component shared with U2 or U4.

```mermaid
flowchart LR
  subgraph BE["Back end (unchanged process shape)"]
    MW["Request middleware"] --> Routes["Worklist route\n(new)"]
    Routes --> Worklist["Worklist rules\n(new, isolated module)"]
    Worklist --> U4Stub["unanswered_contacts()\n(U4 interface, stubbed)"]
    Worklist --> Storage["Storage module\n(+ worklist query,\n+ by-id lookup)"]
    LoaderOld["Loader (U1/U2)"] -. unchanged, no shared code .-> Worklist
  end
  Storage --> DB[("SQLite file")]
```

Text fallback: a new Worklist route calls the new, isolated Worklist rules module, which reads through the storage module's existing parameterised-query path and calls out to U4's stubbed interface; it shares no code with the Loader.

## Failure domains and blast radius (extending U2's table)

| Failure | Domain | Blast radius | Handling |
|---------|--------|--------------|----------|
| `unanswered_contacts` stub (or U4's real implementation) raises or times out | One worklist request | That request only | Caught the same way any other service-layer error is (reliability-design, unchanged pattern); a Normal/complete item still scores correctly without the +2 bonus rather than failing the whole request — this is a design note for Infrastructure/Build-and-Test, not a new BR |
| A bug in scoring (BR14) or band decision (BR11) | The worklist-rules module only | Affects ranking/reason display, never storage; U3 writes nothing, so a scoring bug cannot corrupt stored data | Isolated module boundary (Q2) keeps this from touching the Loader or U4's marking logic |
| Everything U1/U2 already cover (back end down, bad upload, mid-write failure, database file unusable) | Unchanged | Unchanged | Unchanged; see U1's and U2's logical-components.md |

## Isolation and shared resources

Unchanged from U1/U2: the database file is the one shared resource, reached only through the storage module. The worklist-rules module holds no state between requests — band/score/ordering are recomputed fresh on every call from the stored rows and the current `as_of` (server UTC clock, per tech-stack-decisions.md), never cached or carried across requests.

## Verification and CI

Unchanged from U1/U2 (NFR7.1–NFR7.3); U3 adds test cases within the existing coverage floor and CI pipeline, not a new CI step.

## Handed to Infrastructure Design

Unchanged from U1/U2: the storage module remains the one seam for a managed database. U3 introduces no new infrastructure need (tech-stack-decisions.md); Infrastructure Design's chosen engine needs no change to support U3's read-only queries.
