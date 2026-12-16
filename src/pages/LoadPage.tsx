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
      <form onSubmit={send} className="load-form">
        <label htmlFor="results-file">Choose a CSV results file</label>
        <input
          id="results-file"
          type="file"
          accept=".csv,text/csv"
          data-testid="file-input"
          disabled={loading}
          onChange={(e) => {
            setFile(e.target.files?.[0] ?? null);
            setState({ kind: 'idle' });
          }}
        />
        <button type="submit" data-testid="load-submit" disabled={!file || loading}>
          Load file
        </button>
      </form>

      {loading && <p role="status">Loading…</p>}

      {state.kind === 'done' && (
        <dl className="load-report" role="status">
          <dt>Rows read</dt>
          <dd>{state.report.rows_read}</dd>
          <dt>Rows stored</dt>
          <dd>{state.report.rows_stored}</dd>
          <dt>Rows skipped</dt>
          <dd>{state.report.rows_skipped}</dd>
        </dl>
      )}

      {(state.kind === 'refused' || state.kind === 'failed') && (
        <p role="alert" className="message-error">
          {state.message}
        </p>
      )}

      {state.kind === 'idle' && (
        <p>
          <Link to="/worklist">Go to the worklist</Link>
        </p>
      )}
    </section>
  );
}
