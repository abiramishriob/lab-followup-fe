# Security Design — U1 Walking skeleton (`u1-walking-skeleton`)

Inputs: `construction/u1-walking-skeleton/nfr-requirements/security-requirements.md` (security-requirements), `observability-requirements.md`, `tech-stack-decisions.md`, `construction/u1-walking-skeleton/functional-design/functional-spec.md` (functional-spec), project rules (synthetic data only; no clinical interpretation), and the answers in `nfr-design-questions.md` (Q1, Q4, Q6, confirmed 2026-12-16).

## Trust boundary

The one boundary that matters in U1 is the upload: the CSV file is untrusted input. Everything the browser sends is checked again on the back end. There is no sign-in, by decision (NFR6.7). HTTPS and the AWS boundary come with Infrastructure Design and U9.

## Reading the upload without buffering it (NFR6.2)

FastAPI's usual `UploadFile` parameter would let Starlette parse and spool the whole multipart body (to disk past about 1 MB) before the route runs, with no total-size cap. So the load route does not declare an `UploadFile` parameter. Instead:

1. The route takes the raw `Request` and iterates `request.stream()`, which yields the body as it arrives (Q4).
2. A running byte count covers the whole body. Past **5 MB + 64 KB** (the file limit plus room for multipart headers), it stops reading and answers 413.
3. The chunks feed `python-multipart`'s streaming `MultipartParser` (already a FastAPI dependency). Its callbacks append the one file part's bytes to an in-memory buffer, and a second count on the file part alone stops at **5 MB**: 413.
4. Nothing is written to disk. Memory per load is bounded at about 5 MB.
5. The route keeps its multipart request body in the OpenAPI contract through `openapi_extra` (a `multipart/form-data` schema with one binary `file` field), so the generated front-end types are unchanged.

A test sends a body that keeps streaming past the cap and asserts the 413 arrives without the test client sending the rest. The test client's stream generator records how many chunks were pulled.

## Upload validation pipeline (NFR6.1)

The loader checks in this order and stops at the first failure. Nothing reaches storage until every check passes. The status codes follow functional-spec's Errors table (400 for BR1.1, 413 for BR1.6). The sentences are set here, because the table names the codes but not the text.

| Step | Check | On failure: status and `message` |
|------|-------|----------------------------------|
| 1 | Whole body ≤ 5 MB + 64 KB; file part ≤ 5 MB (above) | 413 "The file is larger than 5 MB. Choose a smaller file." |
| 2 | Exactly one file part named `file` | 400 "Choose a CSV file to load." |
| 3 | Decodes as UTF-8 (strict). U2 settles BOM and other encodings. | 400 "The file could not be read as CSV text." |
| 4 | Parses with the standard `csv` module. Any `csv.Error` is caught here. | 400 "The file could not be read as CSV text." |
| 5 | Header holds `patient_id` (BR1.1) | 400 "The file has no patient_id column." |
| 6 | At most 5,000 data rows (BR1.6) | 413 "The file has more than 5,000 rows. Split it and load each part." |
| 7 | Keep each value as text; skip rows with a blank `patient_id` (BR1.3); band each row | Counted, never an error |

- The uploaded **file name is never read or used**.
- Error messages are the fixed sentences above. They **never echo file content**.

## One error shape everywhere (BR5.6)

| Source | Handling |
|--------|----------|
| Refusals from the loader | The loader raises `LoadRefused(status, message)`, handled as `{message}` |
| Unknown path or wrong method (Starlette 404, 405) | A handler for Starlette's `HTTPException` returns `{message: "Not found."}` or `{message: "Method not allowed."}` instead of `{detail}` |
| Request validation | A handler maps FastAPI's validation errors to 400 `{message}`, never listing the received input |
| Not-built routes | They declare their final request bodies only in OpenAPI (`openapi_extra`) and take no validated parameters. So they always answer 501 `{message: "Not implemented yet"}`, never a validation 400. |
| Storage failures and unexpected errors | See reliability-design, "Unexpected failures" |

## Output encoding (NFR6.3, NFR5.1)

- The front end renders every file value as React text children. It never uses `dangerouslySetInnerHTML`; the ESLint rule `react/no-danger` is on and fails CI.
- The back end answers JSON only, with `X-Content-Type-Options: nosniff`.
- A value starting with `=` stays text. Nothing is exported in U1, so no spreadsheet can run it.
- The only judgement on screen is the band label "Abnormal" plus the fixed sentences (NFR5.1). A component test lists every on-screen string.

## Cross-origin access (NFR6.5)

- FastAPI's CORS middleware reads `allow_origins` from `RESULTLOOP_ALLOWED_ORIGINS` (comma-separated). No `*` is accepted: the app factory refuses to start if it sees one.
- `allow_methods` lists only GET, POST and DELETE.
- `allow_credentials` is off.
- `expose_headers` includes `X-Request-ID`.
- CORS is added last, so it is the outermost user middleware. Every answer the app builds, error answers included, passes through it (reliability-design).

## Secrets and configuration (NFR6.4)

| Item | Design |
|------|--------|
| Back-end settings | Read once by the app factory from `RESULTLOOP_DB_PATH`, `RESULTLOOP_ALLOWED_ORIGINS`, `RESULTLOOP_LOG_LEVEL`, with the documented local defaults |
| Front-end setting | `VITE_API_BASE_URL` at build time; it's an address, not a secret |
| Example files | Each repo commits `.env.example` with the defaults; `.env` is git-ignored |
| Credentials | None exist in U1. A secret scan runs in CI (built in CI Pipeline). |

## Dependencies (NFR6.6)

The front end installs with `npm ci`, the back end with `uv sync --locked`. Both fail on an out-of-date lock file, so CI runs exactly what's locked.

## Synthetic data and log privacy (NFR4.1, NFR4.2)

- Every fixture and the end-to-end file are generated or hand-written with obviously fake names and IDs (for example `SYN-0001`, "Test Patient A"). No real export is ever committed.
- Log lines are built only from an allow-list of fields. The `path` field holds the route template, never the raw path (observability-design). The logger never receives a row, a name, a patient ID or a value, so it can't leak one.
- A test loads a file with distinctive names and asserts none appear in the captured logs.

## Not-built endpoints (NFR6.7)

Clear, marks and ledger routes exist in the contract and answer 501 `{message: "Not implemented yet"}` with no side effects. No route claims to check a user.

## Request identifiers (Q6)

`request_id` is a new UUID4 per request. Any incoming `X-Request-ID` is ignored, so a caller can't inject text into the logs through it.
