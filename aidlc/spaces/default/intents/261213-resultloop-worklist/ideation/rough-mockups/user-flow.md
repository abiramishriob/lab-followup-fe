# User Flow — ResultLoop

The coordinator's core flow, from the scope document's value stream (`aidlc/spaces/default/intents/261213-resultloop-worklist/ideation/scope-definition/scope-document.md`), the intent statement (`aidlc/spaces/default/intents/261213-resultloop-worklist/ideation/intent-capture/intent-statement.md`), the intent backlog (`aidlc/spaces/default/intents/261213-resultloop-worklist/ideation/scope-definition/intent-backlog.md`) and `wireframes.md`.

## Happy Path

```mermaid
flowchart TD
  A[Open ResultLoop] --> B{Results loaded?}
  B -- No --> C[Load results]
  B -- Yes --> D[Worklist: Open tab, ranked by urgency]
  C --> C1{Add on top or clear?}
  C1 -- Add on top --> C3[Load file]
  C1 -- Clear --> C2[Confirm: removes results, marks, ledgers]
  C2 --> C3
  C3 --> C4[Summary: loaded, open items, missing-info rows]
  C4 --> D
  D --> E[Optional: filter by clinician]
  E --> F[Read top row: reason and next step]
  D --> F
  F --> G{Need more detail?}
  G -- Yes --> H[Item detail]
  H --> H1[Optional: patient ledger]
  G -- No --> I[Call clinician / patient outside the app]
  H --> I
  I --> J{Outcome}
  J -- Normal result --> K1[No Action Needed]
  J -- Clinician wants retest, patient told to rebook --> K2[Booked]
  J -- No retest, patient told clinician's advice --> K3[Contacted]
  K1 --> L[Item moves to Done, ledger updated]
  K2 --> L
  K3 --> L
  L --> M{Mistake?}
  M -- Yes --> N[Undo from Done tab or the message]
  N --> D
  M -- No --> D
```

Text version:
1. Open ResultLoop. If nothing is loaded, go to Load results.
2. Load results: pick a file, choose "add on top" or "clear" (clear asks for confirmation), then see the summary.
3. Worklist, Open tab: items ranked by urgency, optionally filtered by clinician.
4. Read the top row's reason and next step; open the item detail or the patient ledger if needed.
5. Call the clinician and/or patient outside the app.
6. Mark the row No Action Needed, Booked or Contacted. It moves to Done and the patient ledger records it.
7. Undo if it was a mistake; otherwise carry on down the list.

## Branches and Recovery

| Situation | What happens |
|-----------|--------------|
| A row has missing information | It stays in the worklist with a flag and a reason such as "Check with lab"; it is never treated as handled |
| Wrong mark | Undo from the confirmation message or the Done tab; the item returns to its ranked place |
| File cannot be read | Nothing loads; plain message and the chance to choose another file |
| Filter shows nothing | Message plus "Show all clinicians" |
| Patient contacted again with no reply | Marked Contacted again; the ledger count rises and pushes the patient up next time |

## Assumptions & Open Questions

- [assumption] A patient with no reply after a contact is marked Contacted again, which is how repeated unanswered contacts reach the ledger. Requirements Analysis should confirm whether "no reply" needs its own mark.
