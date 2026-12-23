import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router';
import { getResult, type WorklistItem } from '../api/client';
import { BandChip, overdueText } from '../components/BandChip';
import { MarkButtons } from '../components/MarkButtons';

export const ITEM_NOT_LOADED_MESSAGE = 'This item could not be loaded.';
const NOT_RECORDED = 'Not recorded';

function Field({ label, value }: { label: string; value: string | null | undefined }) {
  return (
    <>
      <dt className="text-slate-500">{label}</dt>
      <dd data-file-value className="font-medium">
        {value || NOT_RECORDED}
      </dd>
    </>
  );
}

function Tag({ children }: { children: string }) {
  return (
    <span className="rounded-md bg-slate-100 px-2 py-1 text-xs text-slate-700" data-file-value>
      {children}
    </span>
  );
}

function BackIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 20 20" fill="currentColor" className="size-4">
      <path
        fillRule="evenodd"
        d="M12.79 5.23a.75.75 0 0 1-.02 1.06L8.83 10l3.94 3.71a.75.75 0 1 1-1.04 1.08l-4.5-4.25a.75.75 0 0 1 0-1.08l4.5-4.25a.75.75 0 0 1 1.06.02Z"
        clipRule="evenodd"
      />
    </svg>
  );
}

/**
 * S2, Item detail (U6, U7): a header with the test, band, patient and score;
 * tiles for the result, overdue days and unanswered contacts; the next step
 * with its marks beside it; "Why this rank" as bars (FR8.3); the details. A
 * missing field reads "Not recorded", never blank.
 */
