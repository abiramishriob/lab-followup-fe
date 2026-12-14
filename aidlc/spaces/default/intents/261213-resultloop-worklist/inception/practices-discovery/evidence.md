# Practices Discovery Evidence — ResultLoop

Lead: `aidlc-pipeline-deploy-agent`, working alone (collaborators are off for the
`mvp` scope, so no support reviews ran). Project type: greenfield.

## What was inspected

| Source | What it showed |
|--------|----------------|
| `aidlc/spaces/default/memory/org.md` — Way of Working, Walking Skeleton, Testing Posture, Deployment, Code Style | Framework defaults: trunk-based, integration branch `main`, changes by pull request, squash-merge; skeleton follows the scope; test-after with an 80% line-coverage floor and CI before merge for `mvp`; deploy on merge to staging with a manual production gate; defer to Prettier/ESLint and Black/Ruff |
| `aidlc/spaces/default/memory/team.md` | All sections empty: no affirmed team practices, so this is a first run, not a re-run |
| `.claude/scopes/aidlc-mvp.md` | `skeleton: on`, `collaborators: off` |
| `aidlc/spaces/default/intents/261213-resultloop-worklist/aidlc-state.md` | Greenfield, scope `mvp`, Test Strategy Standard; Construction stages through `ci-pipeline` run; all Operation stages (deployment pipeline, environments, deployment execution, observability) are skipped |
| `ideation/feasibility/constraint-register.md` | React front end, FastAPI back end, AWS (C-T1); this repo is front end only (C-T2); demo deployed on the existing AWS account (C-T4); synthetic data only (C-D1); no clinical interpretation (C-P1); two weeks in total (C-O1); the pod builds from these documents (C-O2) |
| `ideation/feasibility/feasibility-assessment.md` | Top risks are the timeline and the two-codebase contract; AWS deployment is a medium risk |
| `ideation/scope-definition/scope-document.md` | AWS deployment is in scope (#11) but third in the cut order; data must persist after the app closes (#2) |
| Repository root | Only `README.md`, `.gitignore`, `.gitattributes`, `.claude/` and `aidlc/`; one commit (`5980b3f`); no source, tests, CI workflows, linter or formatter config |
| `git remote -v` | `origin` is a GitHub repository |

## What was inferred

- No existing practice can be read from the code, because there is no code. Every
  section of `team-practices.md` is a suggested default from `org.md`, adjusted to
  the project; none is an established team fact.
- Two repositories mean the API contract has to be agreed and versioned early;
  the draft suggests the FastAPI-generated OpenAPI document as the shared source.
- GitHub as the remote makes GitHub Actions the natural CI suggestion; AWS access
  through OIDC avoids stored keys (construction phase rule: no hardcoded secrets).
- The `mvp` scope's `skeleton: on` plus the feasibility risks make a thin
  end-to-end first slice the suggested stance.
- `org.md`'s staging-plus-gated-production model is heavier than a two-week course
  demo needs, and the Operation phase is skipped; the draft suggests a single
  `demo` environment deployed on merge, with deployment pipeline work landing in
  the Construction `ci-pipeline` stage.
- Which AWS services host the app and data is an architecture choice, left to
  later Inception stages rather than fixed as a practice.
- Before the interview no human had stated a hard constraint for this stage, so
  the draft `discovered-rules.md` held `None.`; Q8 has since added the rules.

## What the interview had to resolve (settled below)

1. Way of Working: confirm trunk-based with pull requests and squash-merge into
   `main` for both repos; how many reviewers a pull request needs; who owns the
   API contract.
2. Walking Skeleton: confirm building a thin end-to-end slice first, and whether
   that slice must already run on AWS or only locally.
3. Testing Posture: confirm test-after (or choose TDD, BDD or a mix); confirm the
   80% line-coverage floor in both repos and the suggested test tools.
4. Deployment: one `demo` environment deployed on merge to `main`, or staging
   plus a separately approved demo environment; confirm GitHub Actions with OIDC.
5. Code Style: confirm TypeScript (not plain JavaScript), Prettier and ESLint,
   Ruff for Python, and whether API JSON uses snake_case or camelCase.
6. Hard rules: whether to record "synthetic data only" and "never interpret a
   result clinically" (already ideation constraints C-D1 and C-P1) as standing
   project rules in `discovered-rules.md`.

## Interview decisions

All eight questions answered in `practices-discovery-questions.md`; the
consolidated summary was confirmed ("Looks correct"). The human's answers are
authoritative and override every suggested default above.

| Q | Area | Answer | Recorded as |
|---|------|--------|-------------|
| Q1 | Delivery | A — short-lived branches, pull request with one reviewer, squash-merge into `main`, both repos | Way of Working: integration branch `main`, changes by pull request, one reviewer, squash-merge |
| Q2 | Developer | A & B — joint ownership | Way of Working: the FastAPI-generated endpoint description lives in the back-end repo; front-end and back-end developers agree changes together |
| Q3 | Delivery | A — thin end-to-end slice first, running locally; AWS later | Walking Skeleton: on, local first |
| Q4 | Quality | A — test-after | Testing Posture: Methodology `test-after`, layer-by-layer ordering |
| Q5 | Quality | A — 80% line coverage per repo, checked automatically before merge, plus the seven UAT cases as automated tests | Testing Posture: coverage floor and acceptance cases |
| Q6 | Operations | A — one `demo` environment, auto-deployed on every merge to `main`, quick check after each deploy | Deployment: single demo environment, smoke check, rollback by redeploying the previous build |
| Q7 | Developer | "FastAPI for Python and rest of the things in 'A' looks good." | Code Style: TypeScript + Prettier + ESLint front end; Python FastAPI back end with Ruff; idiomatic naming |
| Q8 | Product owner | A — both hard limits as standing rules | discovered-rules.md: one Mandated rule (synthetic data only), two Forbidden rules (no real patient data; no clinical interpretation or treatment advice) |

Integration notes:

- Q8's combined wording "ALWAYS use synthetic data only; NEVER real patient data"
  was split into one `ALWAYS` rule under `## Mandated` and one `NEVER` rule under
  `## Forbidden`, so each rule is a single list item in the right form.
- Rollback by redeploying the previous build and the commit-SHA tagging that
  makes it possible were carried from the draft to satisfy the Operation
  guardrail that every deployment has a rollback path; Q6 did not ask about them
  separately.

## Unresolved uncertainty

- **Back-end repository**: its name and location are not recorded in this repo;
  the shared OpenAPI document and the back-end CI live there.
- **Where AWS deployment work happens**: the plan skips every Operation stage
  (deployment pipeline, environments, deployment execution, observability), so
  the demo-environment deploy, smoke check and rollback steps have to land in the
  Construction `ci-pipeline` stage or in Code Generation for the deploy Unit.
- **Details not asked directly**: GitHub Actions with OIDC, the specific test
  tools (Vitest, React Testing Library, Playwright, pytest, pytest-cov) and
  commit-SHA artifact tagging come from the draft and were not separate
  interview questions; they stand as the starting choice and can be changed at
  the affirmation gate.
- **API JSON naming**: whether request and response bodies use snake_case or
  camelCase is still open; both sides must agree it as part of the shared
  contract.
- **Pod size and roles**: not recorded; one reviewer per pull request is affirmed
  regardless.
- **AWS hosting services**: deliberately left to later architecture stages.
