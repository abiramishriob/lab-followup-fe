<!-- INVARIANT: examples are single-line HTML comments so a fresh template parses to total=0 (MEMORY_EMPTY). Do NOT un-comment or split across lines. t100 guards this. -->
> This file is kept up to date automatically while the stage runs.

## Interpretations
<!-- example: 2026-05-29T10:14:32Z — chose REST over GraphQL; the consuming team only needs CRUD, revisit if subscriptions land -->

- 2026-12-14T06:45:00Z — Proposed a 10-test catalogue (8 blood tests + 2 scans) with typical adult reference values as illustrative demo data, because the person asked me to research values; framed as non-clinical per the standing rule.
- 2026-12-14T06:45:00Z — Read "result time + 1 buffer day" as ambiguous between result-arrival delay and follow-up delay; asked (Q4) rather than choosing.

## Deviations
<!-- example: 2026-05-29T10:14:32Z — skipped the optional caching layer the stage prose suggested; the dataset is small enough that it adds risk -->

- 2026-12-14T07:40:00Z — Applied test-type weight only to borderline/abnormal/overdue items; the Q9 formula as written would rank normal high-weight results above abnormal low-weight ones, contradicting the confirmed "normal at the bottom". Recorded as an assumption in requirements.md.

## Tradeoffs

- 2026-12-14T07:40:00Z — F4 answer read as "always inform the patient": reviewed-no-action stays open until Contacted/Booked rather than auto-closing (Q7 B), so the app keeps the reminder.
- 2026-12-14T07:40:00Z — F1 "both should be the same" clarified in chat; kept differing lab ranges so UAT-6 stays demonstrable.

## Open questions
<!-- example: 2026-05-29T10:14:32Z — confirm the retention window with compliance before the next stage hardens the schema -->

- 2026-12-14T07:10:00Z — Round 1 left six points open (range display, second overdue clock, "predefined categories", Q7 close-vs-inform conflict, no-response recording, Q11 skip vs approved targets); asked as F1–F6. Person's Q4 example ("3 days, 4 or more is delayed") read as overdue from day result time + 1 inclusive.
