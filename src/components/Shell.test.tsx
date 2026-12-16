import { render, screen, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { App } from '../App';
import { jsonResponse, worklist } from '../test/fakeApi';
import { FOOTER_TEXT } from './Shell';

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
    'shows the synthetic-data footer on %s',
    async (path) => {
      renderAt(path);
      expect(await screen.findByRole('contentinfo')).toHaveTextContent(
        'Synthetic data — not real patients',
      );
    },
  );

  it('links to the Load and Worklist routes', async () => {
    renderAt('/load');
    expect(screen.getByTestId('nav-load')).toHaveAttribute('href', '/load');
    expect(screen.getByTestId('nav-worklist')).toHaveAttribute('href', '/worklist');
    expect(await screen.findByRole('heading', { name: 'Load results' })).toBeInTheDocument();
  });

  it('carries no other wording in its header and footer', () => {
    renderAt('/load');
    const banner = screen.getByRole('banner');
    expect(banner.textContent).toBe('ResultLoopLoadWorklist');
    expect(within(banner).getAllByRole('link')).toHaveLength(2);
    expect(screen.getByRole('contentinfo').textContent).toBe(FOOTER_TEXT);
  });
});
