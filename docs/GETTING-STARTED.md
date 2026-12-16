# Getting started with ResultLoop

This guide is for an engineer joining ResultLoop. It covers cloning both repos,
installing the AI-DLC tool, running the app, and picking up the AI-DLC work where
the team left it.

ResultLoop has two repos. Clone them **side by side in the same parent folder**,
because the front end's end-to-end check and CI look for `../lab-followup-be`:

```
ResultLoop/
  lab-followup-fe/   React front end. AI-DLC's records and setup live here.
  lab-followup-be/   FastAPI back end
```

Use synthetic test-result data only. Never use real patient data.

## 1. What you need

| Tool             | Version           | Used for                                   |
| ---------------- | ----------------- | ------------------------------------------ |
| Git              | any recent        | both repos                                 |
| Node.js          | 22 (see `.nvmrc`) | front end                                  |
| uv               | recent            | back end (it installs Python 3.12 for you) |
| Claude Code      | recent            | running AI-DLC                             |
| AI-DLC (`aidlc`) | 2.12 or later     | the workflow tool                          |

Install uv with `curl -LsSf https://astral.sh/uv/install.sh | sh`.

## 2. Clone

```sh
mkdir ResultLoop && cd ResultLoop
git clone https://github.com/abiramishriob/lab-followup-fe.git
git clone https://github.com/abiramishriob/lab-followup-be.git
```

## 3. Install the AI-DLC tool

AI-DLC is AWS's AI-Driven Development Life Cycle tool
(<https://awslabs.github.io/aidlc-workflows/>). Install it once per machine, as
your normal user (not with `sudo`):

```sh
curl -fsSL https://github.com/awslabs/aidlc-workflows/releases/latest/download/install.sh | sh
export PATH="$HOME/.local/bin:$PATH"   # add this line to your shell profile too
aidlc version                          # prints: aidlc X.Y.Z (runtime X.Y.Z)
```

To get the exact version the team uses, pin it:
`curl -fsSL https://github.com/awslabs/aidlc-workflows/releases/download/v2.12.0/install.sh | sh -s -- --version 2.12.0`

You do not need to set up the project for AI-DLC: its setup (`.claude/`,
`aidlc/`, `.gitattributes`) is committed in `lab-followup-fe`.

## 4. Install the project and run it

**Back end** (terminal 1):

```sh
cd lab-followup-be
uv sync --locked
cp .env.example .env        # optional: the defaults work locally
uv run uvicorn resultloop.main:app --app-dir src --workers 1 --no-access-log --log-config logging.json --port 8000
```

**Front end** (terminal 2):

```sh
cd lab-followup-fe
npm ci
npm run dev                 # http://localhost:5173
```

**Checks:**

| What                                 | Command (from `lab-followup-fe`)                                                 |
| ------------------------------------ | -------------------------------------------------------------------------------- |
| Front-end tests                      | `npx vitest run --coverage`                                                      |
| Back-end tests                       | `uv --directory ../lab-followup-be run pytest --cov`                             |
| End to end (starts both apps itself) | `npx playwright install chromium` once, then `npm run verify`                    |
| Lint, format and types (front end)   | `npm run lint`, `npx prettier --check .`, `npx tsc -b`                           |
| Lint and format (back end)           | `uv --directory ../lab-followup-be run ruff check .` and `ruff format --check .` |

If you change the API, regenerate the shared contract in the back end with
`uv run python scripts/export_openapi.py`, then regenerate the front-end types
with `npm run gen:api`.

## 5. Start AI-DLC in Claude Code

1. Open a terminal in `lab-followup-fe` and run `claude`.
2. When Claude Code asks whether you trust the folder, choose **Yes, I trust this
   folder**. This approves the AI-DLC hooks and the tool permissions in
   `.claude/settings.json`.
3. If it asks about MCP servers, enable the ones you have credentials for, or skip
   them. AI-DLC works either way.
4. If Claude Code was already open in this folder, quit it and start it again.
   `/clear` is not enough.
5. Type `/aidlc --doctor` to check the setup.

For personal settings, copy `.claude/settings.local.json.example` to
`.claude/settings.local.json`. That file is git-ignored.

## 6. Continue where the team left off

AI-DLC keeps its progress in the repo, under
`aidlc/spaces/default/intents/<work>/`:

- `aidlc-state.md` shows the current phase, stage and Unit.
- Each stage's documents and reviews sit in folders beside it.

To carry on:

1. `git pull` in both repos.
2. Run `claude` in `lab-followup-fe` and type **`/aidlc`** with nothing after it.
   It picks up at the last checkpoint, with no resume menu, and says where the
   work is.
3. Other useful commands:
   - `/aidlc --status` shows where the work is and its settings.
   - Type `/aidlc` with a request such as "redo this stage", "jump to
     code-generation" or "start fresh".
   - When several people build Units, AI-DLC shows which Units are open to take.
4. Every stage stops for your approval. Nothing moves on without it.

## 7. Reading the AI-DLC records

- **Decisions:** only what was said in the AI-DLC chat counts as a decision. See
  `aidlc/spaces/default/intents/261213-resultloop-worklist/AUDIT-NOTE.md`: the
  "Subagent Completed" messages in the audit log are questions, suggested prompts
  and chat summaries, not decisions.
- **Project rules:** the team's and the project's rules are in
  `aidlc/spaces/default/memory/` (`team.md` and `project.md`). Every AI tool in the
  project reads them.
- **Asking questions:** to ask about the work without it being recorded, use a
  Claude session opened outside these project folders.

## 8. Workflow rules for code

- Trunk-based: short-lived branches, a pull request on GitHub, one reviewer, and
  a squash-merge into `main` when CI is green.
- **Merge order:** front-end CI checks out the back end at `main`. Merge the
  back-end pull request first, both the first one and any change to `openapi.json`.
  Then regenerate the types in the front end and open or re-run its pull request.
- Front-end CI reads the back end through a read-only deploy key. A repo admin
  stores it as the `LAB_FOLLOWUP_BE_DEPLOY_KEY` secret.
- Never commit secrets. `.env` files are git-ignored; only `.env.example` is
  committed.
