import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router';
import { getWorklist, type WorklistItem, type WorklistResponse } from '../api/client';
import { BandChip, overdueText } from '../components/BandChip';

export const NOTHING_LOADED_MESSAGE = 'No results loaded yet.';
export const NOTHING_OPEN_MESSAGE = 'Nothing open. Every item is marked.';

const ALL_CLINICIANS = 'All';
export const PAGE_SIZE = 10;

function valueText(item: WorklistItem): string {
  if (!item.value) return '—';
  return item.unit ? `${item.value} ${item.unit}` : item.value;
}

function Row({ item, rank }: { item: WorklistItem; rank: number }) {
  return (
    <tr
      className="align-top odd:bg-white even:bg-blue-50/40 hover:bg-blue-50"
      data-testid="worklist-row"
    >
      <td className="px-3 py-3 font-semibold text-blue-700">{rank}</td>
      <td className="px-3 py-3" data-file-value>
        <div className="whitespace-nowrap font-medium" data-testid="row-patient-id">
          {item.patient_id}
        </div>
        <div className="text-slate-500" data-testid="row-patient-name">
          {item.patient_name ?? ''}
        </div>
      </td>
      <td className="px-3 py-3" data-file-value>
        <Link to={`/worklist/${encodeURIComponent(item.result_id)}`} className="font-semibold">
          <span data-testid="row-test">{item.test_type}</span>
        </Link>
        {(item.lab || item.lab_range) && (
          <div className="text-xs text-slate-500">
            {item.lab ?? ''}
            {item.lab_range ? ` (lab range: ${item.lab_range})` : ''}
          </div>
        )}
      </td>
      <td className="hidden px-3 py-3 md:table-cell" data-file-value data-testid="row-value">
        {valueText(item)}
      </td>
      <td className="whitespace-nowrap px-3 py-3">
        <BandChip band={item.band} />
      </td>
      <td className="px-3 py-3" data-file-value>
        {item.reason}
      </td>
      <td className="hidden px-3 py-3 font-medium text-blue-800 lg:table-cell" data-file-value>
        {item.next_step}
      </td>
      <td
        className="hidden whitespace-nowrap px-3 py-3 text-slate-600 md:table-cell"
        data-file-value
      >
        {item.ordering_clinician ?? ''}
      </td>
      <td className="whitespace-nowrap px-3 py-3 text-slate-600">
        {overdueText(item.days_overdue)}
      </td>
      <td className="whitespace-nowrap px-3 py-3 text-right font-semibold text-blue-900">{`score ${item.score}`}</td>
    </tr>
  );
}

const TH = 'whitespace-nowrap px-3 py-2 text-left text-xs font-semibold uppercase tracking-wide';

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
  const [page, setPage] = useState(1);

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

  const pageCount = Math.max(1, Math.ceil(shown.length / PAGE_SIZE));
  const current = Math.min(page, pageCount);
  const pageItems = shown.slice((current - 1) * PAGE_SIZE, current * PAGE_SIZE);

  return (
    <section aria-labelledby="worklist-heading">
      <h1 id="worklist-heading">Worklist</h1>

      {loading && (
        <>
          <p role="status" className="text-blue-700">
            Loading…
          </p>
          {!list && (
            <div aria-hidden="true" className="skeleton-list">
              {[1, 2, 3].map((n) => (
                <div key={n} className="mt-2 h-14 animate-pulse rounded-md bg-blue-100" />
              ))}
            </div>
          )}
        </>
      )}

      {error && (
        <p role="alert" className="message-error mb-3">
          {error}
        </p>
      )}

      {!loading && (
        <button
          type="button"
          className="btn mb-2"
          data-testid="retry"
          onClick={() => void refresh()}
        >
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
          <div className="mt-4 mb-3 flex flex-wrap items-center justify-between gap-3">
            <h2
              className="!m-0 text-sm font-semibold uppercase tracking-wide"
              data-testid="open-count"
            >
              {`Open ${list.items.length}`}
            </h2>
            <label className="flex items-center gap-2 text-sm text-slate-600">
              Clinician{' '}
              <select
                className="field"
                value={clinician}
                onChange={(event) => {
                  setClinician(event.target.value);
                  setPage(1);
                }}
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
              <button
                type="button"
                className="btn-secondary"
                onClick={() => {
                  setClinician(ALL_CLINICIANS);
                  setPage(1);
                }}
              >
                Show all clinicians
              </button>
            </p>
          ) : (
            <div className="max-h-[60vh] overflow-auto rounded-lg border border-blue-100 shadow-sm">
              <table
                className="w-full min-w-[56rem] border-collapse text-sm"
                data-testid="worklist-list"
              >
                <thead className="sticky top-0 z-10 bg-blue-600 text-white">
                  <tr>
                    <th className={TH}>#</th>
                    <th className={TH}>Patient</th>
                    <th className={TH}>Test</th>
                    <th className={`${TH} hidden md:table-cell`}>Result</th>
                    <th className={TH}>Band</th>
                    <th className={TH}>Why it is here</th>
                    <th className={`${TH} hidden lg:table-cell`}>Next step</th>
                    <th className={`${TH} hidden md:table-cell`}>Clinician</th>
                    <th className={TH}>Overdue</th>
                    <th className={`${TH} text-right`}>Score</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-blue-100">
                  {pageItems.map((item, index) => (
                    <Row
                      key={item.result_id}
                      item={item}
                      rank={(current - 1) * PAGE_SIZE + index + 1}
                    />
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {pageCount > 1 && (
            <nav aria-label="Pages" className="mt-3 flex items-center justify-between gap-3">
              <button
                type="button"
                className="btn-secondary disabled:opacity-50"
                disabled={current === 1}
                onClick={() => setPage(current - 1)}
              >
                Previous
              </button>
              <span className="text-sm text-slate-600" data-testid="page-status">
                {`Page ${current} of ${pageCount}`}
              </span>
              <button
                type="button"
                className="btn-secondary disabled:opacity-50"
                disabled={current === pageCount}
                onClick={() => setPage(current + 1)}
              >
                Next
              </button>
            </nav>
          )}
        </>
      )}
    </section>
  );
}
