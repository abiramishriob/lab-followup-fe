import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router';
import { getWorklist, type WorklistResponse } from '../api/client';

export const NOTHING_LOADED_MESSAGE = 'No results loaded yet.';
export const NOTHING_ABNORMAL_MESSAGE = 'No abnormal results in the loaded file.';

/**
 * WF2: the stored results the team catalogue labels Abnormal, in the order the
 * back end gives (BR3.2). Every value from the file is rendered as a React
 * text child, never as markup (BR3.3, NFR6.3). On an error the last list stays
 * on screen (BR6.3).
 */
export function WorklistPage() {
  const [list, setList] = useState<WorklistResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    setLoading(true);
    const result = await getWorklist();
    if (result.ok) {
      setList(result.data);
      setError(null);
    } else {
      setError(result.message);
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  return (
    <section aria-labelledby="worklist-heading">
      <h1 id="worklist-heading">Worklist</h1>

      {loading && <p role="status">Loading…</p>}

      {error && (
        <p role="alert" className="message-error">
          {error}
        </p>
      )}

      {!loading && (
        <button type="button" data-testid="retry" onClick={() => void refresh()}>
          {error ? 'Try again' : 'Refresh'}
        </button>
      )}

      {list && list.items.length === 0 && (
        <p>
          {list.results_stored === 0 ? NOTHING_LOADED_MESSAGE : NOTHING_ABNORMAL_MESSAGE}{' '}
          <Link to="/load">Load a file</Link>
        </p>
      )}

      {list && list.items.length > 0 && (
        <table data-testid="worklist-table" className="worklist-table">
          <thead>
            <tr>
              <th scope="col">Patient ID</th>
              <th scope="col">Patient name</th>
              <th scope="col">Test type</th>
              <th scope="col">Value</th>
              <th scope="col">Band</th>
              <th scope="col">Result date</th>
            </tr>
          </thead>
          <tbody>
            {list.items.map((item) => (
              <tr key={item.result_id} data-testid="worklist-row">
                <td data-label="Patient ID">{item.patient_id}</td>
                <td data-label="Patient name">{item.patient_name ?? ''}</td>
                <td data-label="Test type">{item.test_type}</td>
                <td data-label="Value">{item.unit ? `${item.value} ${item.unit}` : item.value}</td>
                <td data-label="Band">{item.band}</td>
                <td data-label="Result date">{item.date_resulted}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </section>
  );
}
