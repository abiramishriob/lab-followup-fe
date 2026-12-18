<!-- INVARIANT: examples are single-line HTML comments so a fresh template parses to total=0 (MEMORY_EMPTY). Do NOT un-comment or split across lines. t100 guards this. -->
> This file is kept up to date automatically while the stage runs.

## Interpretations
<!-- example: 2026-05-29T10:14:32Z — chose REST over GraphQL; the consuming team only needs CRUD, revisit if subscriptions land -->
- 2026-12-17T06:28:14Z — derived the overdue-day formula from AC3.2.2/AC3.2.3's worked examples rather than from FR6.2's "day 0 = 0 days" phrasing alone, since the user-story Q5 refinement ("the first overdue day counts as 1") and the AC examples point to `days_overdue = (as_of - anchor_date - limit) + 1` once the limit is crossed; wrote this as BR13.1/BR13.2 and checked it against both worked examples before generating.
- 2026-12-17T06:28:14Z — person confirmed (Q2) the test-weight ×2 bonus (BR14.2) applies to a pending result-overdue item with no band yet, not only to already-banded Borderline/Abnormal items; written into BR14.2 with the note explaining the settled scope.
- 2026-12-17T06:28:14Z — person confirmed (Q3) FR8.4's "every open item for that patient" is narrowed to exclude a plain Normal/complete/on-time item, so BR12.3/BR14.8's score-0 guarantee always holds; written into BR14.7 with an explicit cross-reference.
- 2026-12-17T06:28:14Z — person confirmed (Q1) a new `GET /results/{result_id}` endpoint for item detail, returning the same WorklistItem shape as a worklist row, rather than relying on a client-cached row; written into BR17.3 with the reasoning (Done-tab and fresh-page-load access) from their answer.

## Deviations
<!-- example: 2026-05-29T10:14:32Z — skipped the optional caching layer the stage prose suggested; the dataset is small enough that it adds risk -->

## Tradeoffs
<!-- example: 2026-05-29T10:14:32Z — picked TDD over BDD this run; the team is unit-first and the domain is well-understood -->
- 2026-12-17T06:28:14Z — kept U1's row_number/test_type tie-breakers out of BR15.1's primary ordering text (score, date, patient_id only, since patient_id is unique per result row in this dataset) rather than carrying all four forward verbatim from U1's BR3.2; noted in BR15.1 as a kept-for-parity fallback rather than a required key, to avoid over-specifying an ordering key that likely never triggers.

## Open questions
<!-- example: 2026-05-29T10:14:32Z — confirm the retention window with compliance before the next stage hardens the schema -->
- 2026-12-17T06:28:14Z — flagged for NFR Requirements: the as-of date for U3's overdue calculations is the back end's own clock (UTC), not the browser's time zone requirements.md's domain-terms section describes for the UI generally; this unit has no access to the browser's zone, so NFR Requirements should confirm or correct this split.
- 2026-12-17T06:28:14Z — flagged for Contract/NFR Design: whether an unbanded-but-flagged item's `band` field is omitted or explicit `null` in the JSON response; entities.md documents the allowed-value change but the wire-format choice is left open.
