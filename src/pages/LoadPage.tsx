import { useEffect, useRef, useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router';
import { loadResults, type LoadReport } from '../api/client';
import { checkFileSize } from '../lib/fileCheck';

/** How long the counts stay on screen before the Worklist opens (BR6.2). */
export const DONE_DELAY_MS = 1500;

type LoadState =
  | { kind: 'idle' }
  | { kind: 'loading' }
  | { kind: 'done'; report: LoadReport }
  | { kind: 'refused'; message: string }
  | { kind: 'failed'; message: string };

/** WF1: choose a CSV file, send it, show the counts, then go to the Worklist. */
export function LoadPage({ doneDelayMs = DONE_DELAY_MS }: { doneDelayMs?: number }) {
  const navigate = useNavigate();
  const [file, setFile] = useState<File | null>(null);
  const [state, setState] = useState<LoadState>({ kind: 'idle' });
  const inFlight = useRef(false);

  useEffect(() => {
    if (state.kind !== 'done') return;
    const timer = setTimeout(() => navigate('/worklist'), doneDelayMs);
    return () => clearTimeout(timer);
  }, [state, doneDelayMs, navigate]);

  async function send(event: FormEvent) {
    event.preventDefault();
    // Sending is disabled while loading, so a double click sends the file once.
    if (!file || inFlight.current) return;
    const tooBig = checkFileSize(file);
    if (tooBig) {
      setState({ kind: 'refused', message: tooBig });
      return;
    }
    inFlight.current = true;
    setState({ kind: 'loading' });
    const result = await loadResults(file);
    inFlight.current = false;
    if (result.ok) {
      setState({ kind: 'done', report: result.data });
    } else if (typeof result.status === 'number' && result.status >= 400 && result.status < 500) {
      setState({ kind: 'refused', message: result.message });
    } else {
      setState({ kind: 'failed', message: result.message });
    }
  }

  const loading = state.kind === 'loading';

  return (
    <section aria-labelledby="load-heading">
      <h1 id="load-heading">Load results</h1>
      <form onSubmit={send} className="card flex max-w-xl flex-col items-start gap-3">
        <label htmlFor="results-file" className="font-medium text-blue-900">
          Choose a CSV results file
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
        <button type="submit" className="btn" data-testid="load-submit" disabled={!file || loading}>
          Load file
        </button>
      </form>

      {loading && (
        <p role="status" className="mt-4 text-blue-700">
          Loading…
        </p>
      )}

      {state.kind === 'done' && (
        <dl
          className="card mt-4 grid max-w-xl grid-cols-[max-content_1fr] gap-x-6 gap-y-1"
          role="status"
        >
          <dt>Rows read</dt>
          <dd className="font-semibold">{state.report.rows_read}</dd>
          <dt>Rows stored</dt>
          <dd className="font-semibold">{state.report.rows_stored}</dd>
          <dt>Rows skipped</dt>
          <dd className="font-semibold">{state.report.rows_skipped}</dd>
        </dl>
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
