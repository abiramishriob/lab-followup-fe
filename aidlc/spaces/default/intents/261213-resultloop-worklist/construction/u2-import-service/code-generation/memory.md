<!-- INVARIANT: examples are single-line HTML comments so a fresh template parses to total=0 (MEMORY_EMPTY). Do NOT un-comment or split across lines. t100 guards this. -->
> This file is kept up to date automatically while the stage runs.

## Interpretations
<!-- example: 2026-05-29T10:14:32Z — chose REST over GraphQL; the consuming team only needs CRUD, revisit if subscriptions land -->
- 2026-12-17T00:00:00Z — `find_matches` was written to return the full stored row per matched tuple, not just `result_id` as the plan's literal signature said, because BR7.4's merge needs the matched row's other field values to build the merged row; it stays the one chunked bulk query performance-design describes, just selecting every column.

## Deviations
<!-- example: 2026-05-29T10:14:32Z — skipped the optional caching layer the stage prose suggested; the dataset is small enough that it adds risk -->
- 2026-12-17T00:00:00Z — The plan's "Touches" list omitted `service/upload_reader.py`; it needed a necessary change (`read_csv_upload` now also returns the requested `mode`, since the multipart stream is read exactly once) that the plan should have named. Fixed during the build, not silently.
- 2026-12-17T00:00:00Z — The build's first pass carried over U1's old BR8.1-8.3 refusal wording ("The file could not be read as CSV text.", "The file has no patient_id column.") instead of this Unit's own approved rules.md wording, and had no distinct empty-file check at all. Caught before completion and corrected in a second pass (exact BR8.1-8.3 strings now match rules.md verbatim); the plan should have included an explicit step for this reconciliation, which I missed when writing it.

## Tradeoffs
<!-- example: 2026-05-29T10:14:32Z — picked TDD over BDD this run; the team is unit-first and the domain is well-understood -->

## Open questions
<!-- example: 2026-05-29T10:14:32Z — confirm the retention window with compliance before the next stage hardens the schema -->
