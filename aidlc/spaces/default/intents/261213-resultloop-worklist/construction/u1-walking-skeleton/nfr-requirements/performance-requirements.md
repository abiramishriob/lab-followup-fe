# Performance Requirements — U1 Walking skeleton (`u1-walking-skeleton`)

Inputs: `construction/u1-walking-skeleton/functional-design/functional-spec.md` (functional-spec), `construction/u1-walking-skeleton/functional-design/rules.md` (rules), `inception/requirements-analysis/requirements.md` (requirements NFR1, NFR2), and the answers in `nfr-requirements-questions.md` (Q1–Q7, confirmed 2026-12-16).

The demo targets in NFR2 are measured on the AWS demo environment, which U9 builds. U1 runs locally, so it sets local budgets that leave room for those targets once the app is deployed.

| ID | Requirement | Target | How it is checked |
|----|-------------|--------|-------------------|
| NFR2.1 | Loading a file and showing its worklist, measured locally (functional-spec WF1 + WF2) | 300-row file: load answered in under 1 s and worklist shown in under 0.5 s on a developer laptop; 5-row skeleton file under 0.5 s end to end | Back-end test timing a 300-row synthetic load; the end-to-end check stays under its own limit |
| NFR2.2 | Worklist read (`GET /worklist`) | Under 200 ms for 300 stored results and under 1 s for 5,000, measured locally | Back-end test with a 5,000-row synthetic store |
| NFR2.3 | How long the pages wait for the back end (BR6.3) | Load waits up to 30 s, worklist up to 10 s; then the page shows "The server did not answer in time. Try again." and keeps what it showed | Front-end component tests with a back end that never answers |
| NFR2.4 | Largest accepted file (BR1.6) | A 5 MB / 5,000-row file loads in under 5 s locally; anything larger is refused before it is stored | Back-end test with a 5,000-row synthetic file and one just over each limit |
| NFR1.1 | Skeleton pages on phone, tablet and laptop | Load and Worklist pages and the shell show with no sideways scrolling at 360, 768 and 1280 px wide | Playwright check at the three widths (final layouts and phone cards come in U6) |

## Notes

- The size and row limits are checked before rows are stored. The back end stops reading a file once it passes 5 MB, so an oversized upload never fills memory.
- The front-end budget is a 2 MB initial download at most, compressed. That keeps the first load fast on a phone, and later units add to the same bundle.
- NFR2's mark target (under 1 s) has nothing to measure in U1, because marking returns "Not implemented yet" until U4.
