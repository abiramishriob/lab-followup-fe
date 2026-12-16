## Review

**Verdict:** READY
**Reviewer:** aidlc-architecture-reviewer-agent
**Date:** 2026-12-16T06:54:41Z
**Iteration:** 1
**Verdict Dictated:** no

### Findings

| ID | Severity | Location | Finding | Required action | Status |
|---|---|---|---|---|---|
| R-01 | Minor | lab-followup-be@checkout/.github/CODEOWNERS line 4 | The only rule is `/openapi.json @YOUR-ORG/frontend-developers @YOUR-ORG/backend-developers`. These handles do not exist, so GitHub ignores the rule. Until they are replaced, a change to the shared contract does not automatically ask the front-end developer for review (US1.4 AC1.4.2). code-summary.md discloses the placeholders. | Replace the handles with the real team or user handles before the first pull request, and list this as a first-run step next to the deploy-key secret. | New |
| R-02 | Minor | .github/workflows/ci.yml "Check out the back end at main" step and "Contract types match" step | Front-end CI reads the back end at `ref: main`. Until U1's back-end pull request is merged, `main` has no `openapi.json`, so `check-api-types` and `npm run verify` cannot pass on the first front-end pull request. Later contract changes have to merge in the back end first, then the front end. The ordering is not written down in any run instruction. | Add a short note to unit-test-instructions.md and the workflow header: merge the back-end pull request first, and for contract changes merge the back end first, then regenerate the types in the front end. | New |
| R-03 | Minor | lab-followup-be@checkout/src/resultloop/main.py lines 85-93 (CORS added outermost) and tests/test_api_errors.py `test_nosniff_header_on_every_answer` | CORS is outermost and answers preflight (OPTIONS) requests itself, before `RequestMiddleware` runs. Those answers carry no `X-Request-ID` or `X-Content-Type-Options: nosniff`, and no request log line is written for them. The test name says "every answer", and code-summary.md says every error carries the request ID; neither covers preflight. I read this from the code and did not run a preflight request. | Either add a preflight case to the test and document the exception, or narrow the test name and wording to "every non-preflight answer". | New |
| R-04 | Minor | src/api/client.ts lines 59-62 (`readMessage(...) ?? UNREACHABLE_MESSAGE`) | A non-OK answer with no readable `{message}` (for example an HTML 502 from a proxy, or a 500 from outside the app) is shown as "Cannot reach the server. Try again." That is wrong for a server that did answer. The same applies when a 200 body is not valid JSON, which falls into the catch and reports "unreachable". | Use a separate fixed sentence for an answer that arrived without a readable message, such as the back end's own 500 sentence, and add one test for it. | New |
| R-05 | Minor | playwright.config.ts lines 47-50 (back-end `webServer` command) | The command pipes uvicorn through `tee ../lab-followup-fe/e2e-logs/backend.log`. That hard-codes the front-end folder name, so it breaks if the folder is renamed. The pipe also hides uvicorn's exit code, so a crash at start-up shows up only as a 60 s wait on `/health`. The CI checkout path is `lab-followup-fe`, so CI is unaffected today. | Build the log path from `LOG_DIR`, or have Playwright capture `stdout` and `stderr` itself. Optionally add `set -o pipefail` to the command. | New |

### Validation Tool Results

| Tool | Result | Interpretation |
|---|---|---|
| `uv --directory ../lab-followup-be run pytest -q` | PASS: 91 passed, 1 warning (Starlette `httpx` test-client deprecation) | Matches the reported count. The tests assert on real behaviour: BEGIN IMMEDIATE and BEGIN, pragmas, the second load waiting on the first, rollback on a mid-insert failure, the 413 drain, the 50 MB ceiling, CORS on a 500, and no files written to disk. No `assert True`, skip or xfail found. |
| `npx vitest run --coverage` | PASS: 38 passed in 7 files; 90.47% lines against the 80% threshold in `vite.config.ts` | Matches the reported result. `main.tsx` is uncovered but harmless. `scripts/check-api-types.mjs` is at 73%, which is above the floor and is a script. |
| `npm run verify` (Playwright) | PASS: 4 of 4 (layout at 360, 768 and 1280 px; load, 2 Abnormal rows in BR3.2 order, reload) | The skeleton path works end to end through the browser, CORS and SQLite storage. |
| Manual check of the carried-in decisions | Consistent with the plan | Verified against the code: `BEGIN IMMEDIATE` on the write engine only, one worker, streamed upload with the 5 MB + 64 KB and 5 MB caps and the BR1.6 sentence, drain to 50 MB then `Connection: close`, CORS outermost with the request middleware inside it, log allow-list, OpenAPI drift check, pinned and checksum-verified gitleaks with the planned range logic, SHA-pinned actions, and the deploy-key checkout. The banding limits and edges match BR2.1 and BR2.2, and the 501 sentence is "Not implemented yet", as the spec requires. |

### Summary

The code matches the approved plan and the functional rules, and all three reported test runs reproduced. No Critical or Major issues found. The remaining items are minor: placeholder CODEOWNERS handles, an undocumented merge order for the back-end checkout in front-end CI, preflight answers outside the request middleware, a misleading client message for unreadable error answers, and a brittle log path in the Playwright config. The two GitHub Actions workflows have not run yet, which code-summary.md already discloses.
