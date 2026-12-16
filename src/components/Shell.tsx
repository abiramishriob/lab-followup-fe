import { NavLink, Outlet } from 'react-router';

export const FOOTER_TEXT = 'Synthetic data — not real patients';

/** The app shell (BR6.1, BR6.2): header, the two routes, and the footer on every screen. */
export function Shell() {
  return (
    <div className="shell">
      <header className="shell-header">
        <span className="shell-title">ResultLoop</span>
        <nav aria-label="Main">
          <NavLink to="/load" data-testid="nav-load">
            Load
          </NavLink>
          <NavLink to="/worklist" data-testid="nav-worklist">
            Worklist
          </NavLink>
        </nav>
      </header>
      <main className="shell-main">
        <Outlet />
      </main>
      <footer className="shell-footer">{FOOTER_TEXT}</footer>
    </div>
  );
}
