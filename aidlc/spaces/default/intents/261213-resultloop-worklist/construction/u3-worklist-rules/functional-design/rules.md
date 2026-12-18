# Business Rules — U3 Worklist rules (`u3-worklist-rules`)

Inputs: `inception/units-generation/unit-of-work.md` (unit-of-work, U3), `inception/requirements-analysis/requirements.md` (FR1, FR5–FR10), `inception/user-stories/stories.md` (US3.1–US3.5), `entities.md`, and the answers in `functional-design-questions.md` (Q1–Q3, confirmed 2026-12-17). Rule numbering continues from U2's BR10; U3 starts at BR11. Bands and scores are demo sorting rules from the team's own catalogue, never a clinical judgement (project rules, NFR5).

```yaml
rules:
  # ---- Group 11: The full catalogue and band ----
  - id: BR11.1
    statement: A bandable Result's band is Normal, Borderline or Abnormal from the full catalogue table for its test type; the lab's printed range is never used.
    category: calculation
    applies_to: Result.band
    trigger: a row is stored, or an existing Result's band is re-read
    logic: >
      IF Result is bandable (U2's missing-information checks already ran and
      found nothing to flag) THEN band = the catalogue column
      (Normal/Borderline/Abnormal) whose range contains the value, edges
      inclusive as written; a value between two listed bands (e.g. creatinine
      0.5) is Borderline (FR1.2) ELSE band = Unbanded (already set by U2 when
      flagged)
    violation: n/a
    source: [FR1, FR1.1, FR1.2, FR3.1, FR3.2]
    note: replaces the two-way Abnormal/NotAbnormal split from the skeleton; U2's bandability checks are unchanged and run first.
  - id: BR11.2
    statement: The lab's printed range is shown on the item for information and never changes band, score or reason; two results with the same value and test type from different labs get the same band.
    category: constraint
    applies_to: WorklistItem.lab_range
    trigger: an item is built for the worklist or item detail
    logic: show Result.lab_range as "Lab range: …" alongside the catalogue band; never read it when banding
    violation: n/a
    source: [FR3.2, FR3.3]
    note: carries the skeleton's "never the lab range" guarantee forward explicitly, now that U3 owns band display. (UAT-6)

  # ---- Group 12: Which results are open ----
  - id: BR12.1
    statement: A Result with no closing mark and band Borderline or Abnormal is open.
    category: policy
    applies_to: WorklistItem
    trigger: the worklist is requested
    logic: IF Result has no closing mark (U4) AND band in {Borderline, Abnormal} THEN open
    violation: n/a
    source: [FR5.1]
    note: replaces the skeleton's Abnormal-only open rule. (UAT-2, UAT-3)
  - id: BR12.2
    statement: A pending Result (no date_resulted) with no closing mark is open once it is result-overdue.
    category: policy
    applies_to: WorklistItem
    trigger: the worklist is requested
    logic: IF Result.date_resulted is empty AND as_of_date >= date_ordered + limit (BR13.1) THEN open with reason "Result overdue by <n> days" ELSE not open, not listed
    violation: n/a
    source: [FR5.2]
    note: (UAT-4)
  - id: BR12.3
    statement: A Normal, complete, on-time Result with no closing mark is open at the bottom of the list.
    category: policy
    applies_to: WorklistItem
    trigger: the worklist is requested
    logic: IF Result has no closing mark AND band = Normal AND not flagged (FR4) THEN open with score 0, reason "Normal result", step "Mark No Action Needed"
    violation: n/a
    source: [FR5.3, FR8.1]
    note: (UAT-1)
  - id: BR12.4
    statement: A Result flagged for missing information is always open, whatever its other fields say.
    category: policy
    applies_to: WorklistItem
    trigger: the worklist is requested
    logic: IF Result.missing_information is non-empty THEN open, even if it has a closing mark is not possible (marks apply only to open items) or a band
    violation: n/a
    source: [FR4.3, FR5.4]
  - id: BR12.5
    statement: A reviewed Result with no follow-up action and no follow-up note stays open with a specific reason and step.
    category: policy
    applies_to: WorklistItem
    trigger: the worklist is requested
    logic: IF Result.date_reviewed is set AND Result.followup_action is empty AND Result.followup_note is empty AND no closing mark THEN open with reason "Reviewed by clinician, no action recorded", step "Inform patient of the clinician's review"
    violation: n/a
    source: [FR5.5]
    note: (UAT-5)
  - id: BR12.6
    statement: A Result with a closing mark (U4) is never open, whatever its band or flags.
    category: constraint
    applies_to: WorklistItem
    trigger: the worklist is requested
    logic: IF Result has a closing mark (No Action Needed, Booked or Contacted) THEN it is not listed on the Open tab
    violation: n/a
    source: [FR11.2]
    note: U4 owns marks; U3 only reads whether one exists.

  # ---- Group 13: Overdue clocks ----
  - id: BR13.1
    statement: Result-overdue days count from the day a pending result crosses its limit, the first such day counting as 1.
    category: calculation
    applies_to: WorklistItem.days_overdue
    trigger: Result is pending (no date_resulted)
    logic: >
      limit = CatalogueEntry.result_time_days + 1 (the one buffer day). IF
      as_of_date - date_ordered >= limit THEN
      days_overdue = (as_of_date - date_ordered - limit) + 1 ELSE not overdue
    violation: n/a
    source: [FR5.2, FR6.2, "the first overdue day counts as 1" (US refinement, Q5)]
    note: example — a 3-day test (limit 4) ordered 4 days ago is overdue by 1 day; ordered 3 days ago, not overdue, not listed.
  - id: BR13.2
    statement: Follow-up-overdue days count from the day a resulted Borderline/Abnormal item with no mark crosses its limit, the first such day counting as 1.
    category: calculation
    applies_to: WorklistItem.days_overdue
    trigger: Result is resulted, band is Borderline or Abnormal, and has no closing mark
    logic: >
      limit = CatalogueEntry.result_time_days + 1. IF
      as_of_date - date_resulted >= limit THEN
      days_overdue = (as_of_date - date_resulted - limit) + 1 ELSE not follow-up-overdue
    violation: n/a
    source: [FR6.1, FR6.2]
  - id: BR13.3
    statement: An item's shown days_overdue is the result-overdue count while pending, or the follow-up-overdue count once resulted; the two never both apply to the same item.
    category: calculation
    applies_to: WorklistItem.days_overdue
    trigger: the worklist is requested
    logic: >
      IF Result is pending THEN days_overdue = BR13.1's value (or absent) ELSE
      days_overdue = BR13.2's value (or absent); FR6.2's "larger of the two"
      never compares two live values because a pending item has no
      date_resulted and a resulted item is no longer pending
    violation: n/a
    source: [FR6.2]
    note: the field is uncapped; BR14.5 caps only its contribution to the score.

  # ---- Group 14: Priority score ----
  - id: BR14.1
    statement: An open item's score is the sum of its score parts; each part with 0 points is left out of the breakdown.
    category: calculation
    applies_to: WorklistItem.score, WorklistItem.score_parts
    trigger: the worklist or item detail is requested
    logic: score = sum(BR14.2..BR14.7's points); score_parts lists only the parts with points > 0
    violation: n/a
    source: [FR8, FR8.3]
  - id: BR14.2
    statement: An item scores its test type's weight, doubled, when the item is Borderline, Abnormal, or overdue by either clock (including a pending result-overdue item with no band yet).
    category: calculation
    applies_to: WorklistItem.score_parts
    trigger: the item qualifies
    logic: IF band in {Borderline, Abnormal} OR days_overdue is present (BR13.3) THEN score_part "Test weight" = CatalogueEntry.weight * 2 ELSE no such part
    violation: n/a
    source: [FR8, Q2]
    note: Q2 settled that the doubled weight also applies to a pending item that is result-overdue but has no band yet, not only to items already banded Borderline/Abnormal.
  - id: BR14.3
    statement: An item scores +1 for Borderline band or +4 for Abnormal band.
    category: calculation
    applies_to: WorklistItem.score_parts
    trigger: band is Borderline or Abnormal
    logic: IF band = Borderline THEN score_part "Band" = 1; IF band = Abnormal THEN score_part "Band" = 4
    violation: n/a
    source: [FR8]
  - id: BR14.4
    statement: An item scores +3 when a retest was ordered or an overdue result was a repeat test.
    category: calculation
    applies_to: WorklistItem.score_parts
    trigger: Result.followup_action reads "repeat test" (U2's BR7.x reading), or the item is result-overdue for a repeat test
    logic: IF followup_action counts as "retest ordered" (FR7.3) THEN score_part "Retest ordered" = 3
    violation: n/a
    source: [FR7.3, FR8]
  - id: BR14.5
    statement: Days overdue add 1 point each to the score, capped at 7, even though the displayed days_overdue is uncapped.
    category: calculation
    applies_to: WorklistItem.score_parts
    trigger: days_overdue (BR13.3) is present
    logic: score_part "Days overdue" = min(days_overdue, 7)
    violation: n/a
    source: [FR8]
    note: example — 10 days overdue adds 7 to the score, but the reason text still says "overdue by 10 days".
  - id: BR14.6
    statement: A flagged item scores +3 for missing information.
    category: calculation
    applies_to: WorklistItem.score_parts
    trigger: Result.missing_information is non-empty
    logic: score_part "Missing information" = 3
    violation: n/a
    source: [FR8]
  - id: BR14.7
    statement: Each of a patient's unanswered contacts adds +2 to every Borderline, Abnormal, overdue, or missing-information item of that patient's; a Normal, complete, on-time item never gets this part.
    category: calculation
    applies_to: WorklistItem.score_parts
    trigger: the patient has unanswered_contacts > 0 (U4's interface, 0 until U4 is built) AND the item is not a plain Normal/complete/on-time item
    logic: >
      IF band in {Borderline, Abnormal} OR days_overdue is present OR
      missing_information is non-empty THEN score_part "Unanswered contacts" =
      unanswered_contacts(patient_id) * 2 ELSE no such part, even if the
      patient has unanswered contacts
    violation: n/a
    source: [FR8.4, Q3]
    note: >
      Q3 narrows FR8.4 ("a patient's unanswered contacts raise the score of
      every open item for that patient") to exclude a plain Normal/complete
      item, so BR12.3/BR14.8's score-0 guarantee holds even for a patient with
      unanswered contacts. `unanswered_contacts` is a stub
      (`unanswered_contacts(patient_ids) -> dict[patient_id, int]`, batched
      per worklist query) that always returns 0 until U4 is built.
  - id: BR14.8
    statement: A Normal, complete, on-time item scores exactly 0.
    category: constraint
    applies_to: WorklistItem.score
    trigger: band = Normal, not flagged, not overdue
    logic: no score part applies (BR14.2–BR14.7 all require Borderline, Abnormal, overdue or missing-information), so score = 0
    violation: n/a
    source: [FR8.1]

  # ---- Group 15: Ordering ----
  - id: BR15.1
    statement: Open items are listed highest score first; ties go to the older date first, then the lower patient ID.
    category: calculation
    applies_to: WorklistItem list
    trigger: the worklist is requested
    logic: >
      sort by score descending, then (date_resulted if resulted else
      date_ordered) ascending, then patient_id ascending (text order)
    violation: n/a
    source: [FR8.2]
    note: replaces the skeleton's ordering, which also used test type and row number as further tie-breakers; those are no longer needed once patient ID alone makes every order unique in the demo data (see functional-spec WF2).
  - id: BR15.2
    statement: The same stored data and as-of date always produce the same order.
    category: constraint
    applies_to: WorklistItem list
    trigger: the worklist is requested twice with no change in between
    logic: BR15.1's sort is a total order (no two items compare equal) given patient_id is unique per result row
    violation: n/a
    source: [NFR10, FR8.2]

  # ---- Group 16: Reason and next step ----
  - id: BR16.1
    statement: An item's reason lists every matching FR9 condition's phrase, joined by "; ", in FR9's table order; its step is that of the first matching condition, unless BR16.2 overrides it.
    category: policy
    applies_to: WorklistItem.reason, WorklistItem.next_step
    trigger: the worklist or item detail is requested
    logic: >
      evaluate FR9's conditions in table order (missing information; pending
      past limit; abnormal retest ordered; abnormal; borderline; reviewed no
      action; unanswered contacts; free-text note only; normal); reason =
      join(matching phrases, "; "); next_step = step of the first match,
      unless BR16.2 applies
    violation: a reason or step with wording outside the FR9 list is a defect
    source: [FR9]
    note: (UAT-1 through UAT-5)
  - id: BR16.2
    statement: Once a patient has at least one unanswered call, every one of that patient's open items shows the step "Call patient again", whatever its band.
    category: policy
    applies_to: WorklistItem.next_step
    trigger: unanswered_contacts(patient_id) > 0
    logic: IF the patient has >= 1 unanswered contact THEN next_step = "Call patient again" (overriding BR16.1's first-match step); the reason still includes "Patient not reached <n> times" per BR16.1's join
    violation: n/a
    source: [FR9, "the step on every open item for that patient is Call patient again, whatever the band" (US refinement, Q4)]
    note: (UAT-7)
  - id: BR16.3
    statement: No wording outside the fixed FR9 list ever appears in a reason or step.
    category: constraint
    applies_to: WorklistItem.reason, WorklistItem.next_step
    trigger: an item is built
    logic: reason and next_step are built only by joining/selecting FR9's fixed phrases; never free text
    violation: a generated or free-text phrase is a defect
    source: [FR9]

  # ---- Group 17: Worklist, item detail and the clinician filter ----
  - id: BR17.1
    statement: A clinician filter limits the list to one ordering_clinician, keeping the ranked order; with no filter or "All", every clinician's items show.
    category: policy
    applies_to: WorklistQuery
    trigger: the worklist is requested with a clinician parameter
    logic: IF clinician is set and not "All" THEN list only items whose ordering_clinician equals it, in BR15.1 order ELSE list every open item, in BR15.1 order
    violation: n/a
    source: [FR10.2]
  - id: BR17.2
    statement: An empty list says why, naming the clinician filter when one is set.
    category: policy
    applies_to: Worklist response
    trigger: the filtered or unfiltered open-item list is empty
    logic: >
      IF nothing is stored THEN "No results loaded yet." ELSE IF a clinician
      filter is set and it matches no open item THEN "No open items for
      <clinician>." ELSE IF nothing is open THEN "Nothing open. Every item is
      marked."
    violation: n/a
    source: [FR10.3]
    note: replaces the skeleton's "No abnormal results" wording, now that U3 owns the full open-item set.
  - id: BR17.3
    statement: Item detail returns one WorklistItem by result_id, in the same shape as a worklist row; an unknown id answers 404.
    category: policy
    applies_to: Item detail endpoint
    trigger: a client requests item detail for a result_id
    logic: IF a stored Result with that result_id exists THEN return it as a WorklistItem (open or not, so a Done item's detail still resolves, Q1) ELSE 404 with {message naming the unknown id}
    violation: n/a
    source: [unit-of-work.md U3 scope, Q1]
    note: Q1 settled a new `GET /results/{result_id}` endpoint, chosen over relying on a client-cached worklist row, because the detail screen is also reached after a mark (Done items) and on a fresh page load.
  - id: BR17.4
    statement: Every worklist and item-detail item shows patient ID, patient name, test type, value and unit, band, lab, lab range, ordering clinician, date ordered, days overdue (when present), score, reason and step, as plain text.
    category: constraint
    applies_to: WorklistItem
    trigger: an item is built
    logic: include every field entities.md declares on WorklistItem; text from the file is shown as plain text, never as markup (NFR6, carried from the skeleton's plain-text display rule)
    violation: n/a
    source: [FR10.1, NFR6]
```

