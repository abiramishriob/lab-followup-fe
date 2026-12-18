# Tech Stack Decisions — U3 Worklist rules (`u3-worklist-rules`)

U3 makes no new library, infrastructure, or data-store decisions. Per the confirmed answer to Q2 in `nfr-requirements-questions.md`, the score, band, overdue-clock, and ordering computations in BR11–BR16 are pure Python over rows the service has already fetched — no additional database round trip per worklist item, and no new index needed at the demo scale (~300 rows) that NFR2's 3-second target already budgets for (see "Carried forward unchanged from U1" below). If the clinician filter (BR17.1) benefits from an index later, it is added to the existing `ordering_clinician` column; not needed now.

## Settled here (deferred from functional-spec.md §8)

- **As-of-date clock source**: the server's UTC clock, not the browser's. Both overdue clocks (BR13.1, BR13.2) and the score's day-count (BR14.5) compute from `as_of`, which the back end sets from its own clock on every request; the front end never supplies or overrides it. This matches U1/U2's existing single-source-of-truth pattern for stored timestamps and resolves the time-zone assumption functional-spec.md §7 flagged.
- **Worklist/item-detail response-time target**: no target beyond NFR2's blanket 3-second figure is needed. Both endpoints are covered by the same request NFR2 already budgets (load-and-show-worklist); item detail is a single-row lookup, strictly cheaper, so it carries no separate target.
- **Concurrent reads**: U3 adds no write path and holds no state between requests; each worklist or item-detail call opens its own read-only SQLAlchemy session over rows as they stand at that moment, the same per-request session pattern U1/U2 already use. No locking or isolation decision is needed beyond what the existing storage layer provides.

## Carried forward unchanged from U1

| Decision | Why it still holds |
|----------|---------------------|
| Python / FastAPI back end | U3 is a library called by the existing service; no new runtime |
| SQLAlchemy 2.0 Core over SQLite | U3 reads through the existing storage layer; see NFR6.11 in `security-requirements.md` |
| `uv` for dependency management | No new dependency added |
| pytest / pytest-cov for back-end tests | Unchanged test tooling |
| Ruff for linting and formatting | Unchanged |
| React / TypeScript front end, Vitest + React Testing Library | U3 produces no UI; front-end stack is unaffected |

## Not decided here

- Whether the `ordering_clinician` column needs an index is deferred until real usage shows it is needed; not a demo-scale concern.
- U4's eventual `unanswered_contacts` implementation (storage, if any) is U4's decision; U3 only defines the interface it calls (entities.md, BR14.7).
