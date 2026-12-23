import { useCallback, useEffect, useMemo, useState, type MouseEvent } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router';
import {
  getDone,
  getWorklist,
  undoMark,
  type DoneItem,
  type WorklistItem,
  type WorklistResponse,
} from '../api/client';
import { BandChip, overdueText } from '../components/BandChip';
import { MarkMenu } from '../components/MarkButtons';
import { Select } from '../components/Select';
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

/** True below 640px, where each worklist row becomes a card (no sideways scroll). */
function useIsPhone(): boolean {
  const query = '(max-width: 639px)';
  const [isPhone, setIsPhone] = useState(
    () => typeof window !== 'undefined' && window.matchMedia?.(query).matches === true,
  );
  useEffect(() => {
    const list = window.matchMedia?.(query);
    if (!list) return;
    const onChange = () => setIsPhone(list.matches);
    list.addEventListener('change', onChange);
    return () => list.removeEventListener('change', onChange);
  }, []);
  return isPhone;
}

function detailPath(item: WorklistItem): string {
  return `/worklist/${encodeURIComponent(item.result_id)}`;
}

/** Opens the item on a click anywhere in the row, except on its links, buttons and menu. */
function useOpenOnClick(item: WorklistItem) {
  const navigate = useNavigate();
  return (event: MouseEvent<HTMLElement>) => {
    if ((event.target as HTMLElement).closest('a, button, [role="menu"]')) return;
    navigate(detailPath(item));
  };
}

function ChevronRight({ className }: { className: string }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 20 20" fill="currentColor" className={className}>
      <path
        fillRule="evenodd"
        d="M7.21 14.77a.75.75 0 0 1 .02-1.06L11.17 10 7.23 6.29a.75.75 0 1 1 1.04-1.08l4.5 4.25a.75.75 0 0 1 0 1.08l-4.5 4.25a.75.75 0 0 1-1.06-.02Z"
        clipRule="evenodd"
      />
    </svg>
  );
}

function ScorePill({ score }: { score: number }) {
  return (
    <span className={`score-pill ${score === 0 ? 'score-pill-zero' : ''}`} data-testid="row-score">
      <span className="sr-only">score </span>
      {score}
    </span>
  );
}

function NextStep({ step }: { step: string }) {
  return (
    <div className="mt-1 flex gap-1 text-sm font-semibold text-blue-800">
      <span aria-hidden="true">→</span>
      <span data-file-value>{step}</span>
    </div>
  );
}

/** The test name, highlighted; the row itself opens the item. */
function TestName({ item }: { item: WorklistItem }) {
  return (
    <span className="test-link" data-file-value data-testid="row-test">
      {item.test_type}
    </span>
  );
}

/** The › at the row's end: the keyboard way into the item. */
function OpenLink({ item, className }: { item: WorklistItem; className: string }) {
  return (
    <Link
      to={detailPath(item)}
      aria-label={`Open ${item.test_type} for ${item.patient_id}`}
      className="inline-flex rounded-md focus-visible:outline-2 focus-visible:outline-blue-600"
      data-testid="row-open"
    >
      <ChevronRight className={className} />
    </Link>
  );
}

function LabLine({ item }: { item: WorklistItem }) {
  if (!item.lab && !item.lab_range) return null;
  return (
    <div className="mt-0.5 text-xs text-slate-500" data-file-value>
      {item.lab ?? ''}
      {item.lab_range && (
        <span className="whitespace-nowrap">{` (lab range: ${item.lab_range})`}</span>
      )}
    </div>
  );
}

function overdueClass(item: WorklistItem): string {
  return item.days_overdue ? 'font-medium text-red-700' : 'text-slate-500';
}

interface RowProps {
  item: WorklistItem;
  rank: number;
  onChanged: () => void;
}

