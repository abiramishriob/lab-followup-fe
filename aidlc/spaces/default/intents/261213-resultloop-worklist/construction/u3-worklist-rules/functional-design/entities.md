# Entities — U3 Worklist rules (`u3-worklist-rules`)

Inputs: `inception/units-generation/unit-of-work.md` (unit-of-work, U3), `inception/units-generation/unit-of-work-story-map.md` (unit-of-work-story-map, US3.1–US3.5), `inception/requirements-analysis/requirements.md` (FR1, FR5–FR10), `inception/user-stories/stories.md` (US3.1–US3.5), `construction/u1-walking-skeleton/functional-design/entities.md`, `construction/u2-import-service/functional-design/entities.md`, and the answers in `functional-design-questions.md` (Q1–Q3, confirmed 2026-12-17).

There is no component catalogue (`inception/domain-design/components.md`): Domain Design was skipped. U3 extends U1's `CatalogueEntry` and `WorklistItem` with the full catalogue and priority logic; it reads U2's `Result` (band, `missing_information`) and U4's unanswered-contact counts through a stub interface (zero until U4 is built). U3 introduces no new stored entity: it is a library of read-time computation over data U1/U2 already store.

All data is synthetic. Bands and scores here are demo sorting rules, never clinical interpretation (project rules, NFR5).

```yaml
entities:
  - name: CatalogueEntry
    description: >
      Reference data for one of the 10 test types (FR1). U1 used only the
      unit, value kind and Abnormal limit. U3 adds the full table: Normal and
      Borderline limits, result time and weight.
    stored: false
    extends: u1-walking-skeleton/CatalogueEntry
    added_attributes:
      - name: normal_range
        type: rule text
        required: true
        constraints: [the Normal column of FR1, edges inclusive as written]
      - name: borderline_range
        type: rule text
        required: true
        constraints: [the Borderline column of FR1; a value between two listed bands, e.g. creatinine 0.5, is Borderline (FR1.2)]
      - name: result_time_days
        type: integer
        required: true
        min: 1
        max: 5
        constraints: [the Result time column of FR1; used to compute the result-overdue limit]
      - name: weight
        type: integer
        required: true
        min: 2
        max: 5
        constraints: [the Weight column of FR1; used in the priority score, doubled when the item qualifies (BR14.2)]

  - name: Result
    description: >
      U3 adds no stored field to Result (U1/U2 own storage). It reads
      `band`, `missing_information`, `date_ordered`, `date_resulted`,
      `date_reviewed`, `followup_action`, `followup_note`, `lab`, `lab_range`,
      `ordering_clinician` and the mark state (U4) to compute the worklist
      view below. `band` here is the full three-way value U3 now decides
      (BR11.1), replacing U1's two-way Abnormal/NotAbnormal split.
    stored: true
    extends: u2-import-service/Result
    added_attributes:
      - name: band
        type: enum
        required: true
        allowed: [Normal, Borderline, Abnormal, Unbanded]
        default: Unbanded
        constraints: [replaces U1's two-way band (BR11.1); Unbanded when U2's bandability check fails or `missing_information` is non-empty]

  - name: ScorePart
    description: >
      One line of a priority score's breakdown (FR8.3, "Why this rank"). Not
      stored; built when the worklist or item detail is read.
    stored: false
    attributes:
      - name: part
        type: text
        required: true
        allowed: [Test weight, Band, Retest ordered, Days overdue, Missing information, Unanswered contacts]
      - name: points
        type: integer
        required: true
        constraints: [can be 0; a part with 0 points is omitted from the breakdown rather than shown at 0, so "Why this rank" lists only the parts that actually contributed]
    relationships: []

  - name: WorklistItem
    description: >
      The read view of one open Result, for both the worklist list and item
      detail (Q1: item detail returns this same shape for one Result). U1
      listed Abnormal Results only, with a small field set; U3 replaces that
      with every open Result (FR5), fully scored, reasoned and ordered.
    stored: false
    extends: u1-walking-skeleton/WorklistItem
    added_attributes:
      - name: band
        type: enum
        required: true
        allowed: [Normal, Borderline, Abnormal]
        constraints: [replaces U1's Abnormal-only allowed list; Unbanded Results are never open items unless flagged (FR5.4), in which case band is omitted/null]
      - name: lab
        type: text
        required: false
      - name: lab_range
        type: text
        required: false
        constraints: [shown for information only, as the lab printed it; never affects band, score or reason (FR3.2)]
      - name: ordering_clinician
        type: text
        required: false
      - name: date_ordered
        type: date
        required: false
      - name: days_overdue
        type: integer
        required: false
        min: 0
        constraints: [present only when the item is overdue by either clock (BR13.1–BR13.3); the uncapped value, shown as written in the reason text even though the score caps its contribution at 7 (BR14.5)]
      - name: score
        type: integer
        required: true
        min: 0
        constraints: [the sum of ScorePart.points for this item (FR8); a Normal, complete, on-time item scores 0 (FR8.1)]
      - name: score_parts
        type: list of ScorePart
        required: true
        default: []
        constraints: [empty for a 0-score item]
      - name: reason
        type: text
        required: true
        constraints: [one or more FR9 phrases joined by "; " in FR9's table order (BR16.1); no other wording appears (BR16.3)]
      - name: next_step
        type: text
        required: true
        constraints: [the FR9 step of the first matching condition in table order, with the unanswered-contacts override (BR16.2) taking precedence over every other condition's step]
      - name: unanswered_contacts
        type: integer
        required: false
        min: 0
        constraints: [the patient's count from U4's interface (0 until U4 is built, BR14.7); omitted when 0]
    relationships:
      - target: CatalogueEntry
        cardinality: many-to-zero-or-one
        direction: WorklistItem -> CatalogueEntry
        note: used to compute band and the test-weight score part; absent for a flagged "Unknown test type" item

  - name: WorklistQuery
    description: >
      The parameters of a worklist read (not stored; request shape only).
    stored: false
    attributes:
      - name: clinician
        type: text
        required: false
        constraints: [FR10.2: limits the list to one `ordering_clinician`; omitted or "All" returns every clinician's items, in the same ranked order]
    relationships: []
```

## Summary

- **CatalogueEntry** gains the full FR1 table: Normal/Borderline ranges, result time (for the overdue limit) and weight (for the score).
- **Result** gains no new stored field; U3 reads it with the full three-way `band` it now decides, replacing U1's two-way split.
- **ScorePart** is new: one `{part, points}` line of a score breakdown, used by `WorklistItem.score_parts` ("Why this rank", FR8.3).
- **WorklistItem** is the one read view for both the worklist list and item detail (Q1): U1's small Abnormal-only shape grows to every open Result (FR5) with its full band, score, score parts, reason, next step, days overdue and the display fields the list and detail screens need.
- **WorklistQuery** is new: the optional `clinician` filter (FR10.2).
- Field names stay snake_case everywhere outside storage itself, as U1 set (BR5.1).
