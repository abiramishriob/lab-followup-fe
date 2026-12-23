import { NavLink, Outlet } from 'react-router';
import { SnackbarProvider } from './Snackbar';

export const FOOTER_TEXT = 'Synthetic data — not real patients';

/** One centred column, so the header, page and footer share the same left edge. */
const COLUMN = 'mx-auto w-full max-w-6xl px-4 sm:px-6';

const linkClass = ({ isActive }: { isActive: boolean }) =>
  `rounded-md px-3 py-1.5 text-sm font-medium no-underline transition-colors ${
    isActive
      ? 'bg-white text-blue-700 hover:text-blue-700'
      : 'text-blue-50 hover:bg-blue-500 hover:text-white'
  }`;

/** The app shell (BR6.1, BR6.2): header, the two routes, and the footer on every screen. */
export function Shell() {
  return (
    <SnackbarProvider>
      <div className="flex min-h-screen flex-col">
        <header className="bg-blue-600 text-white shadow">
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
          </div>
        </header>
        <main className={`${COLUMN} flex-1 py-6`}>
          <Outlet />
        </main>
        <footer className="border-t border-blue-100 bg-blue-50 text-sm text-blue-800">
          <div className={`${COLUMN} py-3`}>{FOOTER_TEXT}</div>
        </footer>
      </div>
    </SnackbarProvider>
  );
}