/** One worklist row (S1): the whole row opens the item; Mark opens a menu. */
function Row({ item, rank, onChanged }: RowProps) {
  const open = useOpenOnClick(item);
  return (
    <tr
      className="group cursor-pointer align-top transition-colors hover:bg-blue-50/70"
      data-testid="worklist-row"
      onClick={open}
    >
      <td className="py-3.5 pr-2 pl-5 font-semibold text-blue-700">{rank}</td>
      <td className="px-2 py-3.5" data-file-value>
        <div className="font-medium" data-testid="row-patient-id">
          {item.patient_id}
        </div>
        <div className="text-slate-500" data-testid="row-patient-name">
          {item.patient_name ?? ''}
        </div>
      </td>
      <td className="px-2 py-3.5">
        <TestName item={item} />
        <div className="mt-1 flex flex-wrap items-center gap-2">
          <span className="font-medium" data-file-value data-testid="row-value">
            {valueText(item)}
          </span>
          <BandChip band={item.band} />
        </div>
        <LabLine item={item} />
      </td>
      <td className="px-2 py-3.5">
        <div className="text-slate-700" data-file-value>
          {item.reason}
        </div>
        <NextStep step={item.next_step} />
      </td>
      <td className="px-2 py-3.5">
        <div className={overdueClass(item)}>{overdueText(item.days_overdue)}</div>
        <div className="text-xs text-slate-500" data-file-value>
          {item.ordering_clinician ?? ''}
        </div>
      </td>
      <td className="px-2 py-3.5">
        <ScorePill score={item.score} />
      </td>
      <td className="px-2 py-3.5">
        <MarkMenu
          resultId={item.result_id}
          patientId={item.patient_id}
          nextStep={item.next_step}
          onChanged={onChanged}
        />
      </td>
      <td className="py-3.5 pr-4">
        <OpenLink
          item={item}
          className="row-go group-hover:translate-x-0.5 group-hover:text-blue-700"
        />
      </td>
    </tr>
  );
}

/** The same row as a card, below 640px. */
function RowCard({ item, rank, onChanged }: RowProps) {
  const open = useOpenOnClick(item);
  return (
    <li
      className="group cursor-pointer rounded-lg border border-blue-100 bg-white p-4 shadow-sm transition-colors hover:bg-blue-50/70"
      data-testid="worklist-row"
      onClick={open}
    >
      <div className="flex items-start justify-between gap-3">
        <div data-file-value>
          <div className="text-xs font-semibold text-blue-700">
            {`#${rank} · `}
            <span data-testid="row-patient-id">{item.patient_id}</span>
          </div>
          <div className="font-medium" data-testid="row-patient-name">
            {item.patient_name ?? ''}
          </div>
        </div>
        <ScorePill score={item.score} />
      </div>
      <div className="mt-3 flex items-center gap-1">
        <TestName item={item} />
        <OpenLink item={item} className="size-4 text-blue-700" />
      </div>
      <div className="mt-1 flex flex-wrap items-center gap-2 text-sm">
        <span className="font-medium" data-file-value data-testid="row-value">
          {valueText(item)}
        </span>
        <BandChip band={item.band} />
        <span className={overdueClass(item)}>{overdueText(item.days_overdue)}</span>
      </div>
      <LabLine item={item} />
      <div className="mt-2 text-sm text-slate-700" data-file-value>
        {item.reason}
      </div>
      <NextStep step={item.next_step} />
      <div className="mt-3 flex items-center justify-between gap-3 border-t border-blue-100 pt-3">
        <span className="text-xs text-slate-500" data-file-value>
          {item.ordering_clinician ?? ''}
        </span>
        <MarkMenu
          resultId={item.result_id}
          patientId={item.patient_id}
          nextStep={item.next_step}
          onChanged={onChanged}
        />
      </div>
    </li>
  );
}

const TH = 'whitespace-nowrap px-2 py-2.5 text-left text-xs font-semibold uppercase tracking-wide';
const TH_FIRST = `${TH} !pl-5`;
const TH_LAST = `${TH} !pr-5`;
const THEAD = 'sticky top-0 z-10 bg-blue-50 text-blue-900';

function RefreshIcon() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="size-4"
    >
      <path d="M21 12a9 9 0 1 1-2.64-6.36L21 8" />
      <path d="M21 3v5h-5" />
    </svg>
  );
}

