import { useState } from 'react';
import { postMark, undoMark, type MarkValue } from '../api/client';
import { NOT_SAVED_MESSAGE, useSnackbar } from './Snackbar';

export const MARKS: MarkValue[] = ['No Action Needed', 'Booked', 'Contacted', 'No response'];

/**
 * The four one-tap marks (US4.1, US4.2). No confirmation: a saved mark shows
 * a snackbar with UNDO. `onChanged(closing)` runs after a mark or an undo is
 * saved so the screen can refresh; `closing` is true when the item left Open.
 */
export function MarkButtons({
  resultId,
  patientId,
  onChanged,
}: {
  resultId: string;
  patientId: string;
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
      className="grid min-w-[11rem] grid-cols-2 gap-1"
      role="group"
      aria-label={`Mark ${patientId}`}
    >
      {MARKS.map((value) => (
        <button
          key={value}
          type="button"
          className="btn-secondary justify-center !px-1.5 !py-1 text-xs leading-tight"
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
