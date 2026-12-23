# About the as-built records (U4 to U8)

U1 to U3 went through the AI-DLC Construction stages, and their records are in their own folders. U4 stopped after its functional design was approved on 2026-12-17. U4 to U8 were then built and merged on 2026-12-22 without running the remaining stages.

The `as-built.md` file in each unit folder closes the documentation gap, not the process gap. Each one was written on 2026-12-23 with Claude Code, by comparing the merged code and tests with the approved stories, requirements and, for U4, functional design.

| Unit | Record | Built in |
| --- | --- | --- |
| U4 Marking and ledger service | `u4-marking-ledger-service/as-built.md` | back end `87e8111` |
| U5 Load screen | `u5-load-screen/as-built.md` | front end `1339f56`, `66d06d3` |
| U6 Worklist and detail screens | `u6-worklist-screens/as-built.md` | front end `2949d6f`, `d1c9a4c`, `0bb37da`, `4f4529b`, `9cd9079` |
| U7 Marking, Done and ledger screens | `u7-marking-ledger-screens/as-built.md` | front end `3a56121`, `cada352`, `e9f0aff`, `1f356eb` |
| U8 Demo data and acceptance | `u8-demo-data-acceptance/as-built.md` | front end `bc43194`, `3a3483b` |

GitHub user abiramishriob made all of these commits. Yashu's redesign on 2026-12-23 (`139d127`, `6e41c9b`) then changed the U5, U6 and U7 screens. The records describe the code after that redesign.

## What these records do not claim

- They are not approvals. `aidlc-state.md` still shows these stages as not done, because they were not run.
- They do not replace the missing non-functional, infrastructure and code-plan documents.
- U9 (AWS deployment) has no record here because it was not built.

## Status words

| Word | Meaning |
| --- | --- |
| Met | The code does this, and a test named in the row checks it |
| Met, no test | The code does this, but no automated test was found for it |
| Partly | Some of it is built. The gap is described |
| Not met | The code does something else |
| Not measured | A target nobody has measured |

## Test evidence

Run on 2026-12-23 against front end `6e41c9b` and back end `ac68386`:

- Back end: 195 tests passed, 97% coverage.
- Front end: 78 tests passed, 91% line coverage.
- Browser tests (`npm run verify`): 14 passed, including UAT-1 to UAT-7.
