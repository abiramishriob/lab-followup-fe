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

/**
 * S2, Item detail (U6): the same fields as a worklist row plus "Why this
 * rank", the score parts from the back end (FR8.3). A missing field reads
 * "Not recorded", never blank. The mark buttons and the ledger link belong to
 * U7 and are not here.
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

  return (
    <section aria-labelledby="detail-heading">
      <p className="mb-4">
        <Link to="/worklist" data-testid="back-to-worklist">
          Back to worklist
        </Link>
      </p>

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
        <>
          <h1 id="detail-heading" data-file-value>
            {`${item.test_type} — ${item.patient_id}${item.patient_name ? ` ${item.patient_name}` : ''}`}
          </h1>

          <dl className="card grid grid-cols-[max-content_1fr] items-center gap-x-8 gap-y-2">
            <Field label="Result" value={item.unit ? `${item.value} ${item.unit}` : item.value} />
            <dt className="text-slate-500">Band</dt>
            <dd>
              <BandChip band={item.band} />
            </dd>
            <Field label="Lab" value={item.lab} />
            <Field label="Lab range" value={item.lab_range} />
            <Field label="Clinician" value={item.ordering_clinician} />
            <Field label="Ordered" value={item.date_ordered} />
            <dt className="text-slate-500">Overdue</dt>
            <dd className="font-medium">{overdueText(item.days_overdue)}</dd>
          </dl>

          <h2>Why it is here</h2>
          <p data-file-value data-testid="detail-reason" className="card">
            {item.reason}
          </p>
          <h2>Next step</h2>
          <p data-file-value data-testid="detail-next-step" className="card">
            {item.next_step}
          </p>

          <h2>Why this rank</h2>
          <ul className="card max-w-sm divide-y divide-blue-100 p-0" data-testid="score-parts">
            {(item.score_parts ?? []).map((part) => (
              <li key={part.part} className="flex justify-between gap-4 px-4 py-2">
                <span data-file-value>{part.part}</span>
                <span>{`+${part.points}`}</span>
              </li>
            ))}
            <li className="flex justify-between gap-4 bg-blue-50 px-4 py-2 font-bold text-blue-900">
              <span>Total</span>
              <span data-testid="score-total">{item.score}</span>
            </li>
          </ul>

          <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
            <MarkButtons
              resultId={item.result_id}
              patientId={item.patient_id}
              nextStep={item.next_step}
              onChanged={(closing) => (closing ? navigate('/worklist') : setReloads((n) => n + 1))}
            />
            <Link
              to={`/patients/${encodeURIComponent(item.patient_id)}/ledger`}
              data-testid="view-ledger"
            >
              View patient ledger
            </Link>
          </div>
        </>
      )}
    </section>
  );
}
