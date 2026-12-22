import type { WorklistItem } from '../api/client';

/**
 * The band as a small chip (S1, S2). Colour follows the band; the text is the
 * band name itself, shown in capitals by CSS, so no extra wording is added
 * (NFR5.1). An item with no band reads "Needs review".
 */
export function BandChip({ band }: { band: WorklistItem['band'] }) {
  const label = band ?? 'Needs review';
  const tone = band ? band.toLowerCase() : 'none';
  return (
    <span className={`chip chip-${tone}`} data-testid="band-chip">
      {label}
    </span>
  );
}

/** "6 days overdue", "1 day overdue" or "not overdue" (BR13). */
export function overdueText(daysOverdue: number | null | undefined): string {
  if (!daysOverdue) return 'not overdue';
  return `${daysOverdue} ${daysOverdue === 1 ? 'day' : 'days'} overdue`;
}
