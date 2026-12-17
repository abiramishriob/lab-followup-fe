# Infrastructure Design Questions — U3 Worklist rules (`u3-worklist-rules`)

Mode: chat (person asked to move fast; answered from the architect's recommendation per this session's standing instruction)

## Q1 [AWS Platform] — CI pipeline changes for U3

Does U3 need any new CI job, trigger, environment or secret beyond what U1/U2's two GitHub Actions workflows already run, or does it fit inside the existing back-end workflow with new test cases and a grown contract file?

[Answer]: Fits inside the existing back-end workflow. U3 adds `GET /worklist` and `GET /results/{result_id}` to `openapi.json` (additive, same contract-drift check) and new test cases for BR11–BR17 within the existing 80%-coverage gate. No new job, trigger, environment, or secret.

Rationale: U3 is a library inside the already-deployed back-end service (logical-components.md); it introduces no new deployable, so it needs no new pipeline shape, matching U2's precedent.

## Q2 [AWS Platform] — Deployment/infrastructure impact

Does U3 need any new AWS resource, environment, or deployment step, or is it carried by U9's existing deployment of the back-end service?

[Answer]: None needed. U3 adds read-only endpoints to the same back-end service U9 already deploys; tech-stack-decisions.md confirmed no new index/library/infra. Deployment, promotion, and rollback stay exactly as U1/U2 left them.

## Consolidated Summary Confirmation

This stage's decision: U3 needs no new CI job, trigger, secret, environment, or AWS resource — it adds test cases and an additive contract change inside the existing back-end pipeline U1/U2 already built.

Options:
- Looks correct
- Request changes

[Answer]: Looks correct