## Rules summary

| ID | Rule | Category | Source |
|----|------|----------|--------|
| BR11.1 | Full Normal/Borderline/Abnormal band from the catalogue | calculation | FR1, FR3 |
| BR11.2 | Lab range shown, never used to band | constraint | FR3.2, FR3.3 |
| BR12.1 | Borderline/Abnormal with no mark is open | policy | FR5.1 |
| BR12.2 | Pending + result-overdue is open | policy | FR5.2 |
| BR12.3 | Normal/complete/on-time is open at the bottom, score 0 | policy | FR5.3, FR8.1 |
| BR12.4 | Flagged is always open | policy | FR5.4 |
| BR12.5 | Reviewed, no action/note stays open | policy | FR5.5 |
| BR12.6 | A closing mark removes the item from Open | constraint | FR11.2 |
| BR13.1 | Result-overdue days, first day = 1 | calculation | FR5.2, FR6.2, Q5 |
| BR13.2 | Follow-up-overdue days, first day = 1 | calculation | FR6.1, FR6.2 |
| BR13.3 | Shown days_overdue: pending or follow-up, never both | calculation | FR6.2 |
| BR14.1 | Score = sum of its score parts | calculation | FR8, FR8.3 |
| BR14.2 | Weight × 2 for Borderline/Abnormal/overdue (incl. pending) | calculation | FR8, Q2 |
| BR14.3 | Band points: Borderline +1, Abnormal +4 | calculation | FR8 |
| BR14.4 | Retest ordered +3 | calculation | FR7.3, FR8 |
| BR14.5 | Days overdue +1/day, capped at 7 in the score | calculation | FR8 |
| BR14.6 | Missing information +3 | calculation | FR8 |
| BR14.7 | Unanswered contacts +2 each, excludes plain Normal items | calculation | FR8.4, Q3 |
| BR14.8 | Normal/complete/on-time scores exactly 0 | constraint | FR8.1 |
| BR15.1 | Order: score, then date, then patient ID | calculation | FR8.2 |
| BR15.2 | Same data and date always give the same order | constraint | NFR10 |
| BR16.1 | Reason joins FR9 matches; step is the first match | policy | FR9 |
| BR16.2 | Unanswered calls override the step to "Call patient again" | policy | FR9, Q4 |
| BR16.3 | Only FR9 wording ever appears | constraint | FR9 |
| BR17.1 | Clinician filter, order kept | policy | FR10.2 |
| BR17.2 | Empty list says why | policy | FR10.3 |
| BR17.3 | Item detail by result_id, same shape, 404 if unknown | policy | Q1 |
| BR17.4 | Fields shown on every item, as plain text | constraint | FR10.1, NFR6 |
