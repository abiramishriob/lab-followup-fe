import { useRef, useState, type FormEvent } from 'react';
import { Link } from 'react-router';
import { loadResults, type LoadMode, type LoadReport } from '../api/client';
import { checkFileSize } from '../lib/fileCheck';

export const CLEAR_TITLE = 'Clear everything?';
export const CLEAR_TEXT = 'This removes all results, marks and patient ledgers. Continue?';

type LoadState =
  | { kind: 'idle' }
  | { kind: 'confirming' }
  | { kind: 'loading' }
  | { kind: 'done'; report: LoadReport }
  | { kind: 'refused'; message: string }
  | { kind: 'failed'; message: string };

const MODES: { value: LoadMode; testId: string; label: string; hint: string }[] = [
  {
    value: 'add_on_top',
    testId: 'mode-add',
    label: 'Add on top',
    hint: 'Keeps what is stored, your marks and ledgers',
  },
  {
    value: 'clear_existing',
    testId: 'mode-clear',
    label: 'Clear existing',
    hint: 'Removes all results, marks and patient ledgers',
  },
];

function Count({ label, value }: { label: string; value: number }) {
  return (
    <>
      <dt className="text-slate-500">{label}</dt>
      <dd className="font-semibold">{value}</dd>
    </>
  );
}

/**
 * S4 (WF1): choose a CSV file and Add on top or Clear existing, confirm a
 * Clear, then see the counts and any rejected rows before going to the
 * Worklist. LOAD stays disabled until a file and an option are chosen.
 */