/** Placeholder rows shaped like the table, shown while the list loads. */
function SkeletonRows() {
  const rows: [string, string, string, string, string, string, string][] = [
    ['w-20', 'w-28', 'w-32', 'w-16', 'w-full', 'w-20', 'w-24'],
    ['w-16', 'w-24', 'w-24', 'w-12', 'w-5/6', 'w-24', 'w-20'],
    ['w-20', 'w-20', 'w-28', 'w-14', 'w-full', 'w-16', 'w-24'],
    ['w-16', 'w-28', 'w-28', 'w-12', 'w-4/5', 'w-20', 'w-20'],
  ];
  const fade = ['', 'opacity-80', 'opacity-60', 'opacity-40'];
  return (
    <div aria-hidden="true" className="overflow-hidden" data-testid="worklist-skeleton">
      <div className="h-10 bg-blue-50" />
      <div className="divide-y divide-blue-100">
        {rows.map(([id, name, test, value, reason, step, mark], index) => (
          <div
            key={index}
            className={`grid grid-cols-[2rem_1fr_1.3fr_.8fr_.9fr_1.6fr_1fr_.9fr] items-start gap-4 px-5 py-4 ${fade[index]}`}
          >
            <span className="bone w-4" />
            <span className="space-y-2">
              <span className={`bone ${id}`} />
              <span className={`bone ${name}`} />
            </span>
            <span className="space-y-2">
              <span className={`bone ${test}`} />
              <span className="bone !h-2 w-24" />
            </span>
            <span className={`bone ${value}`} />
            <span className="bone !h-5 w-20 !rounded-full" />
            <span className="space-y-2">
              <span className={`bone ${reason}`} />
              <span className="bone w-1/2" />
            </span>
            <span className={`bone ${step}`} />
            <span className={`bone !h-6 ${mark} !rounded-md`} />
          </div>
        ))}
      </div>
    </div>
  );
}

