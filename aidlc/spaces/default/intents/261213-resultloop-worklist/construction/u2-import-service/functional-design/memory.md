<!-- INVARIANT: examples are single-line HTML comments so a fresh template parses to total=0 (MEMORY_EMPTY). Do NOT un-comment or split across lines. t100 guards this. -->
> This file is kept up to date automatically while the stage runs.

## Interpretations
<!-- example: 2026-05-29T10:14:32Z — chose REST over GraphQL; the consuming team only needs CRUD, revisit if subscriptions land -->
- 2026-12-16T17:19:25Z — AC2.3.4 (quoted text preserved exactly) is assigned to U2 in the story map but the behaviour is unchanged from U1's BR1.4; restated it as BR8.7 so traceability can point at a U2 rule rather than leaving the AC uncovered.
- 2026-12-16T17:19:25Z — Treated the Clear existing confirmation dialog (FR2.2's "This removes all results, marks and patient ledgers. Continue?") as U5's front-end responsibility; the back end clears unconditionally whenever mode is clear_existing and never re-asks.

## Deviations
<!-- example: 2026-05-29T10:14:32Z — skipped the optional caching layer the stage prose suggested; the dataset is small enough that it adds risk -->

## Tradeoffs
<!-- example: 2026-05-29T10:14:32Z — picked TDD over BDD this run; the team is unit-first and the domain is well-understood -->
- 2026-12-16T17:19:25Z — AC2.3.5 (3-second load on the demo environment) is marked Deferred to Build and Test rather than covered by a functional-design rule, since it is a performance NFR (NFR2), not a business rule this stage can state as logic.

## Open questions
<!-- example: 2026-05-29T10:14:32Z — confirm the retention window with compliance before the next stage hardens the schema -->
- 2026-12-16T17:24:55Z — Review iteration 1 (NOT-READY) found: (1) a real BR5.2 contract breach, where the contract table said U2 "replaces" U1's rows_stored/rows_skipped fields instead of adding to them; (2) AC2.3.1 should have targeted BR8.5 (the blank-patient_id rejection) directly rather than leaving it a reverse-only N/A; (3) BR8.6's "unexpected failure" needed a worked example of what does and does not count. Fixed all three in entities.md, rules.md, functional-spec.md and traceability.json; re-review requested as iteration 2.
