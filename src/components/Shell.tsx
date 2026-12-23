import { useState } from 'react';
import { NavLink, Outlet, useLocation } from 'react-router';
import { SnackbarProvider } from './Snackbar';

export const SYNTHETIC_NOTICE = 'Synthetic data — not real patients';
export const THEME_KEY = 'resultloop-theme';

type Theme = 'light' | 'dark';

/** One centred column, so the header, page and footer share the same left edge. */
const COLUMN = 'mx-auto w-full max-w-6xl px-4 sm:px-6';

const linkClass = ({ isActive }: { isActive: boolean }) =>
  `rounded-md px-3 py-1.5 text-sm font-medium no-underline transition-colors ${
    isActive
      ? 'bg-white text-blue-700 hover:text-blue-700 dark:bg-slate-200 dark:text-slate-900 dark:hover:text-slate-900'
      : 'text-blue-50 hover:bg-blue-500 hover:text-on-accent dark:text-slate-600 dark:hover:bg-slate-200 dark:hover:text-slate-900'
  }`;

/** The theme index.html applied before the first paint (saved choice, else the system's). */
function currentTheme(): Theme {
  return document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light';
}

function applyTheme(theme: Theme) {
  if (theme === 'dark') document.documentElement.dataset.theme = 'dark';
  else delete document.documentElement.dataset.theme;
  try {
    localStorage.setItem(THEME_KEY, theme);
  } catch {
    /* storage blocked: the choice lasts for this visit only */
  }
}

function SunIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 20 20" fill="currentColor" className="size-4">
      <path d="M10 2a.75.75 0 0 1 .75.75v1.5a.75.75 0 0 1-1.5 0v-1.5A.75.75 0 0 1 10 2Zm0 13a.75.75 0 0 1 .75.75v1.5a.75.75 0 0 1-1.5 0v-1.5A.75.75 0 0 1 10 15Zm8-5a.75.75 0 0 1-.75.75h-1.5a.75.75 0 0 1 0-1.5h1.5A.75.75 0 0 1 18 10ZM5 10a.75.75 0 0 1-.75.75h-1.5a.75.75 0 0 1 0-1.5h1.5A.75.75 0 0 1 5 10Zm9.95-4.95a.75.75 0 0 1 0 1.06l-1.06 1.06a.75.75 0 0 1-1.06-1.06l1.06-1.06a.75.75 0 0 1 1.06 0ZM7.17 12.83a.75.75 0 0 1 0 1.06l-1.06 1.06a.75.75 0 1 1-1.06-1.06l1.06-1.06a.75.75 0 0 1 1.06 0Zm7.78 2.12a.75.75 0 0 1-1.06 0l-1.06-1.06a.75.75 0 0 1 1.06-1.06l1.06 1.06a.75.75 0 0 1 0 1.06ZM7.17 7.17a.75.75 0 0 1-1.06 0L5.05 6.11a.75.75 0 0 1 1.06-1.06l1.06 1.06a.75.75 0 0 1 0 1.06ZM10 6.5a3.5 3.5 0 1 0 0 7 3.5 3.5 0 0 0 0-7Z" />
    </svg>
  );
}

function MoonIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 20 20" fill="currentColor" className="size-4">
      <path
        fillRule="evenodd"
        d="M7.455 2.004a.75.75 0 0 1 .26.77 7 7 0 0 0 9.958 7.967.75.75 0 0 1 1.067.853A8.5 8.5 0 1 1 6.647 1.921a.75.75 0 0 1 .808.083Z"
        clipRule="evenodd"
      />
    </svg>
  );
}

/** Switches between the light and dark themes and remembers the choice. */
function ThemeToggle() {
  const [theme, setTheme] = useState<Theme>(currentTheme);
  const next: Theme = theme === 'dark' ? 'light' : 'dark';
  return (
    <button
      type="button"
      className="inline-flex size-9 cursor-pointer items-center justify-center rounded-md text-blue-50 transition-colors hover:bg-blue-500 hover:text-on-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white dark:text-slate-600 dark:hover:bg-slate-200 dark:hover:text-slate-900"
      aria-label={`Switch to ${next} theme`}
      title={`Switch to ${next} theme`}
      data-testid="theme-toggle"
      onClick={() => {
        applyTheme(next);
        setTheme(next);
      }}
    >
      {theme === 'dark' ? <SunIcon /> : <MoonIcon />}
    </button>
  );
}

/**
 * The app shell (BR6.1, BR6.2): one screen tall, so the page itself never
 * scrolls; long content scrolls inside <main>, and the worklist scrolls inside
 * its own list. The synthetic-data notice sits in the header on every screen.
 */
export function Shell() {
  // The worklist fits the screen and scrolls inside its list; other pages scroll inside <main>.
  const fits = useLocation().pathname === '/worklist';
  return (
    <SnackbarProvider>
      <div className="flex h-dvh flex-col">
        <header className="bg-blue-600 text-on-accent shadow dark:border-b dark:border-slate-200 dark:bg-slate-50 dark:text-slate-900 dark:shadow-none">
          <div className={`${COLUMN} flex flex-wrap items-center gap-x-6 gap-y-2 py-3`}>
            <span className="text-lg font-bold tracking-tight">ResultLoop</span>
            <nav aria-label="Main" className="flex flex-wrap gap-2">
              <NavLink to="/load" data-testid="nav-load" className={linkClass}>
                Load
              </NavLink>
              <NavLink to="/worklist" data-testid="nav-worklist" className={linkClass}>
                Worklist
              </NavLink>
            </nav>
            <div className="ml-auto flex items-center gap-2">
              <span
                className="rounded-full bg-blue-500/60 px-2.5 py-1 text-xs font-medium text-on-accent dark:bg-slate-200 dark:text-slate-600"
                data-testid="synthetic-notice"
              >
                {SYNTHETIC_NOTICE}
              </span>
              <ThemeToggle />
            </div>
          </div>
        </header>
        <main className="flex min-h-0 flex-1 flex-col overflow-y-auto">
          <div className={`${COLUMN} flex flex-1 flex-col py-6 ${fits ? 'min-h-0' : ''}`}>
            <Outlet />
          </div>
        </main>
      </div>
    </SnackbarProvider>
  );
}
