<!-- INVARIANT: examples are single-line HTML comments so a fresh template parses to total=0 (MEMORY_EMPTY). Do NOT un-comment or split across lines. t100 guards this. -->
> This file is kept up to date automatically while the stage runs.

## Interpretations
<!-- example: 2026-05-29T10:14:32Z — chose REST over GraphQL; the consuming team only needs CRUD, revisit if subscriptions land -->
2026-12-17T09:59:42Z — only security-design.md, logical-components.md and traceability.json apply (produces_kinds gates performance/scalability/reliability/observability-design to [service]/[service,ui], and U3's kind is library).
2026-12-17T09:59:42Z — NFR4.1 (U1's general synthetic-fixtures rule) marked N/A in traceability since U3 introduces no new fixture/data path; it was already design-covered by U1's own nfr-design.

## Deviations
<!-- example: 2026-05-29T10:14:32Z — skipped the optional caching layer the stage prose suggested; the dataset is small enough that it adds risk -->
2026-12-17T10:30:00Z — the reviewer found security-design.md's build_worklist_item referenced a `notes` field that WorklistItem never declares (entities.md); the real declared text fields are patient_name, lab, lab_range, ordering_clinician, and Result.followup_note/urgency_note are not exposed on WorklistItem at all. Fixed security-design.md and security-requirements.md (NFR6.12/NFR6.13 wording and Threats table) to name only the fields entities.md actually declares, and clarified U3's endpoints carry no note text. Also tightened the NFR9.9 logging-restraint section to carry forward U1's explicit allow-list wording.

## Tradeoffs
<!-- example: 2026-05-29T10:14:32Z — picked TDD over BDD this run; the team is unit-first and the domain is well-understood -->

## Open questions
<!-- example: 2026-05-29T10:14:32Z — confirm the retention window with compliance before the next stage hardens the schema -->
