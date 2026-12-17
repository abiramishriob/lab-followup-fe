# Performance Requirements — U2 Import service (`u2-import-service`)

Inputs: `construction/u2-import-service/functional-design/functional-spec.md` (functional-spec), `construction/u2-import-service/functional-design/rules.md` (rules BR7–BR10), `construction/u1-walking-skeleton/nfr-requirements/performance-requirements.md` (U1's local budgets for a replace load), `inception/requirements-analysis/requirements.md` (requirements NFR2), and the answers in `nfr-requirements-questions.md` (Q1, confirmed 2026-12-16).

U1 set local budgets for a replace load (300 rows under 1 s, 5,000 rows under 5 s). U2 keeps those same budgets for both modes, because add_on_top's per-row lookup is met with an index rather than a relaxed target (Q1).

| ID | Requirement | Target | How it is checked |
|----|-------------|--------|-------------------|
| NFR2.7 | A `clear_existing` load (functional-spec WF2) | Same as U1's replace budget: 300 rows under 1 s, 5,000 rows under 5 s, measured locally | Back-end test timing a 300-row and a 5,000-row synthetic `clear_existing` load |
| NFR2.8 | An `add_on_top` load, any mix of new and matched rows (functional-spec WF3) | 300 rows under 1 s, 5,000 rows under 5 s, measured locally, including the worst case where every row matches a stored Result | Back-end test timing a 300-row and a 5,000-row `add_on_top` load against a fully pre-populated table of matching rows |
| NFR2.9 | The duplicate-match lookup (BR7.3), run once per row | Under 5 ms per row at the 5,000-row upper bound, backed by a composite index on (patient_id, test_type, date_ordered, lab) | Back-end test measuring per-row lookup time with the index in place; a second run with the index dropped documents the regression it prevents |

## Notes

- The index in NFR2.9 is a storage-layer detail, not a contract change: it speeds up BR7.3's match lookup and is carried in `tech-stack-decisions.md`.
- NFR2's mark target (a mark updates the list in under 1 s) has nothing to measure in U2: marking stays "Not implemented yet" until U4.
- The AWS demo environment's measured target is still NFR2 itself; these are the local budgets that leave room for it, exactly as U1 set out.
