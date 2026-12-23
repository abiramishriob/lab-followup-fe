import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import type { ReactNode } from 'react';

export const SNACKBAR_MS = 6000;
export const NOT_SAVED_MESSAGE = 'Not saved — try again';

type Notice = { message: string; onUndo?: () => void };
type Show = (message: string, onUndo?: () => void) => void;

const SnackbarContext = createContext<Show>(() => {});

/** Show a short message, with UNDO when a handler is given (UndoSnackbar). */
export function useSnackbar(): Show {
  return useContext(SnackbarContext);
}

/** One snackbar for the whole app: bottom centre, gone after 6 seconds. */
export function SnackbarProvider({ children }: { children: ReactNode }) {
  const [notice, setNotice] = useState<Notice | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  const show = useCallback<Show>((message, onUndo) => {
    clearTimeout(timer.current);
    setNotice({ message, onUndo });
    timer.current = setTimeout(() => setNotice(null), SNACKBAR_MS);
  }, []);

  useEffect(() => () => clearTimeout(timer.current), []);
  const value = useMemo(() => show, [show]);

  return (
    <SnackbarContext.Provider value={value}>
      {children}
      {notice && (
        <div
          role="status"
          data-testid="snackbar"
          className="fixed inset-x-4 bottom-4 z-20 mx-auto flex max-w-md items-center justify-between gap-4 rounded-lg bg-slate-900 px-4 py-3 text-sm text-slate-50 shadow-lg"
        >
          <span>{notice.message}</span>
          {notice.onUndo && (
            <button
              type="button"
              data-testid="snackbar-undo"
              className="font-semibold tracking-wide text-blue-400 uppercase hover:text-slate-50"
              onClick={() => {
                const undo = notice.onUndo;
                clearTimeout(timer.current);
                setNotice(null);
                undo?.();
              }}
            >
              Undo
            </button>
          )}
        </div>
      )}
    </SnackbarContext.Provider>
  );
}
