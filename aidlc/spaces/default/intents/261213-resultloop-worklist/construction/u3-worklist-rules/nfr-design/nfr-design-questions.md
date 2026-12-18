# NFR Design Questions — U3 Worklist rules (`u3-worklist-rules`)

Mode: chat (person asked to move fast; answered from the architect's recommendation per this session's standing instruction)

## Q1 [Architect] — Security design structure

U3's security requirements (NFR6.11–NFR6.13, NFR5.2, NFR9.9) need a concrete design shape, not just a requirements list. Two options:

A. A single shared serialization/response-building function the worklist and item-detail endpoints both call, which is the only place that renders file-sourced text fields and builds the 404 body — so the parameterized-query and plain-text-only guarantees are enforced once, in one place, rather than repeated per endpoint.
B. Per-endpoint inline handling, duplicated between the worklist and item-detail handlers.

[Answer]: A. A single shared serialization/response-building function the worklist and item-detail endpoints both call, which is the only place that renders file-sourced text fields and builds the 404 body.

Rationale: a single chokepoint is easier to verify against NFR6.12/6.13 than two independent implementations, and matches U1/U2's existing pattern of one shared response-shaping layer for stored rows.

## Q2 [Architect] — Logical component boundary

Is the worklist-rules logic (scoring, banding, overdue clocks, ordering, reason/step lookup) its own isolated module within the back-end service, with a narrow, explicit interface to the rest of the service (including the stubbed `unanswered_contacts` call out to U4), or does it share a module with the import service (U2) or the eventual marking service (U4)?

[Answer]: Its own isolated module (`worklist_rules` or equivalent), with no shared module with U2's import code or U4's marking code. Its only external dependency is read access to stored Results/WorklistItems and the `unanswered_contacts(patient_ids)` interface U4 fills.

Rationale: U3's functional-design already describes it as "a library used by the back-end service" with one narrow interface to U4; keeping it an isolated module keeps its failure domain (a bug in scoring) from touching import or marking, and keeps it independently testable per the project's component-boundary principle.

## Consolidated Summary Confirmation

This stage's two design decisions: (1) one shared response-building function enforces the security requirements once, for both endpoints; (2) worklist-rules is its own isolated service module with a narrow interface to U4, sharing nothing with U2 or U4's own modules.

Options:
- Looks correct
- Request changes

[Answer]: Looks correct
