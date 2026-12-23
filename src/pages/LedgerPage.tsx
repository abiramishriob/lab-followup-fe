import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router';
import { getLedger, undoMark, type LedgerResponse } from '../api/client';
import { NOT_SAVED_MESSAGE, useSnackbar } from '../components/Snackbar';
import { formatWhen } from '../lib/format';

export const LEDGER_NOT_LOADED_MESSAGE = 'The ledger could not be loaded.';
export const LEDGER_EMPTY_MESSAGE = 'No marks or calls recorded yet.';

/**
 * S3, Patient ledger (U7): every mark and call for one patient, newest first
 * (BR20.1). Coordinator entries can be undone; file-seeded attempts cannot.
 * An unknown patient reads as an empty ledger, not an error.
 */
export function LedgerPage() {
  const { patientId = '' } = useParams();
  const navigate = useNavigate();
  const snackbar = useSnackbar();
  const [ledger, setLedger] = useState<LedgerResponse | null>(null);
  const [failed, setFailed] = useState(false);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    const result = await getLedger(patientId);
    if (result.ok) {
      setLedger(result.data);
      setFailed(false);
    } else {
      setLedger(null);
      setFailed(true);
    }
    setLoading(false);
  }, [patientId]);

  useEffect(() => {
    void load();
  }, [load]);

  async function undo(entryId: string) {
    const result = await undoMark(entryId);
    if (!result.ok) {
      snackbar(NOT_SAVED_MESSAGE);
      return;
    }
    snackbar('Entry removed');
    await load();
  }

  return (
    <section aria-labelledby="ledger-heading">
      <p className="mb-4">
        <button
          type="button"
          className="btn-secondary"
          data-testid="ledger-back"
          onClick={() => navigate(-1)}
        >
          Back
        </button>{' '}
        <Link to="/worklist">Worklist</Link>
      </p>
      <h1 id="ledger-heading" data-file-value>
        {`Patient ledger — ${patientId}`}
      </h1>

      {loading && (
        <p role="status" className="text-blue-700">
          Loading…
        </p>
      )}
      {failed && (
        <p role="alert" className="message-error">
          {LEDGER_NOT_LOADED_MESSAGE}
        </p>
      )}

      {ledger && ledger.entries.length === 0 && <p>{LEDGER_EMPTY_MESSAGE}</p>}

      {ledger && ledger.entries.length > 0 && (
        <div className="overflow-auto rounded-lg border border-blue-100 shadow-sm">
          <table className="w-full min-w-[34rem] border-collapse text-sm" data-testid="ledger-list">
            <thead className="bg-blue-600 text-on-accent">
              <tr>
                {['When', 'Test', 'Entry', 'Source'].map((h) => (
                  <th
                    key={h}
                    className="px-3 py-2 text-left text-xs font-semibold tracking-wide whitespace-nowrap uppercase"
                  >
                    {h}
                  </th>
                ))}
                <th className="px-3 py-2">
                  <span className="sr-only">Undo</span>
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-blue-100">
              {ledger.entries.map((entry) => (
                <tr
                  key={entry.entry_id}
                  className="odd:bg-white even:bg-blue-50/40"
                  data-testid="ledger-row"
                >
                  <td className="px-3 py-3 whitespace-nowrap text-slate-600">
                    {formatWhen(entry.recorded_at)}
                  </td>
                  <td className="px-3 py-3" data-file-value>
                    {entry.test_type ?? ''}
                  </td>
                  <td className="px-3 py-3 font-medium text-blue-800">{entry.entry}</td>
                  <td className="px-3 py-3">
                    {entry.source === 'coordinator' ? 'Coordinator' : 'Results file'}
                  </td>
                  <td className="px-3 py-3 text-right">
                    {entry.source === 'coordinator' && (
                      <button
                        type="button"
                        className="btn-secondary"
                        data-testid="ledger-undo"
                        onClick={() => void undo(entry.entry_id)}
                      >
                        Undo
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
