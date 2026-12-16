# NFR Requirements Questions — U1 Walking skeleton (`u1-walking-skeleton`)

Inputs: `construction/u1-walking-skeleton/functional-design/functional-spec.md` (functional-spec), `construction/u1-walking-skeleton/functional-design/rules.md` (rules), `inception/requirements-analysis/requirements.md` (requirements NFR1–NFR10), `inception/practices-discovery/team-practices.md`.

Most quality targets are already set in the requirements: speed (NFR2), durability (NFR3), security (NFR6), testing and the 80% coverage floor (NFR7), logging (NFR9) and stable ordering (NFR10). The team practices already fix React with TypeScript, FastAPI, Vitest, React Testing Library, Playwright, pytest and Ruff. The skeleton sets up both repos, so these questions cover only what is still open for it. Two of them, time limits and two loads at once, were handed to this stage when you approved the functional design.

Write your choice after each `[Answer]:` tag (a letter, or your own words for X).

## Q1. [Back-end developer] Where the skeleton stores results

Results must survive closing the browser and restarting the back end (FR14.1, NFR3). The AWS hosting is chosen later, in Infrastructure Design, but the storage engine picked now is the one every later unit writes to.

A. A single-file database (SQLite) locally, reached only through one storage layer in the back end, so Infrastructure Design can swap in a managed database on AWS without touching the rules
B. PostgreSQL from the start: run locally in a container, and the same engine as a managed database on AWS
C. A single-file database (SQLite) everywhere, including AWS, kept on a persistent disk
X. Other (please specify)

[Answer]: A — **Mode:** chat

## Q2. [Back-end developer] Two loads arriving at the same time

A load replaces everything stored, and each load is all or nothing (BR1.2, BR4.2). With one coordinator this is rare, for example a double click, or two tabs open at once. What should happen?

A. One load at a time: the second waits until the first finishes, then replaces everything in one step. A reader never sees a half-replaced list.
B. The second is refused with "A load is already running. Try again in a moment."; the first carries on.
C. No rule: whichever finishes last wins, though each load stays all or nothing
X. Other (please specify)

[Answer]: A — **Mode:** chat

## Q3. [Front-end developer] How long the pages wait for the back end

The pages show a plain message when the back end cannot be reached (BR6.3), but no time limit is set yet. The speed targets are a 300-row load showing the worklist in under 3 seconds, and a mark in under 1 second (NFR2). The back end refuses any file over 5 MB.

A. Load waits up to 30 seconds, the worklist up to 10 seconds; after that: "The server did not answer in time. Try again."
B. Load waits up to 60 seconds, the worklist up to 15 seconds, with the same message
C. No limit set by the app; the browser's own limit applies
X. Other (please specify)

[Answer]: A — **Mode:** chat

## Q4. [Front-end developer] Front-end build tooling

The front end is static files (unit-of-work). Vitest is already chosen, and it runs on Vite.

A. Vite with npm, on Node 22 (current long-term support), version pinned in the repo
B. Vite with pnpm, on Node 22, version pinned in the repo
X. Other (please specify)

[Answer]: A — **Mode:** chat

## Q5. [Back-end developer] Back-end Python tooling

A. Python 3.12 with uv for dependencies and a lock file
B. Python 3.12 with pip and a pinned requirements file
C. Python 3.12 with Poetry
X. Other (please specify)

[Answer]: A — **Mode:** chat

## Q6. [Front-end and back-end developers] How the end-to-end check runs locally

The skeleton is proved by one command that loads a small synthetic file through the browser and finds its 2 abnormal results on the worklist (AC2.1.3). You authorise this command as the check for every later build, so it must start from a clean checkout on any team member's laptop.

A. A Playwright test in the front-end repo, run with one command (for example `npm run verify`). It starts the back end from the sibling `lab-followup-be` folder and the front end, each with an empty test database, then runs the check and stops both.
B. A container setup that starts both apps, then the Playwright test runs against them
C. A script in the back-end repo that starts both apps and runs the Playwright test from the front-end repo
X. Other (please specify)

[Answer]: A — **Mode:** chat

## Q7. [Back-end developer] Log format

Every request is logged with path, status and duration, and every load with its row counts, never patient names (NFR9, BR5.4). AWS logging comes later.

A. One JSON object per line on standard output, so AWS log tools can search fields later
B. Plain text lines on standard output
X. Other (please specify)

[Answer]: A — **Mode:** chat

## Consolidated Summary Confirmation

- Storage: a single-file database (SQLite) locally, reached only through one storage layer in the back end, so Infrastructure Design can swap in a managed database on AWS.
- Two loads at once: one at a time; the second waits, then replaces everything in one step; a reader never sees a half-replaced list.
- Time limits: load waits up to 30 seconds, the worklist up to 10 seconds; then "The server did not answer in time. Try again."
- Front end: Vite with npm on Node 22, version pinned in the repo.
- Back end: Python 3.12 with uv and a lock file.
- End-to-end check: a Playwright test in the front-end repo, one command (for example `npm run verify`), starting the back end from the sibling `lab-followup-be` folder and the front end, each with an empty test database, then stopping both.
- Logs: one JSON object per line on standard output.

Does this all look correct before I generate the artifact?

- Looks correct
- Request changes

[Answer]: Looks correct
