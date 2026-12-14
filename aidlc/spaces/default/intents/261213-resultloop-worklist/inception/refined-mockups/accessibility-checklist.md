# Accessibility Checklist — ResultLoop

Inputs: `refined-mockups-questions.md` Q6 (accessibility: MUI defaults only, no audit), `inception/requirements-analysis/requirements.md` §9 (WCAG compliance out of scope), `ideation/rough-mockups/wireframes.md` ("Look").

**Target:** no formal accessibility level. ResultLoop relies on what MUI provides by default. This checklist records what that gives and what is knowingly not done, so the gap is visible.

## Provided by MUI defaults (kept, not extended)

| Item | Status | Where |
|------|--------|-------|
| Buttons, tabs, select, radio, dialog are real interactive elements reachable by keyboard | Provided by MUI | All screens |
| Visible focus outline on controls | Provided by MUI | All screens |
| Dialog traps focus and closes on Escape | Provided by MUI | Clear confirmation |
| Snackbar text announced to screen readers | Provided by MUI | Undo messages |
| Every button has visible text | By design (no icon-only buttons) | All screens |
| Band readable without colour (text label on the chip) | By design (Q5) | Worklist, detail |
| Long text wraps, never cut off | By design | Worklist, ledger |

## Knowingly not done (accepted for this MVP)

| Item | Reason |
|------|--------|
| WCAG 2.1 AA audit or automated accessibility tests | Out of scope (requirements §9, Q6) |
| Custom ARIA labels, landmarks and heading checks | Not required (Q6) |
| Contrast check of band chip colours against text | MUI defaults trusted, not verified |
| Screen-reader testing | Not required |
| Keyboard order checks beyond MUI defaults | Not required |

## If this changes later

Turning this into a WCAG 2.1 AA target would add: an automated check (for example axe in the Playwright run), contrast verification of the band colours, heading and landmark structure per screen, and a keyboard-only walkthrough of the demo script.
