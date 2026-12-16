<!-- INVARIANT: examples are single-line HTML comments so a fresh template parses to total=0 (MEMORY_EMPTY). Do NOT un-comment or split across lines. t100 guards this. -->
> This file is kept up to date automatically while the stage runs.

## Interpretations
<!-- example: 2026-05-29T10:14:32Z — chose REST over GraphQL; the consuming team only needs CRUD, revisit if subscriptions land -->

## Deviations
<!-- example: 2026-05-29T10:14:32Z — skipped the optional caching layer the stage prose suggested; the dataset is small enough that it adds risk -->

## Tradeoffs
<!-- example: 2026-05-29T10:14:32Z — picked TDD over BDD this run; the team is unit-first and the domain is well-understood -->

## Open questions
<!-- example: 2026-05-29T10:14:32Z — confirm the retention window with compliance before the next stage hardens the schema -->
- 2026-12-16T06:02:00Z — approved with review-02's four Minor points carried into code-generation and ci-pipeline: (1) concurrency group keyed by github.sha for main pushes so no merge run is cancelled; (2) gitleaks range = pull_request.base.sha..head.sha, event.before..github.sha on push with full-scan fallback when before is all zeros; (3) front-end CI scoped to same-repo pull requests (forks/Dependabot get no secrets; Dependabot needs the key under Dependabot secrets), deploy key created by a repo admin before the first front-end CI run, step-by-step instructions given to the person; (4) back-end webServer output captured with tee to a path outside test-results/ and uploaded on failure
- 2026-12-16T06:02:00Z — NFR Design carry-ins still pending for code-generation: R-10 (oversize-upload test via real Uvicorn or counting ASGI receive), R-11 (413 mid-upload reset; plus front-end size check before upload showing the size message), R-13 now covered in cicd-pipeline step 12
