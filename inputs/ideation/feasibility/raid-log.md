# RAID Log — ResultLoop

Built from the approved intent statement (`aidlc/spaces/default/intents/261213-resultloop-worklist/ideation/intent-capture/intent-statement.md`) and `feasibility-questions.md`.

## Risks

| ID | Risk | Likelihood | Impact | Mitigation | Owner |
|----|------|-----------|--------|------------|-------|
| R1 | Two weeks is not enough for planning, two codebases, test data and AWS deployment | High | High | Hold the first version to the intent statement's features; agree the front-end/back-end interface early so both are built in parallel; set up AWS hosting in the first days | SO/BA |
| R2 | Normal/abnormal values, turnaround days and priority weights researched by the team are wrong, so the ranking misleads | Medium | High | One owner signs off the test-type rules in Requirements Analysis; the demo labels them illustrative; tests use the planted UAT cases | SO/BA |
| R3 | Success targets (10 h to under 4 h, 80% agreement) cannot be shown in the demo as written | High | Medium | Requirements Analysis states the workload behind the hours and who judges agreement (for example a timed walkthrough of a fixed results file) | SO/BA |
| R4 | Follow-ups recorded only in free text are misread as handled | Medium | High | Treat a note that cannot be read as a clear outcome as "needs the coordinator's check", never as handled (brief's missing-information rule) | Pod |
| R5 | The lab's own reference range and the team's per-test-type range disagree, giving conflicting "abnormal" flags | Medium | Medium | Decide in Requirements Analysis which one wins, and test it with the "two labs, different ranges" UAT case | SO/BA |
| R6 | Front end and back end drift apart because they live in separate repositories | Medium | Medium | Agree a written interface during Inception and keep both sides to it | Pod |
| R7 | The deployed demo is reachable by anyone on the internet | Low | Low | Data is synthetic; keep the demo link private and take it down after the demo | Pod |

## Assumptions

| ID | Assumption | Validate by |
|----|------------|-------------|
| A1 | The two weeks start with this planning; building starts after Inception is approved | You confirm at this gate |
| A2 | The pod knows React and FastAPI well enough to start at once | Pod check before Construction |
| A3 | The existing AWS account can host a front end and a small back end without extra approvals or cost sign-off | Check the account in the first days of building |

## Issues

| ID | Issue | Action |
|----|-------|--------|
| I1 | The 10-hour baseline has no stated period or workload | Settle in Requirements Analysis (accepted as risk at intent capture) |
| I2 | "Missed follow-up" is not yet defined | Define in Requirements Analysis, in line with the overdue rule |

## Dependencies

| ID | Dependency | Needed for |
|----|------------|-----------|
| D1 | Synthetic results file with known issues and UAT cases, created by the team | Building, testing and the demo |
| D2 | Signed-off rules for 8–10 test types: normal and abnormal values, turnaround days plus one buffer day, priority weights | Open-item detection and ranking |
| D3 | The separate back-end repository | Any server-side processing and storage |
| D4 | The team's AWS account | The deployed demo |

## Assumptions & Open Questions

- [assumption] A1, A2 and A3 above are assumptions until confirmed.
