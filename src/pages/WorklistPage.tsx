import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router';
import {
  getDone,
  getWorklist,
  undoMark,
  type DoneItem,
  type WorklistItem,
  type WorklistResponse,
} from '../api/client';
import { BandChip, overdueText } from '../components/BandChip';
import { MarkButtons } from '../components/MarkButtons';
import { NOT_SAVED_MESSAGE, useSnackbar } from '../components/Snackbar';
import { formatWhen } from '../lib/format';

export const NOTHING_LOADED_MESSAGE = 'No results loaded yet.';
export const NOTHING_OPEN_MESSAGE = 'Nothing open. Every item is marked.';
export const NOTHING_DONE_MESSAGE = 'Nothing marked yet.';

const ALL_CLINICIANS = 'All';
export const PAGE_SIZE = 10;

function valueText(item: WorklistItem): string {
  if (!item.value) return '—';
  return item.unit ? `${item.value} ${item.unit}` : item.value;
}

function Row({
  item,
  rank,
  onChanged,
}: {
  item: WorklistItem;
  rank: number;
  onChanged: () => void;
}) {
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
      <td className="px-3 py-3">
        <MarkButtons
          resultId={item.result_id}
          patientId={item.patient_id}
          nextStep={item.next_step}
          onChanged={onChanged}
        />
      </td>
    </tr>
  );
}

const TH = 'whitespace-nowrap px-3 py-2 text-left text-xs font-semibold uppercase tracking-wide';

function DoneRow({ entry, onUndo }: { entry: DoneItem; onUndo: (markId: string) => void }) {
  return (
    <tr className="align-top odd:bg-white even:bg-blue-50/40" data-testid="done-row">
      <td className="px-3 py-3" data-file-value>
        <div className="font-medium">{entry.patient_name ?? ''}</div>
      </td>
      <td className="px-3 py-3" data-file-value>
        {entry.test_type ?? ''}
      </td>
      <td className="whitespace-nowrap px-3 py-3 font-medium text-blue-800">{entry.mark}</td>
      <td className="whitespace-nowrap px-3 py-3 text-slate-600">{formatWhen(entry.marked_at)}</td>
      <td className="px-3 py-3 text-right">
        <button
          type="button"
          className="btn-secondary"
          data-testid="done-undo"
          onClick={() => onUndo(entry.mark_id)}
        >
          Undo
        </button>
      </td>
    </tr>
  );
}

function Pager({
  current,
  pageCount,
  onPage,
}: {
  current: number;
  pageCount: number;
  onPage: (page: number) => void;
}) {
  if (pageCount <= 1) return null;
  return (
    <nav aria-label="Pages" className="mt-3 flex items-center justify-between gap-3">
      <button
        type="button"
        className="btn-secondary disabled:opacity-50"
        disabled={current === 1}
        onClick={() => onPage(current - 1)}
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
        onClick={() => onPage(current + 1)}
      >
        Next
      </button>
    </nav>
  );
}

const TAB = 'rounded-md px-3 py-1.5 text-sm font-semibold uppercase tracking-wide';

/**
 * S1 Open and S1b Done tabs (U6, U7). Open lists every open item in the back
 * end's order (BR15.1) with one-tap marks; Done lists closed items, newest
 * first, with Undo. The clinician filter narrows both without changing the
 * order (BR17.1). Every value from the file is rendered as a React text
 * child, never as markup (BR3.3, NFR6.3). On an error the last list stays on
 * screen (BR6.3).
 */
