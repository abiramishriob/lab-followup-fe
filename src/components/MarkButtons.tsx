import { useEffect, useId, useRef, useState, type KeyboardEvent } from 'react';
import { postMark, undoMark, type MarkValue } from '../api/client';
import { NOT_SAVED_MESSAGE, useSnackbar } from './Snackbar';

export const MARKS: MarkValue[] = ['No Action Needed', 'Booked', 'Contacted', 'No response'];

/**
 * Which marks make sense for each fixed next step (FR9). An unknown step shows
 * all four, so a new wording never leaves an item unmarkable.
 */
const MARKS_BY_NEXT_STEP: Record<string, MarkValue[]> = {
  'Call patient again': ['Booked', 'Contacted', 'No response'],
  'Call patient to rebook': ['Booked', 'Contacted', 'No response'],
  'Rebook test': ['Booked', 'Contacted'],
  'Ask clinician': ['Contacted'],
  'Check with lab': ['Contacted'],
  "Inform patient of the clinician's review": ['Contacted', 'No response'],
  'Mark No Action Needed': ['No Action Needed'],
};

/** The mark that most often fits each next step; shown first and as the primary button. */
const SUGGESTED_BY_NEXT_STEP: Record<string, MarkValue> = {
  'Call patient again': 'Contacted',
  'Call patient to rebook': 'Booked',
  'Rebook test': 'Booked',
  'Ask clinician': 'Contacted',
  'Check with lab': 'Contacted',
  "Inform patient of the clinician's review": 'Contacted',
  'Mark No Action Needed': 'No Action Needed',
};

/** What each mark does, shown under it in the row menu. */
export const MARK_EFFECT: Record<MarkValue, string> = {
  'No Action Needed': 'Nothing to follow up, closes the item',
  Booked: 'Appointment made, closes the item',
  Contacted: 'Patient reached, closes the item',
  'No response': 'Not answered, stays open and ranks higher',
};

export function marksFor(nextStep: string): MarkValue[] {
  return MARKS_BY_NEXT_STEP[nextStep] ?? MARKS;
}

/** The marks for a next step with the suggested one first. */
export function orderedMarksFor(nextStep: string): MarkValue[] {
  const marks = marksFor(nextStep);
  const suggested = SUGGESTED_BY_NEXT_STEP[nextStep];
  if (!suggested || !marks.includes(suggested)) return marks;
  return [suggested, ...marks.filter((mark) => mark !== suggested)];
}

const testIdFor = (value: MarkValue) => `mark-${value.toLowerCase().replace(/ /g, '-')}`;

/**
 * Saves a mark with no confirmation and shows a snackbar with UNDO (US4.1,
 * US4.2). `onChanged(closing)` runs after a mark or an undo is saved so the
 * screen can refresh; `closing` is true when the item left Open.
 */
function useMark(resultId: string, patientId: string, onChanged: (closing: boolean) => void) {
  const [busy, setBusy] = useState(false);
  const snackbar = useSnackbar();

  async function mark(value: MarkValue) {
    if (busy) return;
    setBusy(true);
    const result = await postMark(resultId, value);
    setBusy(false);
    if (!result.ok) {
      snackbar(NOT_SAVED_MESSAGE);
      return;
    }
    const closing = value !== 'No response';
    snackbar(closing ? `Marked ${value}` : `No response recorded for ${patientId}`, () => {
      void undoMark(result.data.mark_id).then((undone) => {
        if (undone.ok) {
          snackbar(closing ? 'Back on the worklist' : 'No response removed');
          onChanged(false);
        } else {
          snackbar(NOT_SAVED_MESSAGE);
        }
      });
    });
    onChanged(closing);
  }

  return { busy, mark };
}

interface MarkProps {
  resultId: string;
  patientId: string;
  nextStep: string;
  onChanged: (closing: boolean) => void;
}

/** The marks as buttons (item detail): the suggested mark is the primary button. */
export function MarkButtons({ resultId, patientId, nextStep, onChanged }: MarkProps) {
  const { busy, mark } = useMark(resultId, patientId, onChanged);
  return (
    <div className="flex flex-wrap gap-2" role="group" aria-label={`Mark ${patientId}`}>
      {orderedMarksFor(nextStep).map((value, index) => (
        <button
          key={value}
          type="button"
          className={index === 0 ? 'btn' : 'btn-secondary !py-2'}
          disabled={busy}
          data-testid={testIdFor(value)}
          onClick={() => void mark(value)}
        >
          {value}
        </button>
      ))}
    </div>
  );
}

