# Feasibility Assessment — ResultLoop

Input: the approved intent statement, `aidlc/spaces/default/intents/261213-resultloop-worklist/ideation/intent-capture/intent-statement.md` (intent-statement), and the answers in `feasibility-questions.md`. No market research stage ran, so there is no competitive analysis, market trends or build-vs-buy input.

## Verdict

**Feasible, with a tight timeline.** The product is small: one user (the care coordinator), no connections to other systems, and synthetic data that the team writes. The main risk is time, not technology. Two weeks covers planning, two codebases, creating the test data and an AWS deployment, all built by the pod from these documents (Q6, Q4, Q2, Q9).

This holds only if the first version stays at what the intent statement describes: load a results file, find open items, rank them, show a reason and next step, let the coordinator mark each item No Action Needed, Booked or Contacted, and keep a per-patient history. Anything more should go to a later version.

## Technical Viability

| Area | Assessment | Basis |
|------|------------|-------|
| Getting data in | Low risk. The coordinator loads a results file; there is no lab or clinic system to connect to | Q1, intent statement scope |
| Required technology | Low to medium risk. React, Python FastAPI and AWS are mainstream and well documented. The risk is in having two codebases (front end here, back end in a separate repository) that must agree on how they talk to each other | Q4, Q5 |
| Finding open items and ranking them | Low risk as logic: comparing a value with a range, comparing dates with a per-test-type time limit, and adding up weights. Getting the rules right is the real work, and that happens in Requirements Analysis | Intent statement, Q16 of intent capture |
| Follow-ups recorded only in free text | Medium risk. The brief says some follow-ups exist only as free-text notes. Reading meaning from free text reliably is hard in two weeks. A simpler rule (a note that cannot be read as a clear outcome is flagged for the coordinator, never assumed handled) fits the brief's rule that missing information is flagged | Q2, brief constraint |
| Ranges that differ by lab | Medium risk. The brief's data gives each result the lab's own reference range, while your notes describe one normal/abnormal range per test type. Which one decides "abnormal" must be settled in Requirements Analysis | Q2, intent capture notes |
| AWS deployment for the demo | Medium risk inside two weeks, even with an existing account: hosting the front end, running the back end, and storing the loaded results and the coordinator's markings | Q9 |
| Privacy | Low risk. Synthetic data with no real names or identifiers, and the demo says so | Q3 |

## Risk Analysis Summary

The full list is in `raid-log.md`. The ones that most threaten the two-week MVP:

1. **Timeline (High).** Planning plus two codebases plus test data plus AWS in two weeks. Mitigation: keep the first version to the features above, and agree early on how the front end and back end talk to each other so both can be built at once.
2. **Rule ownership (High).** Normal and abnormal values, turnaround days and priority weights for 8–10 test types are researched by the team, not given by a clinician. If they are wrong, the ranking is wrong. Mitigation: one named owner (you, as SO/BA) signs them off in Requirements Analysis, and the demo says they are illustrative.
3. **Unmeasurable success targets (Medium).** The 10-hour to under-4-hour target and the 80% agreement target need a stated workload and a stated judge, or they cannot be shown in the demo. You accepted these as risks at intent capture; Requirements Analysis should make them testable.
4. **Free-text follow-ups and lab ranges (Medium).** See above.

## Assumptions & Open Questions

- [assumption] The two weeks run from the start of this planning work; building begins once Inception is approved.
- [assumption] The pod's developers are familiar enough with React and FastAPI that learning them does not eat into the two weeks.
- Open for Requirements Analysis: which range decides "abnormal" (the lab's own range on the result, or the team's range per test type); how free-text follow-up notes are treated; who signs off the test-type rules.