export function WorklistPage() {
  const [list, setList] = useState<WorklistResponse | null>(null);
  const [done, setDone] = useState<DoneItem[] | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [clinician, setClinician] = useState(ALL_CLINICIANS);
  const [page, setPage] = useState(1);
  const [params, setParams] = useSearchParams();
  const snackbar = useSnackbar();
  const tab = params.get('tab') === 'done' ? 'done' : 'open';

  const refresh = useCallback(async (quiet = false) => {
    if (!quiet) setLoading(true);
    const result = await getWorklist();
    if (result.ok) {
      setList(result.data);
      setError(null);
    } else {
      setError(result.message);
    }
    try {
      const closed = await getDone();
      if (closed.ok) setDone(closed.data.items);
    } catch {
      // The Done count is secondary: the Open list still shows without it.
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  function chooseTab(next: 'open' | 'done') {
    setParams(next === 'done' ? { tab: 'done' } : {}, { replace: true });
    setPage(1);
  }

  async function undoDone(markId: string) {
    const result = await undoMark(markId);
    if (!result.ok) {
      snackbar(NOT_SAVED_MESSAGE);
      return;
    }
    snackbar('Back on the worklist');
    await refresh(true);
  }

  const clinicians = useMemo(() => {
    const names = new Set<string>();
    for (const item of list?.items ?? []) {
      if (item.ordering_clinician) names.add(item.ordering_clinician);
    }
    for (const entry of done ?? []) {
      if (entry.ordering_clinician) names.add(entry.ordering_clinician);
    }
    return [...names].sort((a, b) => a.localeCompare(b));
  }, [list, done]);

  const matches = (name: string | null | undefined) =>
    clinician === ALL_CLINICIANS || name === clinician;
  const shownOpen = useMemo(
    () => (list?.items ?? []).filter((item) => matches(item.ordering_clinician)),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [list, clinician],
  );
  const shownDone = useMemo(
    () => (done ?? []).filter((entry) => matches(entry.ordering_clinician)),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [done, clinician],
  );
  const shown: unknown[] = tab === 'open' ? shownOpen : shownDone;

  const pageCount = Math.max(1, Math.ceil(shown.length / PAGE_SIZE));
  const current = Math.min(page, pageCount);
  const start = (current - 1) * PAGE_SIZE;
  const pageOpen = shownOpen.slice(start, start + PAGE_SIZE);
  const pageDone = shownDone.slice(start, start + PAGE_SIZE);

  const openCount = list?.items.length ?? 0;
  const doneCount = done?.length ?? 0;
  const nothingStored = list !== null && list.results_stored === 0 && doneCount === 0;
  const showTabs = list !== null && !nothingStored;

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

      {nothingStored && (
        <p>
          {NOTHING_LOADED_MESSAGE} <Link to="/load">Load a file</Link>
        </p>
      )}

      {showTabs && (
        <>
          <div className="mt-4 mb-3 flex flex-wrap items-center justify-between gap-3">
            <div role="tablist" className="flex gap-1">
              <button
                type="button"
                role="tab"
                aria-selected={tab === 'open'}
                data-testid="open-count"
                className={`${TAB} ${tab === 'open' ? 'bg-blue-600 text-white' : 'text-blue-700 hover:bg-blue-50'}`}
                onClick={() => chooseTab('open')}
              >
                {`Open ${openCount}`}
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={tab === 'done'}
                data-testid="done-count"
                className={`${TAB} ${tab === 'done' ? 'bg-blue-600 text-white' : 'text-blue-700 hover:bg-blue-50'}`}
                onClick={() => chooseTab('done')}
              >
                {`Done ${doneCount}`}
              </button>
            </div>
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

          {tab === 'open' && openCount === 0 && (
            <p>
              {NOTHING_OPEN_MESSAGE}{' '}
              <button type="button" className="btn-secondary" onClick={() => chooseTab('done')}>
                See Done
              </button>
            </p>
          )}
          {tab === 'done' && doneCount === 0 && <p>{NOTHING_DONE_MESSAGE}</p>}

          {shown.length === 0 && (tab === 'open' ? openCount : doneCount) > 0 && (
            <p>
              <span>{`No ${tab} items for `}</span>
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
          )}

          {tab === 'open' && shownOpen.length > 0 && (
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
                    <th className={TH}>Mark</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-blue-100">
                  {pageOpen.map((item, index) => (
                    <Row
                      key={item.result_id}
                      item={item}
                      rank={start + index + 1}
                      onChanged={() => void refresh(true)}
                    />
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {tab === 'done' && shownDone.length > 0 && (
            <div className="max-h-[60vh] overflow-auto rounded-lg border border-blue-100 shadow-sm">
              <table
                className="w-full min-w-[34rem] border-collapse text-sm"
                data-testid="done-list"
              >
                <thead className="sticky top-0 z-10 bg-blue-600 text-white">
                  <tr>
                    <th className={TH}>Patient</th>
                    <th className={TH}>Test</th>
                    <th className={TH}>Marked</th>
                    <th className={TH}>When</th>
                    <th className={TH}>
                      <span className="sr-only">Undo</span>
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-blue-100">
                  {pageDone.map((entry) => (
                    <DoneRow key={entry.mark_id} entry={entry} onUndo={(id) => void undoDone(id)} />
                  ))}
                </tbody>
              </table>
            </div>
          )}

          <Pager current={current} pageCount={pageCount} onPage={setPage} />
        </>
      )}
    </section>
  );
}