function ChevronDown({ open }: { open: boolean }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 20 20"
      fill="currentColor"
      className={`size-4 transition-transform ${open ? 'rotate-180' : ''}`}
    >
      <path
        fillRule="evenodd"
        d="M5.23 7.21a.75.75 0 0 1 1.06.02L10 11.17l3.71-3.94a.75.75 0 1 1 1.08 1.04l-4.25 4.5a.75.75 0 0 1-1.08 0l-4.25-4.5a.75.75 0 0 1 .02-1.06Z"
        clipRule="evenodd"
      />
    </svg>
  );
}

/** Room the menu needs below its button, in px (three marks with their effect lines). */
const MENU_HEIGHT = 240;

/**
 * True when the menu would run past the bottom of the scrolling list (or the
 * window), so it opens above its button instead of being cut off.
 */
export function opensUpward(trigger: HTMLElement | null): boolean {
  if (!trigger) return false;
  const scroller = trigger.closest('[data-testid="worklist-scroll"]');
  const bottom = scroller ? scroller.getBoundingClientRect().bottom : window.innerHeight;
  const rect = trigger.getBoundingClientRect();
  const below = bottom - rect.bottom;
  const above = rect.top - (scroller ? scroller.getBoundingClientRect().top : 0);
  return below < MENU_HEIGHT && above > below;
}

/**
 * One "Mark" button per worklist row that opens a menu of the marks for the
 * row's next step, each with what it does. Keyboard: arrows move, Enter
 * picks, Escape or Tab closes; an outside click closes.
 */
export function MarkMenu({ resultId, patientId, nextStep, onChanged }: MarkProps) {
  const { busy, mark } = useMark(resultId, patientId, onChanged);
  const [open, setOpen] = useState(false);
  const [upward, setUpward] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const itemRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const menuId = useId();
  const marks = orderedMarksFor(nextStep);

  useEffect(() => {
    if (!open) return;
    itemRefs.current[0]?.focus();
    const closeOnOutside = (event: MouseEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener('mousedown', closeOnOutside);
    return () => document.removeEventListener('mousedown', closeOnOutside);
  }, [open]);

  function close() {
    setOpen(false);
    triggerRef.current?.focus();
  }

  function onMenuKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    const items = itemRefs.current.filter((item): item is HTMLButtonElement => item !== null);
    const index = items.indexOf(document.activeElement as HTMLButtonElement);
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault();
      const step = event.key === 'ArrowDown' ? 1 : -1;
      items[(index + step + items.length) % items.length]?.focus();
    } else if (event.key === 'Escape') {
      event.preventDefault();
      close();
    } else if (event.key === 'Tab') {
      setOpen(false);
    }
  }

  return (
    <div ref={rootRef} className="relative inline-block">
      <button
        ref={triggerRef}
        type="button"
        className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-md border border-blue-200 bg-white px-3 text-xs font-semibold text-blue-700 shadow-sm transition-colors hover:bg-blue-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 aria-expanded:border-blue-600 aria-expanded:bg-blue-50"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={open ? menuId : undefined}
        aria-label={`Mark ${patientId}`}
        data-testid="mark-menu"
        disabled={busy}
        onClick={() => {
          if (!open) setUpward(opensUpward(triggerRef.current));
          setOpen((value) => !value);
        }}
      >
        Mark
        <ChevronDown open={open} />
      </button>
      {open && (
        <div
          id={menuId}
          role="menu"
          aria-label={`Marks for ${patientId}`}
          className={upward ? 'menu menu-up' : 'menu'}
          onKeyDown={onMenuKeyDown}
        >
          <p className="px-3 pt-1.5 pb-1 text-[11px] font-semibold tracking-wide text-slate-500 uppercase">
            For <span data-file-value>{nextStep}</span>
          </p>
          {marks.map((value, index) => (
            <button
              key={value}
              ref={(node) => {
                itemRefs.current[index] = node;
              }}
              type="button"
              role="menuitem"
              className="menu-item"
              disabled={busy}
              data-testid={testIdFor(value)}
              onClick={() => {
                setOpen(false);
                void mark(value);
              }}
            >
              <span className="font-semibold text-blue-900">{value}</span>
              <span className="text-xs text-slate-500">{MARK_EFFECT[value]}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
