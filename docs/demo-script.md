# ResultLoop demo script (about 8 minutes)

Synthetic data only. Planted patient IDs are the same on every run.

## Before the demo

```bash
node scripts/gen-demo-data.mjs --out /tmp/demo   # fresh dates, so overdue counts are right today
```

Start the back end and front end (see each README), open the app, and have `/tmp/demo/demo-300.csv` ready. `e2e/fixtures/demo-300.key.json` lists every planted row with its file line.

## Walkthrough

| Time | Step                   | Say and show                                                                                                                                                               |
| ---- | ---------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 0:00 | Load                   | Open **Load**. Choose `demo-300.csv`, pick **Clear existing**, press Load, confirm. Summary: 300 read, 300 added, 0 rejected. Press **Go to the worklist**.                |
| 1:00 | Worklist               | Open items ranked by score. Sticky header, 10 rows a page. Point out chip, reason, next step, overdue and score.                                                           |
| 2:00 | UAT-2                  | Find **SYN-9002** (Potassium 6.1, Abnormal). Reason "Abnormal result, no follow-up recorded", step **Ask clinician**.                                                      |
| 2:45 | UAT-3                  | **SYN-9003** (Haemoglobin 11.9, Borderline) scores below **SYN-9013** (9.0, Abnormal).                                                                                     |
| 3:15 | UAT-4                  | **SYN-9004** (HbA1c, not yet resulted): "Result overdue by n days", step **Rebook test**.                                                                                  |
| 3:45 | UAT-5                  | **SYN-9005** (TSH, reviewed, no note): step "Inform patient of the clinician's review".                                                                                    |
| 4:15 | UAT-6                  | **SYN-9006** and **SYN-9016** (Potassium 5.3 from two labs). Different printed ranges (3.5-5.1 and 3.5-5.5), same band.                                                    |
| 5:00 | UAT-7                  | **SYN-9007** was called twice with no response: "Patient not reached 2 times", step **Call patient again**, score 4 above its twin **SYN-9017**.                           |
| 5:45 | UAT-1                  | **SYN-9001** (Creatinine 0.9): "Normal result", score 0, step **Mark No Action Needed**. Last pages of the list.                                                           |
| 6:15 | Filter and marks       | Filter by clinician. On a row press its offered mark (buttons follow the next step). Snackbar, then **Undo**. Done tab, Undo from there.                                   |
| 7:00 | No response and ledger | Press **No response** on a call-again row: the score rises by 2 and the row stays. Open the item, **View patient ledger**: newest first, Undo only on coordinator entries. |
| 7:40 | Clear                  | Back on **Load**, load again with **Add on top** (marks survive), or **Clear existing** to reset.                                                                          |

## Check before presenting

```bash
npm run verify   # includes the 7 UAT tests in e2e/uat.spec.ts
```
