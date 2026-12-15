# Team-Level Rules

> This team's affirmed practices and corrections. Loaded after `org.md` as
> strict-additive guidance.
> Populated by the practices-discovery affirmation gate. Edit at the gate,
> not directly.

## Way of Working

We work trunk-based in both repositories. Every change goes on a short-lived
branch, opens a pull request on GitHub, gets one reviewer's approval, and is
squash-merged into `main` once CI is green. `main` is always demoable; we keep no
`develop`, release or long-lived feature branches.

The front-end and back-end developers jointly own how the two sides talk to each
other. The endpoint description that FastAPI generates (the OpenAPI document)
lives in the back-end repo and is the single shared agreement; both sides build
to it, and any change to it is agreed by front-end and back-end developers
together before it merges.

- **Integration branch**: main
- **Changes reach main**: by pull request
- **Branches**: short-lived, one change each
- **Review**: one reviewer approves every pull request before merge
- **Merge style**: squash-merge, one commit per pull request (one per Bolt when
  AI-DLC builds it)
- **Cross-repo contract**: the FastAPI-generated OpenAPI document in the back-end
  repo, owned jointly by front-end and back-end developers; changes are agreed by
  both sides

## Walking Skeleton

Yes, we build a thin end-to-end slice first, to prove the front end, the back end
and stored data connect before the real features go in. The slice runs locally
first; deploying it to AWS comes later.

The slice: the coordinator loads a small synthetic results file in the React app,
the FastAPI back end stores it and returns the open items, and the worklist shows
them. It is verified by one command that runs that whole path end to end
locally, which the person authorises as the Construction Verification Command.

- **Skeleton**: on
- **Skeleton runs**: locally; AWS deployment follows after the skeleton is
  approved

## Testing Posture

We treat tests as part of every Bolt, not a later phase. We build each piece,
then write and run its tests before moving on.

- **Methodology**: test-after
- **Methodology evidence**: the team chose test-after in the interview (Q4, option
  A); it matches the `org.md` default and suits the two-week timeline.
- **Ordering**: Implement each testable layer (API handler, domain rule, React
  component), then write and run that layer's tests before starting the next.
- **Coverage floor**: at least 80% line coverage in each repository, checked
  automatically in CI before merge; a pull request below the floor does not merge.
- **Acceptance cases**: the brief's seven UAT cases each become an automated
  test.
- **CI before merge**: lint, type check, tests and the coverage check run on every
  pull request; a red run blocks the merge.
- **Front-end tooling**: Vitest with React Testing Library for components; a
  browser test (Playwright) for the end-to-end demo path.
- **Back-end tooling**: pytest with pytest-cov; FastAPI's `TestClient` for API
  tests.

## Guard Policy

<!-- Affirmed by the team. Mode: strict, relaxed, or off. Strict here holds for every intent, whatever one person asks in chat; relaxed or off here applies to every intent whose policy came from its scope, unless project.md or the person sets another; changing this line changes it. A section under the retired Change Control heading, written by an earlier release, is still read. -->

## Deployment

We run one `demo` environment on the team's existing AWS account. It is updated
automatically from CI on every merge to `main`, never from a laptop, and a quick
smoke check runs after each deploy. There is no production tier.

- **Environments**: one `demo` environment on AWS; everything else runs locally
- **Trigger**: automatic deploy on every merge to `main`
- **Pipeline**: GitHub Actions in both repos, authenticating to AWS through
  GitHub's OIDC role rather than stored access keys
- **Artifacts**: every build is tagged with its commit SHA so any earlier build
  can be redeployed
- **Smoke check**: after each deploy, CI loads a small synthetic file and checks
  that the worklist endpoint and page respond; a failed check marks the deploy
  failed
- **Rollback**: redeploy the previous build (front end and back end roll back
  independently); the steps are written down and tried once before the demo
- **Hosting**: which AWS services host the front end, back end and data is an
  architecture decision for later stages, not fixed here

## Code Style

We defer to the formatter and linter configured in each repo, and CI fails the
pull request when either complains.

- **Front end**: TypeScript with React; Prettier for formatting; ESLint for
  linting
- **Back end**: Python on FastAPI; Ruff for linting and formatting
- **Naming**: usual conventions in each language, camelCase in TypeScript and
  snake_case in Python
- **Secrets**: no credentials or keys in either repo; configuration comes from
  environment variables or AWS-managed secrets
## Forbidden

<!-- Team-specific forbidden patterns -->

## Mandated

<!-- Team-specific mandates -->

## Corrections

<!-- Self-learning loop appends here. -->
