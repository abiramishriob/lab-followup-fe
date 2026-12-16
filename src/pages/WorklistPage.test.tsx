import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { TIMEOUT_MESSAGE, UNREACHABLE_MESSAGE, WORKLIST_TIMEOUT_MS } from '../api/client';
import { item, jsonResponse, pendingFetch, worklist } from '../test/fakeApi';
import { NOTHING_ABNORMAL_MESSAGE, NOTHING_LOADED_MESSAGE, WorklistPage } from './WorklistPage';

const TWO_ITEMS = worklist(
  [
    item({
      result_id: 'r-2',
      patient_id: 'SYN-0002',
      patient_name: 'Test Patient B',
      test_type: 'Potassium',
      value: '6.1',
      unit: 'mmol/L',
      date_resulted: '2026-12-02',
    }),
    item({ result_id: 'r-1' }),
  ],
  5,
);

/** Every fixed string the page may show (NFR5.1): the only judgement is "Abnormal". */
const ALLOWED_TEXT = new Set([
  'Worklist',
  'Loading…',
  'Refresh',
  'Try again',
  NOTHING_LOADED_MESSAGE,
  NOTHING_ABNORMAL_MESSAGE,
  'Load a file',
  'Patient ID',
  'Patient name',
  'Test type',
  'Value',
  'Band',
  'Result date',
  'Abnormal',
  UNREACHABLE_MESSAGE,
  TIMEOUT_MESSAGE,
]);

function renderPage() {
  return render(
    <MemoryRouter initialEntries={['/worklist']}>
      <WorklistPage />
    </MemoryRouter>,
  );
}

function rowsText() {
  return screen.getAllByTestId('worklist-row').map((row) =>
    within(row)
      .getAllByRole('cell')
      .map((cell) => cell.textContent),
  );
}

describe('WorklistPage', () => {
  it('lists the rows in the given order with all six fields', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => jsonResponse(TWO_ITEMS)),
    );
    renderPage();
    await screen.findByTestId('worklist-table');
    expect(rowsText()).toEqual([
      ['SYN-0002', 'Test Patient B', 'Potassium', '6.1 mmol/L', 'Abnormal', '2026-12-02'],
      ['SYN-0001', 'Test Patient A', 'Haemoglobin', '8.9 g/dL', 'Abnormal', '2026-12-03'],
    ]);
  });

  it.each([
    [0, NOTHING_LOADED_MESSAGE],
    [5, NOTHING_ABNORMAL_MESSAGE],
  ])('says why the list is empty (results_stored %i)', async (stored, message) => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => jsonResponse(worklist([], stored))),
    );
    renderPage();
    expect(await screen.findByText(message)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Load a file' })).toHaveAttribute('href', '/load');
    expect(screen.queryByTestId('worklist-table')).not.toBeInTheDocument();
  });

  it('keeps the last list on screen when a refresh fails', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(jsonResponse(TWO_ITEMS))
      .mockRejectedValueOnce(new TypeError('Failed to fetch'));
    vi.stubGlobal('fetch', fetchMock);
    renderPage();
    await screen.findByTestId('worklist-table');
    fireEvent.click(screen.getByTestId('retry'));
    expect(await screen.findByRole('alert')).toHaveTextContent(UNREACHABLE_MESSAGE);
    expect(screen.getAllByTestId('worklist-row')).toHaveLength(2);
    expect(screen.getByTestId('retry')).toHaveTextContent('Try again');
  });

  it('renders markup in a value as literal text', async () => {
    const hostile = '<script>alert(1)</script>';
    const image = '<img src=x onerror="alert(2)">';
    vi.stubGlobal(
      'fetch',
      vi.fn(async () =>
        jsonResponse(worklist([item({ patient_name: hostile, value: image, unit: null })])),
      ),
    );
    const { container } = renderPage();
    await screen.findByTestId('worklist-table');
    expect(screen.getByText(hostile)).toBeInTheDocument();
    expect(screen.getByText(image)).toBeInTheDocument();
    expect(container.querySelector('script')).toBeNull();
    expect(container.querySelector('img')).toBeNull();
  });

  it('shows the timeout message when the server does not answer in 10 seconds', async () => {
    vi.useFakeTimers();
    vi.spyOn(console, 'error').mockImplementation(() => {});
    vi.stubGlobal('fetch', pendingFetch());
    renderPage();
    await vi.advanceTimersByTimeAsync(WORKLIST_TIMEOUT_MS);
    vi.useRealTimers();
    expect(await screen.findByRole('alert')).toHaveTextContent(TIMEOUT_MESSAGE);
  });

  it('shows a loading state until the list arrives', async () => {
    let answer: (r: Response) => void = () => {};
    vi.stubGlobal(
      'fetch',
      vi.fn(() => new Promise<Response>((resolve) => (answer = resolve))),
    );
    renderPage();
    expect(screen.getByRole('status')).toHaveTextContent('Loading…');
    expect(screen.queryByTestId('retry')).not.toBeInTheDocument();
    answer(jsonResponse(TWO_ITEMS));
    await waitFor(() => expect(screen.queryByRole('status')).not.toBeInTheDocument());
  });

  it('shows only fixed strings from the allowed set besides file values', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(jsonResponse(TWO_ITEMS))
      .mockRejectedValueOnce(new TypeError('Failed to fetch'))
      .mockResolvedValueOnce(jsonResponse(worklist([], 0)));
    vi.stubGlobal('fetch', fetchMock);
    const { container } = renderPage();
    const seen = new Set<string>();
    const collect = () => {
      const walker = document.createTreeWalker(container, NodeFilter.SHOW_TEXT);
      for (let node = walker.nextNode(); node; node = walker.nextNode()) {
        const text = node.textContent?.trim();
        const cell = node.parentElement?.closest('td');
        const isFileValue = cell !== null && cell?.getAttribute('data-label') !== 'Band';
        if (text && !isFileValue) seen.add(text);
      }
    };
    collect();
    await screen.findByTestId('worklist-table');
    collect();
    fireEvent.click(screen.getByTestId('retry'));
    await screen.findByRole('alert');
    collect();
    fireEvent.click(screen.getByTestId('retry'));
    await screen.findByText(NOTHING_LOADED_MESSAGE);
    collect();
    expect([...seen].filter((text) => !ALLOWED_TEXT.has(text))).toEqual([]);
    expect(seen.has('Abnormal')).toBe(true);
  });

  it('carries the data-testids the end-to-end check uses', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => jsonResponse(TWO_ITEMS)),
    );
    renderPage();
    expect(await screen.findByTestId('worklist-table')).toBeInTheDocument();
    expect(screen.getAllByTestId('worklist-row')).toHaveLength(2);
    expect(screen.getByTestId('retry')).toBeInTheDocument();
  });
});
