# Unit Dependencies — ResultLoop MVP

Inputs: `unit-of-work.md`, `inception/requirements-analysis/requirements.md` (requirements), `inception/user-stories/stories.md`, and `units-generation-questions.md` (Q3: parallel work allowed after U1).

This document records what depends on what. The build order and critical path are chosen in Delivery Planning.

## Dependency graph

```mermaid
flowchart LR
  U1[U1 Walking skeleton] --> U2[U2 Import service]
  U1 --> U3[U3 Worklist rules]
  U3 --> U4[U4 Marking and ledger service]
  U2 --> U5[U5 Load screen]
  U3 --> U6[U6 Worklist and detail screens]
  U4 --> U7[U7 Marking, Done and ledger screens]
  U6 --> U7
  U5 --> U8[U8 Demo data and acceptance]
  U6 --> U8
  U7 --> U8
  U1 --> U9[U9 AWS deployment]
```

Text version (arrow = "is needed by"): U1 is needed by U2, U3 and U9. U3 is needed by U4 and U6. U2 is needed by U5. U4 and U6 are needed by U7. U5, U6 and U7 are needed by U8.

## Edges and why

| Unit | Depends on | Why |
|------|-----------|-----|
| U1 | — | First integrated slice |
| U2 | U1 | Extends U1's load endpoint, storage and contract |
| U3 | U1 | Reads results stored by U1's model; extends the worklist endpoint |
| U4 | U3 | Marks close the open items U3 decides; unanswered calls feed U3's score |
| U5 | U2 | Calls the full load endpoint and shows its summary and refusals |
| U6 | U3 | Shows the bands, scores, reasons and steps U3 returns |
| U7 | U4, U6 | Calls mark/undo/ledger endpoints; acts on rows and detail built in U6 |
| U8 | U5, U6, U7 | UAT tests run end to end through the screens (and so through all back-end units) |
| U9 | U1 | Deploys the two deployables U1 creates |

```yaml
units:
  - name: u1-walking-skeleton
    kind: service
    depends_on: []
  - name: u2-import-service
    kind: service
    depends_on: [u1-walking-skeleton]
  - name: u3-worklist-rules
    kind: library
    depends_on: [u1-walking-skeleton]
  - name: u4-marking-ledger-service
    kind: service
    depends_on: [u3-worklist-rules]
  - name: u5-load-screen
    kind: ui
    depends_on: [u2-import-service]
  - name: u6-worklist-screens
    kind: ui
    depends_on: [u3-worklist-rules]
  - name: u7-marking-ledger-screens
    kind: ui
    depends_on: [u4-marking-ledger-service, u6-worklist-screens]
  - name: u8-demo-data-acceptance
    kind: packaging
    depends_on: [u5-load-screen, u6-worklist-screens, u7-marking-ledger-screens]
  - name: u9-aws-deployment
    kind: packaging
    depends_on: [u1-walking-skeleton]
```

## Integration points

| Between | How | What crosses |
|---------|-----|--------------|
| U5 ↔ U2 | REST, OpenAPI contract | CSV upload with mode (add / clear); load summary, rejected rows, refusal reason |
| U6 ↔ U3 | REST, OpenAPI contract | Worklist items (rank, patient, test, value, unit, band, lab, lab range, clinician, days overdue, reason, next step, score and parts); clinician list and filter |
| U7 ↔ U4 | REST, OpenAPI contract | Mark (item, mark), undo, No response, Done list, patient ledger entries |
| U4 → U3 | In-process interface in the back end | Unanswered-call count per patient |
| U2 → U3, U4 | Shared storage in the back end | Stored results; file-seeded contact attempts |
| U8 → all | Test data file; Playwright against both apps | Planted rows and expected screen results |
| U9 → U1 outputs | CI deploy workflows | Front-end static build, back-end service image |

## Parallel work

After U1 these sets have no edges between them and can be built at the same time, each with only its own dependencies in place:

- **Back end:** U2 and U3 in parallel (two back-end people), then U4.
- **Front end:** U5 (once U2 is in) and U6 (once U3 is in) in parallel, then U7.
- **Deployment:** U9 at any time after U1.

Because front-end units depend on back-end units, the front-end person can start each screen against the agreed contract and finish it once the back-end unit merges; Delivery Planning decides how to overlap them.

## Walking skeleton

U1 is the first unit in every valid order. It runs before every other unit because it carries its own minimal versions of everything the path needs: scaffold, storage, a load endpoint, minimal abnormal banding, a worklist endpoint and a bare list page. It is verified by the single local end-to-end command named in team-practices.
