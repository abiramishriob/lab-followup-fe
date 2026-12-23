import { useState } from 'react';
import { postMark, undoMark, type MarkValue } from '../api/client';
import { NOT_SAVED_MESSAGE, useSnackbar } from './Snackbar';

export const MARKS: MarkValue[] = ['No Action Needed', 'Booked', 'Contacted', 'No response'];

/**
 * Which marks make sense for each fixed next step (FR9). An unknown step shows
 * all four, so a new wording never leaves an item unmarkable.
 */
const MARKS_BY_NEXT_STEP: Record<string, MarkValue[]> = {
  'Call patient again': ['Booked', 'Contacted', 'No response'],
  'Call patient to rebook': ['Booked', 'Contacted', 'No response'],
  'Rebook test': ['Booked', 'Contacted'],
  'Ask clinician': ['Contacted'],
  'Check with lab': ['Contacted'],
  "Inform patient of the clinician's review": ['Contacted', 'No response'],
  'Mark No Action Needed': ['No Action Needed'],
};

export function marksFor(nextStep: string): MarkValue[] {
  return MARKS_BY_NEXT_STEP[nextStep] ?? MARKS;
}

/**
 * The one-tap one-tap marks (US4.1, US4.2). No confirmation: a saved mark shows
 * a snackbar with UNDO. `onChanged(closing)` runs after a mark or an undo is
 * saved so the screen can refresh; `closing` is true when the item left Open.
 */
export function MarkButtons({
  resultId,
  patientId,
  nextStep,
  onChanged,
}: {
  resultId: string;
  patientId: string;
  nextStep: string;
  onChanged: (closing: boolean) => void;
}) {
  const [busy, setBusy] = useState(false);
  const snackbar = useSnackbar();

  async function mark(value: MarkValue) {
    if (busy) return;
    setBusy(true);
    const result = await postMark(resultId, value);
    setBusy(false);
    if (!result.ok) {
      snackbar(NOT_SAVED_MESSAGE);
      return;
    }
    const closing = value !== 'No response';
    snackbar(closing ? `Marked ${value}` : `No response recorded for ${patientId}`, () => {
      void undoMark(result.data.mark_id).then((undone) => {
        if (undone.ok) {
          snackbar(closing ? 'Back on the worklist' : 'No response removed');
          onChanged(false);
        } else {
          snackbar(NOT_SAVED_MESSAGE);
        }
      });
    });
    onChanged(closing);
  }

  return (
    <div
      className="flex min-w-[9.5rem] flex-wrap gap-1.5"
      role="group"
      aria-label={`Mark ${patientId}`}
    >
      {marksFor(nextStep).map((value) => (
        <button
          key={value}
          type="button"
          className="btn-secondary justify-center !px-2 !py-1 text-xs leading-tight"
          disabled={busy}
          data-testid={`mark-${value.toLowerCase().replace(/ /g, '-')}`}
          onClick={() => void mark(value)}
        >
          {value}
        </button>
      ))}
    </div>
  );
}