export function ItemDetailPage() {
  const { resultId = '' } = useParams();
  const navigate = useNavigate();
  const [reloads, setReloads] = useState(0);
  const [item, setItem] = useState<WorklistItem | null>(null);
  const [failed, setFailed] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    void (async () => {
      const result = await getResult(resultId);
      if (cancelled) return;
      if (result.ok) {
        setItem(result.data);
        setFailed(false);
      } else {
        setItem(null);
        setFailed(true);
      }
      setLoading(false);
    })();
    return () => {
      cancelled = true;
    };
  }, [resultId, reloads]);

  const parts = item?.score_parts ?? [];
  const largest = Math.max(1, item?.score ?? 0, ...parts.map((part) => part.points));
  const unanswered = item?.unanswered_contacts ?? 0;

  return (
    <section aria-labelledby="detail-heading">
      <nav aria-label="Breadcrumb" className="mb-4 flex items-center gap-2 text-sm">
        <Link
          to="/worklist"
          data-testid="back-to-worklist"
          className="inline-flex items-center gap-1 font-medium"
        >
          <BackIcon />
          Worklist
        </Link>
        {item && (
          <>
            <span aria-hidden="true" className="text-slate-300">
              /
            </span>
            <span className="text-slate-500" data-file-value>
              {item.patient_id}
            </span>
          </>
        )}
      </nav>

      {loading && (
        <p role="status" className="text-blue-700">
          Loading…
        </p>
      )}

      {failed && (
        <p role="alert" className="message-error">
          {ITEM_NOT_LOADED_MESSAGE}
        </p>
      )}

      {item && (
        <div className="space-y-4">
          <div className="rounded-lg border border-blue-100 bg-white p-6 shadow-sm">
            <div className="flex flex-wrap items-start justify-between gap-6">
              <div>
                <div className="flex flex-wrap items-center gap-3">
                  <h1 id="detail-heading" className="!mb-0" data-file-value>
                    {item.test_type}
                  </h1>
                  <BandChip band={item.band} />
                </div>
                <p className="mt-1.5 text-slate-600" data-file-value data-testid="detail-patient">
                  <span className="font-semibold text-slate-800">{item.patient_id}</span>
                  {item.patient_name ? ` · ${item.patient_name}` : ''}
                </p>
                <div className="mt-3 flex flex-wrap gap-2">
                  {item.lab && <Tag>{item.lab}</Tag>}
                  {item.ordering_clinician && <Tag>{item.ordering_clinician}</Tag>}
                  {item.date_ordered && <Tag>{`Ordered ${item.date_ordered}`}</Tag>}
                </div>
              </div>
              <div className="rounded-lg bg-blue-600 px-5 py-3 text-center text-on-accent">
                <div className="text-xs font-semibold tracking-wide uppercase opacity-80">
                  Priority score
                </div>
                <div className="text-3xl font-bold tabular-nums">{item.score}</div>
              </div>
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-3">
            <div className="tile">
              <div className="tile-label">Result</div>
              <div className="tile-value" data-file-value>
                {item.value || NOT_RECORDED}
                {item.unit && (
                  <span className="text-base font-medium text-slate-500">{` ${item.unit}`}</span>
                )}
              </div>
              {item.lab_range && (
                <div className="mt-1 text-sm text-slate-500" data-file-value>
                  {`Range ${item.lab_range}`}
                </div>
              )}
            </div>
            <div className="tile">
              <div className="tile-label">Overdue</div>
              <div className={`tile-value ${item.days_overdue ? '!text-red-700' : ''}`}>
                {overdueText(item.days_overdue)}
              </div>
            </div>
            <div className="tile">
              <div className="tile-label">Unanswered contacts</div>
              <div className="tile-value">{unanswered}</div>
              <Link
                to={`/patients/${encodeURIComponent(item.patient_id)}/ledger`}
                data-testid="view-ledger"
                className="mt-1 inline-block text-sm"
              >
                View patient ledger
              </Link>
            </div>
          </div>

          <div className="rounded-lg border border-l-4 border-blue-200 border-l-blue-600 bg-blue-50/60 p-5">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div className="max-w-xl">
                <div className="tile-label !text-blue-700">Next step</div>
                <p
                  className="mt-1 text-xl font-semibold text-blue-950"
                  data-file-value
                  data-testid="detail-next-step"
                >
                  {item.next_step}
                </p>
                <p className="mt-2 text-sm text-slate-700">
                  <span className="font-semibold">Why it is here: </span>
                  <span data-file-value data-testid="detail-reason">
                    {item.reason}
                  </span>
                </p>
              </div>
              <MarkButtons
                resultId={item.result_id}
                patientId={item.patient_id}
                nextStep={item.next_step}
                onChanged={(closing) =>
                  closing ? navigate('/worklist') : setReloads((n) => n + 1)
                }
              />
            </div>
          </div>

          <div className="grid gap-4 lg:grid-cols-[1fr_20rem]">
            <div className="rounded-lg border border-blue-100 bg-white p-5 shadow-sm">
              <h2 className="!mt-0">Why this rank</h2>
              <ul className="space-y-3 text-sm" data-testid="score-parts">
                {parts.map((part) => (
                  <li key={part.part}>
                    <div className="mb-1 flex justify-between gap-4">
                      <span data-file-value>{part.part}</span>
                      <span className="font-semibold tabular-nums">{`+${part.points}`}</span>
                    </div>
                    <div className="bar" aria-hidden="true">
                      <div
                        className="h-full rounded-full bg-blue-600"
                        style={{ width: `${Math.round((part.points / largest) * 100)}%` }}
                      />
                    </div>
                  </li>
                ))}
                <li className="flex justify-between gap-4 border-t border-blue-100 pt-3 text-base font-bold text-blue-900">
                  <span>Total</span>
                  <span data-testid="score-total" className="tabular-nums">
                    {item.score}
                  </span>
                </li>
              </ul>
            </div>
            <div className="rounded-lg border border-blue-100 bg-white p-5 shadow-sm">
              <h2 className="!mt-0">Details</h2>
              <dl className="grid grid-cols-[max-content_1fr] gap-x-4 gap-y-2 text-sm">
                <Field label="Lab" value={item.lab} />
                <Field label="Lab range" value={item.lab_range} />
                <Field label="Clinician" value={item.ordering_clinician} />
                <Field label="Ordered" value={item.date_ordered} />
              </dl>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