function DoneRow({ entry, onUndo }: { entry: DoneItem; onUndo: (markId: string) => void }) {
  return (
    <tr className="align-top odd:bg-white even:bg-blue-50/40" data-testid="done-row">
      <td className="py-3 pr-2 pl-5" data-file-value>
        <div className="font-medium">{entry.patient_name ?? ''}</div>
      </td>
      <td className="px-2 py-3" data-file-value>
        {entry.test_type ?? ''}
      </td>
      <td className="whitespace-nowrap px-2 py-3 font-medium text-blue-800">{entry.mark}</td>
      <td className="whitespace-nowrap px-2 py-3 text-slate-600">{formatWhen(entry.marked_at)}</td>
      <td className="py-3 pr-5 pl-2 text-right">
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
    <nav
      aria-label="Pages"
      className="flex items-center justify-between gap-3 border-t border-blue-100 px-5 py-3"
    >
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
  const isPhone = useIsPhone();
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

  const clinicianOptions = [
    { value: ALL_CLINICIANS, label: 'All clinicians' },
    ...clinicians.map((name) => ({ value: name, label: name, fromFile: true })),
  ];

  return (
    <section aria-labelledby="worklist-heading" className="flex min-h-0 flex-1 flex-col">
      <div className="flex max-h-full min-h-0 flex-col rounded-lg border border-blue-100 bg-white shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3 px-5 pt-4">
          <h1 id="worklist-heading" className="!mb-0">
            Worklist
          </h1>
          {loading ? (
            <div aria-hidden="true" className="flex items-center gap-2">
              <span className="bone !h-4 w-16" />
              <span className="bone !h-9 w-44 !rounded-md" />
              <span className="bone !h-9 w-9 !rounded-md" />
            </div>
          ) : (
            <div className="flex w-full items-center gap-2 sm:w-auto">
              {showTabs && (
                <Select
                  label="Clinician"
                  value={clinician}
                  options={clinicianOptions}
                  testId="clinician-filter"
                  onChange={(value) => {
                    setClinician(value);
                    setPage(1);
                  }}
                />
              )}
              <button
                type="button"
                className={
                  error ? 'btn-secondary h-9 gap-2' : 'btn-secondary h-9 w-9 justify-center !px-0'
                }
                data-testid="retry"
                onClick={() => void refresh()}
              >
                <RefreshIcon />
                {error ? 'Try again' : <span className="sr-only">Refresh</span>}
              </button>
            </div>
          )}
        </div>

        {loading && (
          <span role="status" className="sr-only">
            Loading…
          </span>
        )}

        {error && (
          <p role="alert" className="message-error mx-5 mt-3">
            {error}
          </p>
        )}

        {loading ? (
          <>
            <div aria-hidden="true" className="mt-3 flex gap-6 border-b border-blue-100 px-5">
              <span className="tab !border-blue-200">
                Open <span className="bone !h-4 w-8 !rounded-full" />
              </span>
              <span className="tab">
                Done <span className="bone !h-4 w-5 !rounded-full" />
              </span>
            </div>
            <SkeletonRows />
          </>
        ) : (
          <>
            {nothingStored && (
              <p className="px-5 py-6">
                {NOTHING_LOADED_MESSAGE} <Link to="/load">Load a file</Link>
              </p>
            )}

            {!showTabs && !nothingStored && <div className="pb-4" />}

            {showTabs && (
              <>
                <div role="tablist" className="mt-3 flex gap-6 border-b border-blue-100 px-5">
                  <button
                    type="button"
                    role="tab"
                    aria-selected={tab === 'open'}
                    data-testid="open-count"
                    className="tab"
                    onClick={() => chooseTab('open')}
                  >
                    Open <span className="count-pill">{openCount}</span>
                  </button>
                  <button
                    type="button"
                    role="tab"
                    aria-selected={tab === 'done'}
                    data-testid="done-count"
                    className="tab"
                    onClick={() => chooseTab('done')}
                  >
                    Done <span className="count-pill">{doneCount}</span>
                  </button>
                </div>

                <div
                  className="relative min-h-0 flex-1 overflow-x-hidden overflow-y-auto"
                  data-testid="worklist-scroll"
                >
                  {tab === 'open' && openCount === 0 && (
                    <p className="flex flex-wrap items-center gap-3 px-5 py-6">
                      {NOTHING_OPEN_MESSAGE}{' '}
                      <button
                        type="button"
                        className="btn-secondary"
                        onClick={() => chooseTab('done')}
                      >
                        See Done
                      </button>
                    </p>
                  )}
                  {tab === 'done' && doneCount === 0 && (
                    <p className="px-5 py-6">{NOTHING_DONE_MESSAGE}</p>
                  )}

                  {shown.length === 0 && (tab === 'open' ? openCount : doneCount) > 0 && (
                    <p className="flex flex-wrap items-center gap-1 px-5 py-6">
                      <span>{`No ${tab} items for `}</span>
                      <span data-file-value>{clinician}</span>
                      <span>. </span>
                      <button
                        type="button"
                        className="btn-secondary ml-2"
                        onClick={() => {
                          setClinician(ALL_CLINICIANS);
                          setPage(1);
                        }}
                      >
                        Show all clinicians
                      </button>
                    </p>
                  )}

                  {tab === 'open' && shownOpen.length > 0 && isPhone && (
                    <ul className="space-y-3 bg-slate-50 p-3" data-testid="worklist-list">
                      {pageOpen.map((item, index) => (
                        <RowCard
                          key={item.result_id}
                          item={item}
                          rank={start + index + 1}
                          onChanged={() => void refresh(true)}
                        />
                      ))}
                    </ul>
                  )}

                  {tab === 'open' && shownOpen.length > 0 && !isPhone && (
                    <table
                      className="w-full table-fixed border-collapse text-sm"
                      data-testid="worklist-list"
                    >
                      <colgroup>
                        <col className="w-12" />
                        <col className="w-[15%]" />
                        <col className="w-[22%]" />
                        <col />
                        <col className="w-36" />
                        <col className="w-16" />
                        <col className="w-[6.5rem]" />
                        <col className="w-10" />
                      </colgroup>
                      <thead className={THEAD}>
                        <tr>
                          <th className={TH_FIRST}>#</th>
                          <th className={TH}>Patient</th>
                          <th className={TH}>Test and result</th>
                          <th className={TH}>Why it is here</th>
                          <th className={TH}>Overdue</th>
                          <th className={TH}>Score</th>
                          <th className={TH}>Mark</th>
                          <th className={TH}>
                            <span className="sr-only">Open</span>
                          </th>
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
                  )}

                  {tab === 'done' && shownDone.length > 0 && (
                    <div>
                      <table className="w-full border-collapse text-sm" data-testid="done-list">
                        <thead className={THEAD}>
                          <tr>
                            <th className={TH_FIRST}>Patient</th>
                            <th className={TH}>Test</th>
                            <th className={TH}>Marked</th>
                            <th className={TH}>When</th>
                            <th className={TH_LAST}>
                              <span className="sr-only">Undo</span>
                            </th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-blue-100">
                          {pageDone.map((entry) => (
                            <DoneRow
                              key={entry.mark_id}
                              entry={entry}
                              onUndo={(id) => void undoDone(id)}
                            />
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>

                <Pager current={current} pageCount={pageCount} onPage={setPage} />
              </>
            )}
          </>
        )}
      </div>
    </section>
  );
}
