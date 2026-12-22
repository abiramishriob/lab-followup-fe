import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router';
import { getWorklist, type WorklistItem, type WorklistResponse } from '../api/client';
import { BandChip, overdueText } from '../components/BandChip';

export const NOTHING_LOADED_MESSAGE = 'No results loaded yet.';
export const NOTHING_OPEN_MESSAGE = 'Nothing open. Every item is marked.';

const ALL_CLINICIANS = 'All';

function valueText(item: WorklistItem): string {
  if (!item.value) return '—';
  return item.unit ? `${item.value} ${item.unit}` : item.value;
}

function Row({ item, rank }: { item: WorklistItem; rank: number }) {
  return (
    <li className="worklist-row" data-testid="worklist-row">
      <span className="row-rank">{rank}</span>
      <div className="row-main">
        <div className="row-patient" data-file-value>
          <span data-testid="row-patient-id">{item.patient_id}</span>{' '}
          <span data-testid="row-patient-name">{item.patient_name ?? ''}</span>
        </div>
        <div className="row-test" data-file-value>
          <Link to={`/worklist/${encodeURIComponent(item.result_id)}`} className="row-link">
            <span data-testid="row-test">{item.test_type}</span>
          </Link>
        </div>
        <div className="row-reason" data-file-value>
          {item.reason}
        </div>
        <div className="row-next" data-file-value>
          {item.next_step}
        </div>
      </div>
      <div className="row-facts">
        <span className="row-extra" data-file-value data-testid="row-value">
          {valueText(item)}
        </span>
        <BandChip band={item.band} />
        {(item.lab || item.lab_range) && (
          <span className="row-extra" data-file-value>
            {item.lab ?? ''}
            {item.lab_range ? ` (lab range: ${item.lab_range})` : ''}
          </span>
        )}
        {item.ordering_clinician && (
          <span className="row-extra" data-file-value>
            {item.ordering_clinician}
          </span>
        )}
        <span>{overdueText(item.days_overdue)}</span>
        <span className="row-score">{`score ${item.score}`}</span>
      </div>
    </li>
  );
}

/**
 * S1, Open tab (U6): every open item in the back end's order (BR15.1), with
 * its reason, next step, band, overdue days and score, and a clinician filter
 * that narrows the list without changing the order (BR17.1). Every value from
 * the file is rendered as a React text child, never as markup (BR3.3, NFR6.3).
 * On an error the last list stays on screen (BR6.3).
 */
export function WorklistPage() {
  const [list, setList] = useState<WorklistResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [clinician, setClinician] = useState(ALL_CLINICIANS);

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

  const clinicians = useMemo(() => {
    const names = new Set<string>();
    for (const item of list?.items ?? []) {
      if (item.ordering_clinician) names.add(item.ordering_clinician);
    }
    return [...names].sort((a, b) => a.localeCompare(b));
  }, [list]);

  const shown = useMemo(() => {
    const items = list?.items ?? [];
    return clinician === ALL_CLINICIANS
      ? items
      : items.filter((item) => item.ordering_clinician === clinician);
  }, [list, clinician]);

  return (
    <section aria-labelledby="worklist-heading">
      <h1 id="worklist-heading">Worklist</h1>

      {loading && (
        <>
          <p role="status">Loading…</p>
          {!list && (
            <div aria-hidden="true" className="skeleton-list">
              {[1, 2, 3].map((n) => (
                <div key={n} className="skeleton-row" />
              ))}
            </div>
          )}
        </>
      )}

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
          {list.results_stored === 0 ? NOTHING_LOADED_MESSAGE : NOTHING_OPEN_MESSAGE}{' '}
          {list.results_stored === 0 && <Link to="/load">Load a file</Link>}
        </p>
      )}

      {list && list.items.length > 0 && (
        <>
          <div className="worklist-bar">
            <h2 className="tab-label" data-testid="open-count">
              {`Open ${list.items.length}`}
            </h2>
            <label className="clinician-filter">
              Clinician{' '}
              <select
                value={clinician}
                onChange={(event) => setClinician(event.target.value)}
                data-testid="clinician-filter"
              >
                <option value={ALL_CLINICIANS}>All clinicians</option>
                {clinicians.map((name) => (
                  <option key={name} value={name} data-file-value>
                    {name}
                  </option>
                ))}
              </select>
            </label>
          </div>

          {shown.length === 0 ? (
            <p>
              <span>No open items for </span>
              <span data-file-value>{clinician}</span>
              <span>. </span>
              <button type="button" onClick={() => setClinician(ALL_CLINICIANS)}>
                Show all clinicians
              </button>
            </p>
          ) : (
            <ol className="worklist" data-testid="worklist-list">
              {shown.map((item, index) => (
                <Row key={item.result_id} item={item} rank={index + 1} />
              ))}
            </ol>
          )}
        </>
      )}
    </section>
  );
}