export function LoadPage() {
  const [file, setFile] = useState<File | null>(null);
  const [mode, setMode] = useState<LoadMode | null>(null);
  const [state, setState] = useState<LoadState>({ kind: 'idle' });
  const inFlight = useRef(false);
  const formRef = useRef<HTMLFormElement>(null);

  async function send() {
    // Sending is disabled while loading, so a double click sends the file once.
    if (!file || !mode || inFlight.current) return;
    const tooBig = checkFileSize(file);
    if (tooBig) {
      setState({ kind: 'refused', message: tooBig });
      return;
    }
    inFlight.current = true;
    setState({ kind: 'loading' });
    const result = await loadResults(file, mode);
    inFlight.current = false;
    if (result.ok) {
      setState({ kind: 'done', report: result.data });
    } else if (typeof result.status === 'number' && result.status >= 400 && result.status < 500) {
      setState({ kind: 'refused', message: result.message });
    } else {
      setState({ kind: 'failed', message: result.message });
    }
  }

  function submit(event: FormEvent) {
    event.preventDefault();
    if (!file || !mode || inFlight.current) return;
    if (mode === 'clear_existing') {
      setState({ kind: 'confirming' });
    } else {
      void send();
    }
  }

  function cancel() {
    formRef.current?.reset();
    setFile(null);
    setMode(null);
    setState({ kind: 'idle' });
  }

  const loading = state.kind === 'loading';
  const report = state.kind === 'done' ? state.report : null;
  const rejected = report?.rows_rejected ?? [];

  return (
    <section aria-labelledby="load-heading">
      <h1 id="load-heading">Load results</h1>
      <form
        ref={formRef}
        onSubmit={submit}
        className="card flex max-w-xl flex-col items-start gap-4"
      >
        <div
          className={`flex w-full flex-col gap-1.5 transition-opacity ${loading ? 'opacity-60' : ''}`}
        >
          <label htmlFor="results-file" className="font-medium text-blue-900">
            Results file (CSV, up to 5 MB / 5,000 rows)
          </label>
          <input
            id="results-file"
            type="file"
            className="field w-full file:mr-3 file:rounded-md file:border-0 file:bg-blue-50 file:px-3 file:py-1 file:text-blue-700"
            accept=".csv,text/csv"
            data-testid="file-input"
            disabled={loading}
            onChange={(e) => {
              setFile(e.target.files?.[0] ?? null);
              setState({ kind: 'idle' });
            }}
          />
        </div>

        <fieldset
          className={`grid w-full gap-3 transition-opacity sm:grid-cols-2 ${loading ? 'opacity-60' : ''}`}
          disabled={loading}
        >
          <legend className="sr-only">What to do with stored results</legend>
          {MODES.map((option) => (
            <label
              key={option.value}
              className={`relative flex cursor-pointer flex-col gap-1 rounded-lg border p-3 transition-colors focus-within:ring-2 focus-within:ring-blue-300 ${
                mode === option.value
                  ? 'border-blue-600 bg-blue-50 ring-1 ring-blue-600'
                  : 'border-blue-200 bg-white hover:bg-blue-50'
              }`}
            >
              <input
                type="radio"
                name="mode"
                value={option.value}
                checked={mode === option.value}
                data-testid={option.testId}
                className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
                onChange={() => {
                  setMode(option.value);
                  setState({ kind: 'idle' });
                }}
              />
              <span className="font-semibold text-blue-900">{option.label}</span>
              <span className="text-sm text-slate-600">{option.hint}</span>
            </label>
          ))}
        </fieldset>

        {loading && file && (
          <div
            role="status"
            className="w-full rounded-lg border border-blue-100 bg-blue-50/60 p-3"
            data-testid="load-progress"
          >
            <div className="mb-2 flex flex-wrap items-center justify-between gap-x-3 text-sm">
              <span className="font-medium text-blue-900">
                Loading <span data-file-value>{file.name}</span>
              </span>
              <span className="text-slate-500">Checking every row</span>
            </div>
            <div className="progress-indeterminate" />
          </div>
        )}

        <div className="flex gap-2">
          <button
            type="button"
            className="btn-secondary disabled:opacity-60"
            data-testid="load-cancel"
            disabled={loading}
            onClick={cancel}
          >
            Cancel
          </button>
          <button
            type="submit"
            className="btn aria-busy:!bg-blue-600 aria-busy:opacity-80"
            data-testid="load-submit"
            aria-busy={loading}
            disabled={!file || !mode || loading}
          >
            {loading ? (
              <>
                <span className="spinner mr-2" aria-hidden="true" />
                Loading…
              </>
            ) : (
              'Load file'
            )}
          </button>
        </div>
      </form>

      {state.kind === 'confirming' && (
        <div
          className="fixed inset-0 z-30 flex items-center justify-center bg-blue-950/40 p-4"
          data-testid="clear-dialog"
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="clear-title"
            className="card max-w-md shadow-xl"
          >
            <h2 id="clear-title" className="!mt-0">
              {CLEAR_TITLE}
            </h2>
            <p>{CLEAR_TEXT}</p>
            <div className="mt-4 flex justify-end gap-2">
              <button
                type="button"
                className="btn-secondary"
                data-testid="clear-cancel"
                onClick={() => setState({ kind: 'idle' })}
              >
                Cancel
              </button>
              <button
                type="button"
                className="btn"
                data-testid="clear-confirm"
                onClick={() => void send()}
              >
                Clear and load
              </button>
            </div>
          </div>
        </div>
      )}

      {report && (
        <div className="card mt-4 max-w-xl" role="status" data-testid="load-summary">
          <h2 className="!mt-0">Load complete</h2>
          <dl className="grid grid-cols-[max-content_1fr] gap-x-6 gap-y-1">
            <Count label="Rows read" value={report.rows_read} />
            <Count label="Added" value={report.results_added} />
            <Count label="Updated" value={report.results_updated} />
            <Count label="Rejected" value={rejected.length} />
            <Count label="Flagged for missing information" value={report.rows_flagged} />
          </dl>
          {rejected.length > 0 && (
            <>
              <h3 className="mt-4 font-semibold text-blue-900">Rejected rows</h3>
              <ul className="list-disc pl-5" data-testid="rejected-rows">
                {rejected.map((row) => (
                  <li key={row.row_number} data-file-value>
                    {`Row ${row.row_number} — ${row.reason}`}
                  </li>
                ))}
              </ul>
            </>
          )}
          <Link
            to="/worklist"
            className="btn mt-4 no-underline hover:!text-on-accent"
            data-testid="go-to-worklist"
          >
            Go to worklist
          </Link>
        </div>
      )}

      {(state.kind === 'refused' || state.kind === 'failed') && (
        <p role="alert" className="message-error mt-4">
          {state.message}
        </p>
      )}

      {state.kind === 'idle' && (
        <p className="mt-4">
          <Link to="/worklist">Go to the worklist</Link>
        </p>
      )}
    </section>
  );
}
