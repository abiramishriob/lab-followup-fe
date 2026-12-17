# Functional Design Questions — U3 Worklist rules (`u3-worklist-rules`)

Inputs: `inception/units-generation/unit-of-work.md` (unit-of-work, U3), `inception/units-generation/unit-of-work-story-map.md` (unit-of-work-story-map, US3.1–US3.5), `inception/user-stories/stories.md` (US3.1–US3.5), `inception/requirements-analysis/requirements.md` (FR1, FR5–FR10), `construction/u1-walking-skeleton/functional-design/` and `construction/u2-import-service/functional-design/` (entities.md, rules.md, functional-spec.md).

There is no component catalogue (`inception/domain-design/components.md`): Domain Design was skipped. U3 owns the full catalogue, band decision, open-item rules, both overdue clocks, the priority score, reason and next-step text, stable ordering, the clinician filter, and the worklist and item-detail read endpoints. U1 already set the contract's shapes and listed what U3 adds to the worklist endpoint; U2 used rule IDs BR7–BR10. These questions cover only what was still open for U3.

**Mode:** chat

## Q1. [Architect] The item-detail screen's data source

The mockups show Item detail (S2) as its own screen with its own loading state, separate from the worklist list (decision D2: "Why this rank" lives on S2). The unit brief says U3 owns "the worklist and item-detail read endpoints" (plural), but U1's contract table only ever grew the `GET /worklist` shape — it never pinned a separate detail endpoint.

[Answer]: Add `GET /results/{result_id}`, returning the same item shape as a worklist row (score parts included), 404 for an unknown id. The detail screen needs it for Done items and page refreshes.

## Q2. [Architect] The test-type-weight bonus's scope

FR8's table gives "Test-type weight × 2" for "Borderline, Abnormal or overdue items." A pending result (no value yet, Unbanded) can be result-overdue (FR5.2) before it ever gets a band.

[Answer]: Yes, the test-type weight applies to any overdue item, including a pending result that is result-overdue (FR5.2).

## Q3. [Architect] The U4 interface for unanswered-call counts

The unit brief says U3 "reads unanswered-call counts through an interface that U4 fills (zero until U4 is in)."

[Answer]: Yes, a plain function with a stub returning 0, but batched: `unanswered_contacts(patient_ids) -> dict[patient_id, int]`, one call per worklist query. U3 applies the +2 per contact, only on Borderline, Abnormal, overdue or missing-information items, as U4's brief says, so a Normal complete item still scores 0 (FR8.1). This narrows FR8.4.

## Consolidated Summary Confirmation

- Looks correct
- Request changes

[Answer]: Looks correct
