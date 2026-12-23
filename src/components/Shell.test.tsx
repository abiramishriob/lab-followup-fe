import { fireEvent, render, screen, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { App } from '../App';
import { jsonResponse, worklist } from '../test/fakeApi';
import { SYNTHETIC_NOTICE, THEME_KEY } from './Shell';

function renderAt(path: string) {
  vi.stubGlobal(
    'fetch',
    vi.fn(async () => jsonResponse(worklist([], 0))),
  );
  return render(
    <MemoryRouter initialEntries={[path]}>
      <App />
    </MemoryRouter>,
  );
}

describe('Shell', () => {
  it.each(['/load', '/worklist', '/', '/somewhere-else'])(
    'shows the synthetic-data notice on %s',
    async (path) => {
      renderAt(path);
      expect(await screen.findByTestId('synthetic-notice')).toHaveTextContent(
        'Synthetic data — not real patients',
      );
      expect(screen.getByRole('banner')).toContainElement(screen.getByTestId('synthetic-notice'));
    },
  );

  it('links to the Load and Worklist routes', async () => {
    renderAt('/load');
    expect(screen.getByTestId('nav-load')).toHaveAttribute('href', '/load');
    expect(screen.getByTestId('nav-worklist')).toHaveAttribute('href', '/worklist');
    expect(await screen.findByRole('heading', { name: 'Load results' })).toBeInTheDocument();
  });

  it('carries no other wording in its header', () => {
    renderAt('/load');
    const banner = screen.getByRole('banner');
    expect(banner.textContent).toBe(`ResultLoopLoadWorklist${SYNTHETIC_NOTICE}`);
    expect(within(banner).getAllByRole('link')).toHaveLength(2);
    expect(screen.queryByRole('contentinfo')).not.toBeInTheDocument();
  });

  it('switches to the dark theme and back, and remembers the choice', () => {
    localStorage.removeItem(THEME_KEY);
    delete document.documentElement.dataset.theme;
    renderAt('/load');
    const toggle = screen.getByTestId('theme-toggle');
    expect(toggle).toHaveAccessibleName('Switch to dark theme');
    fireEvent.click(toggle);
    expect(document.documentElement.dataset.theme).toBe('dark');
    expect(localStorage.getItem(THEME_KEY)).toBe('dark');
    expect(toggle).toHaveAccessibleName('Switch to light theme');
    fireEvent.click(toggle);
    expect(document.documentElement.dataset.theme).toBeUndefined();
    expect(localStorage.getItem(THEME_KEY)).toBe('light');
  });

  it('keeps working when storage is blocked', () => {
    delete document.documentElement.dataset.theme;
    const setItem = vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('blocked');
    });
    renderAt('/load');
    fireEvent.click(screen.getByTestId('theme-toggle'));
    expect(document.documentElement.dataset.theme).toBe('dark');
    setItem.mockRestore();
    delete document.documentElement.dataset.theme;
  });
});
