# Design System Mapping — ResultLoop

Inputs: `mockups.md`, `interaction-spec.md`, `refined-mockups-questions.md` Q1, Q5, Q6; `ideation/rough-mockups/wireframes.md` ("Look": plain, no brand guidelines).

Design system: **MUI (Material UI)** with its default theme and a few overrides below. [Q1] No brand guidelines exist.

## Component mapping

| ResultLoop element | MUI component | Notes |
|--------------------|---------------|-------|
| Header | AppBar + Toolbar + Typography | Title "ResultLoop"; LOAD RESULTS as a contained Button |
| Footer notice | Typography (variant `caption`) in a Box | "Synthetic data — not real patients" on every screen (FR16) |
| Open / Done tabs | Tabs + Tab | Count in the label |
| Clinician filter | Select (TextField `select`) | Label "Clinician" |
| Worklist (laptop, tablet) | Table, TableHead, TableRow, TableCell | Two lines per row (Q4) |
| Worklist (phone) | Card, CardContent, CardActions | 2×2 button grid |
| Band label | Chip (size `small`) | Colour per band below (Q5) |
| Mark buttons | Button (variant `outlined`) | Text labels in capitals (MUI default) |
| Undo message | Snackbar + Button `UNDO` | 6 s auto-hide |
| Persistent error | Alert (severity `error`) | With TRY AGAIN |
| Loading | Skeleton | List rows and detail blocks |
| Item detail fields | Grid + Typography | "Not recorded" for blanks |
| Why this rank | List + ListItem | Points right-aligned |
| Ledger | Table (laptop), Card (phone) | Source column |
| Load form | Button (file input), RadioGroup, Radio, Button | LOAD disabled until ready |
| Clear confirmation | Dialog | Full screen on phone |
| Load summary | Paper + Typography + List | Rejected rows listed |

## Tokens (theme overrides)

| Token | Value | Use |
|-------|-------|-----|
| `palette.primary` | MUI default blue | Header, contained buttons |
| Band — NORMAL | MUI `success` (green) | BandChip |
| Band — BORDERLINE | MUI `warning` (amber) | BandChip |
| Band — ABNORMAL | MUI `error` (red) | BandChip |
| Band — PENDING | MUI `info` (blue) | BandChip |
| Band — NO BAND | MUI `default` (grey) | BandChip |
| Typography | MUI default (Roboto), body 14 px on laptop, 16 px on phone | All text |
| Row line 2 | `body2`, `text.secondary` | Facts line |
| Spacing | MUI 8 px grid | All layout |
| Breakpoints | MUI defaults: `sm` 600, `md` 900, `lg` 1200; layout switches: phone < 768 (custom), tablet 768–1023, laptop ≥ 1024 | Responsive rules in interaction-spec |

The text of each band chip carries its meaning; colour only repeats it (Q5).

## Responsive rules

| Size | Worklist | Item detail | Ledger | Load |
|------|----------|-------------|--------|------|
| Phone < 768 px | Cards, 2×2 buttons, line 2 shortened | Single column | Cards | Single column; dialog full screen |
| Tablet 768–1023 px | Table; next step under reason | Two columns | Table | Centered form |
| Laptop ≥ 1024 px | Full table | Two columns | Table | Centered form |

Tested sizes: 360, 768 and 1280 px in current Chrome, Safari and Edge (NFR1).

## What we do not add

- No custom icon set; text labels only.
- No dark mode.
- No custom accessibility work beyond MUI defaults (Q6).
