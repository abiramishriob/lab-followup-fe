# Unit–Story Map — ResultLoop MVP

Inputs: `inception/user-stories/stories.md` (stories), `unit-of-work.md`, `unit-of-work-dependency.md`, `inception/refined-mockups/mockups.md`.

Each story is listed with every unit that builds part of it. A story split across a back-end and a front-end unit is done when both are merged.

| Story | Units | Directories | Cross-cutting | Reached through |
|-------|-------|-------------|---------------|-----------------|
| US1.1 | U1 | u1-walking-skeleton | | |
| US1.2 | U1 | u1-walking-skeleton | | |
| US1.3 | U1 | u1-walking-skeleton | Both repos | |
| US1.4 | U1 | u1-walking-skeleton | Both repos | |
| US2.1 | U1 | u1-walking-skeleton | Both repos | |
| US2.2 | U2; U5 | u2-import-service; u5-load-screen | BE + FE | |
| US2.3 | U2; U5 | u2-import-service; u5-load-screen | BE + FE | |
| US2.4 | U2; U6 | u2-import-service; u6-worklist-screens | BE + FE | |
| US3.1 | U3; U6 | u3-worklist-rules; u6-worklist-screens | BE + FE | |
| US3.2 | U3; U6 | u3-worklist-rules; u6-worklist-screens | BE + FE | |
| US3.3 | U3; U6 | u3-worklist-rules; u6-worklist-screens | BE + FE | |
| US3.4 | U3; U6 | u3-worklist-rules; u6-worklist-screens | BE + FE | |
| US3.5 | U3; U6 | u3-worklist-rules; u6-worklist-screens | BE + FE | |
| US3.6 | U5; U6; U7 | u5-load-screen; u6-worklist-screens; u7-marking-ledger-screens | All FE screens | |
| US4.1 | U4; U7 | u4-marking-ledger-service; u7-marking-ledger-screens | BE + FE | |
| US4.2 | U4; U7 | u4-marking-ledger-service; u7-marking-ledger-screens | BE + FE | |
| US4.3 | U4; U7 | u4-marking-ledger-service; u7-marking-ledger-screens | BE + FE | |
| US5.1 | U4; U7 | u4-marking-ledger-service; u7-marking-ledger-screens | BE + FE | |
| US5.2 | U4; U7 | u4-marking-ledger-service; u7-marking-ledger-screens | BE + FE | |
| US6.1 | U8 | u8-demo-data-acceptance | | interface |
| US6.2 | U6 | u6-worklist-screens | Footer on every screen | |
| US6.3 | U9 | u9-aws-deployment | Both repos | interface |
| US6.4 | U8 | u8-demo-data-acceptance | | interface |
| US6.5 | U8 | u8-demo-data-acceptance | Both repos | interface |

The packaging units (U8, U9) are reached by the pod through the test runner and CI, so their rows say `interface`. U3 (library) is always paired with U6, which builds its screens.

## Order of work inside each unit

| Unit | Inside the unit |
|------|-----------------|
| U1 | Scaffolds → CI → contract skeleton → storage → load (minimal) → worklist (minimal) → bare list page → end-to-end command |
| U2 | Parsing and value formats → missing-information flags → refusals and limits → duplicates and Add on top → Clear existing (all or nothing) → summary |
| U3 | Catalogue → bands → open items → overdue clocks → score and parts → reason and next step → ordering → filter → endpoints |
| U4 | Closing marks → Done list → Undo → No response → ledger → feed into score |
| U5 | Form → Clear dialog → loading → summary → refusals |
| U6 | Open tab table → states → clinician filter → Item detail and Why this rank → tablet → phone cards → footer |
| U7 | Mark buttons → Undo snackbar → No response → Done tab → ledger screen → error states |
| U8 | Generator → fixed file and key → UAT tests → demo script |
| U9 | Deploy workflows → environment → smoke check → rollback rehearsal |

## Coverage check

- All 24 stories have at least one unit.
- Every unit has at least one story: U1 (5), U2 (3), U3 (5), U4 (5), U5 (3), U6 (8), U7 (6), U8 (3), U9 (1).
- Every screen and control in the mockups has an owning unit (see `unit-of-work.md`, Screen ownership).
