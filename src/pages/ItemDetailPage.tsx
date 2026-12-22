import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router';
import { getResult, type WorklistItem } from '../api/client';
import { BandChip, overdueText } from '../components/BandChip';

export const ITEM_NOT_LOADED_MESSAGE = 'This item could not be loaded.';
const NOT_RECORDED = 'Not recorded';

function Field({ label, value }: { label: string; value: string | null | undefined }) {
  return (
    <>
      <dt>{label}</dt>
      <dd data-file-value>{value || NOT_RECORDED}</dd>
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
  const [item, setItem] = useState<WorklistItem | null>(null);
  const [failed, setFailed] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    void (async () => {
      setLoading(true);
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
  }, [resultId]);

  return (
    <section aria-labelledby="detail-heading">
      <p>
        <Link to="/worklist" data-testid="back-to-worklist">
          Back to worklist
        </Link>
      </p>

      {loading && <p role="status">Loading…</p>}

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

          <dl className="detail-grid">
            <Field label="Result" value={item.unit ? `${item.value} ${item.unit}` : item.value} />
            <dt>Band</dt>
            <dd>
              <BandChip band={item.band} />
            </dd>
            <Field label="Lab" value={item.lab} />
            <Field label="Lab range" value={item.lab_range} />
            <Field label="Clinician" value={item.ordering_clinician} />
            <Field label="Ordered" value={item.date_ordered} />
            <dt>Overdue</dt>
            <dd>{overdueText(item.days_overdue)}</dd>
          </dl>

          <h2>Why it is here</h2>
          <p data-file-value data-testid="detail-reason">
            {item.reason}
          </p>
          <h2>Next step</h2>
          <p data-file-value data-testid="detail-next-step">
            {item.next_step}
          </p>

          <h2>Why this rank</h2>
          <ul className="score-parts" data-testid="score-parts">
            {(item.score_parts ?? []).map((part) => (
              <li key={part.part}>
                <span data-file-value>{part.part}</span>
                <span>{`+${part.points}`}</span>
              </li>
            ))}
            <li className="score-total">
              <span>Total</span>
              <span data-testid="score-total">{item.score}</span>
            </li>
          </ul>
        </>
      )}
    </section>
  );
}
