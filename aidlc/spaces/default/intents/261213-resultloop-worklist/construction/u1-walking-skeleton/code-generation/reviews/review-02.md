## Review

**Verdict:** READY
**Reviewer:** aidlc-architecture-reviewer-agent
**Date:** 2026-12-16T08:39:04Z
**Iteration:** 2
**Verdict Dictated:** no

### Findings

| ID | Severity | Location | Finding | Required action | Status |
|---|---|---|---|---|---|
| R-01 | Minor | lab-followup-be@checkout/.github/CODEOWNERS line 4 | The only rule is `/openapi.json @YOUR-ORG/frontend-developers @YOUR-ORG/backend-developers`. These handles do not exist, so GitHub ignores the rule. Until they are replaced, a change to the shared contract does not automatically ask the front-end developer for review (US1.4 AC1.4.2). code-summary.md discloses the placeholders. | Replace the handles with the real team or user handles before the first pull request, and list this as a first-run step next to the deploy-key secret. | Unresolved |
| R-02 | Minor | .github/workflows/ci.yml "Check out the back end at main" step and "Contract types match" step | Front-end CI reads the back end at `ref: main`. Until U1's back-end pull request is merged, `main` has no `openapi.json`, so `check-api-types` and `npm run verify` cannot pass on the first front-end pull request. Later contract changes have to merge in the back end first, then the front end. The ordering is not written down in any run instruction. | Add a short note to unit-test-instructions.md and the workflow header: merge the back-end pull request first, and for contract changes merge the back end first, then regenerate the types in the front end. | Resolved (reviewer) |
| R-03 | Minor | lab-followup-be@checkout/src/resultloop/main.py lines 85-93 (CORS added outermost) and tests/test_api_errors.py `test_nosniff_header_on_every_answer` | CORS is outermost and answers preflight (OPTIONS) requests itself, before `RequestMiddleware` runs. Those answers carry no `X-Request-ID` or `X-Content-Type-Options: nosniff`, and no request log line is written for them. The test name says "every answer", and code-summary.md says every error carries the request ID; neither covers preflight. I read this from the code and did not run a preflight request. | Either add a preflight case to the test and document the exception, or narrow the test name and wording to "every non-preflight answer". | Resolved (reviewer) |
| R-04 | Minor | src/api/client.ts lines 59-62 (`readMessage(...) ?? UNREACHABLE_MESSAGE`) | A non-OK answer with no readable `{message}` (for example an HTML 502 from a proxy, or a 500 from outside the app) is shown as "Cannot reach the server. Try again." That is wrong for a server that did answer. The same applies when a 200 body is not valid JSON, which falls into the catch and reports "unreachable". | Use a separate fixed sentence for an answer that arrived without a readable message, such as the back end's own 500 sentence, and add one test for it. | Resolved (reviewer) |
| R-05 | Minor | playwright.config.ts lines 47-50 (back-end `webServer` command) | The command pipes uvicorn through `tee ../lab-followup-fe/e2e-logs/backend.log`. That hard-codes the front-end folder name, so it breaks if the folder is renamed. The pipe also hides uvicorn's exit code, so a crash at start-up shows up only as a 60 s wait on `/health`. The CI checkout path is `lab-followup-fe`, so CI is unaffected today. | Build the log path from `LOG_DIR`, or have Playwright capture `stdout` and `stderr` itself. Optionally add `set -o pipefail` to the command. | Resolved (reviewer) |
| R-06 | Minor | src/api/client.ts `request`, the `.json()` failure branch | A response-body read that times out mid-read is handled (`if (timedOut) return failed()`). A body read that fails for any other reason, such as a dropped connection, is reported as "The server could not complete the request." with the HTTP status. This is acceptable wording, and no test covers it. | Optional. Add one test for a dropped body read, or leave as is. | New |

> R-01 Reviewer note: CODEOWNERS handles are still placeholders. The person has said real handles come at the CI Pipeline stage, so this stays open and does not block.

> R-02 Reviewer note: Merge-order note is in the `.github/workflows/ci.yml` header (lines 12-15) and in unit-test-instructions.md line 83.

> R-03 Reviewer note: The test is now `test_nosniff_header_on_every_non_preflight_answer` (tests/test_api_errors.py:68) with a comment explaining the preflight exception. code-summary.md line 44 states the exception. CORS stays outermost by design.

> R-04 Reviewer note: src/api/client.ts adds `SERVER_ERROR_MESSAGE`. It is used for a non-OK answer with no readable message and for a 200 answer that is not JSON. "Cannot reach the server" now comes only from a failed fetch. src/api/client.test.ts lines 65-88 add the two tests.

> R-05 Reviewer note: playwright.config.ts now uses a plain redirect to a path built from LOG_DIR, with no tee pipe, so uvicorn's exit code is not hidden. The path is JSON-quoted, so folder names with spaces work.

### Validation Tool Results

| Tool | Result | Interpretation |
|---|---|---|
| Source inspection of the four changed files (not re-run) | Matches the stated changes | The tests were not re-run in this pass. The brief reports 91 back-end tests, 40 front-end tests at 91.04% lines, and 4/4 for `npm run verify`. Those numbers are the brief's, not this reviewer's. |

### Summary

R-02 to R-05 are fixed in the code and documents I read, and each fix does what the person decided. R-01 remains an open Minor that the person has deferred to the CI Pipeline stage. I found no Critical or Major issues.
