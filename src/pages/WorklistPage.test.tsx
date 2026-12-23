import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import {
  TIMEOUT_MESSAGE,
  UNREACHABLE_MESSAGE,
  WORKLIST_TIMEOUT_MS,
  type WorklistItem,
} from '../api/client';
import { item, jsonResponse, pendingFetch, worklist } from '../test/fakeApi';
import { NOTHING_LOADED_MESSAGE, NOTHING_OPEN_MESSAGE, WorklistPage } from './WorklistPage';

const TWO_ITEMS = worklist(
  [
    item({
      result_id: 'r-2',
      patient_id: 'SYN-0002',
      patient_name: 'Test Patient B',
      test_type: 'Potassium',
      value: '6.1',
      unit: 'mmol/L',
      score: 15,
      days_overdue: 1,
      lab: 'Synthetic Lab',
      lab_range: '3.5-5.1',
      ordering_clinician: 'Dr Example',
      reason: 'Abnormal result, no follow-up recorded',
      next_step: 'Ask clinician',
    }),
    item({ result_id: 'r-1', score: 7, band: 'Borderline', ordering_clinician: 'Dr Sample' }),
  ],
  5,
);

/** Every fixed string the page may show (NFR5.1); file and API values carry data-file-value. */
const ALLOWED_TEXT = new Set([
  'Worklist',
  'Loading…',
  'Refresh',
  'Try again',
  NOTHING_LOADED_MESSAGE,
  NOTHING_OPEN_MESSAGE,
  'Load a file',
  'Open',
  'Done',
  '0',
  'Mark',
  'No Action Needed',
  'Booked',
  'Contacted',
  'No response',
  '1',
  '2',
  'Clinician',
  'All clinicians',
  'Patient',
  'Test',
  'Result',
  'Band',
  'Why it is here',
  'Next step',
  'Overdue',
  'Score',
  '#',
  'Abnormal',
  'Borderline',
  'not overdue',
  '1 day overdue',
  'Test and result',
  '→',
  'score',
  '15',
  '7',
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

/** GET /worklist answers come from the queue in order; GET /done is always empty. */
function stubList(...responses: (Response | Error)[]) {
  const queue = [...responses];
  const fetchMock = vi.fn((input: RequestInfo | URL) => {
    if (String(input).endsWith('/done')) return Promise.resolve(jsonResponse({ items: [] }));
    const next = queue.shift();
    if (next === undefined) return Promise.reject(new Error('no more stubbed answers'));
    return next instanceof Error ? Promise.reject(next) : Promise.resolve(next);
  });
  vi.stubGlobal('fetch', fetchMock);
  return fetchMock;
}

/** Opens the clinician dropdown and picks one option by its label. */
function chooseClinician(label: string) {
  fireEvent.click(screen.getByTestId('clinician-filter'));
  fireEvent.click(screen.getByRole('option', { name: label }));
}

describe('WorklistPage', () => {
  it('lists the rows in the given order with rank, patient, test, value, band and score', async () => {
    stubList(jsonResponse(TWO_ITEMS));
    renderPage();
    await screen.findByTestId('worklist-list');
    const rows = screen.getAllByTestId('worklist-row');
    expect(rows).toHaveLength(2);
    const [first, second] = rows as [HTMLElement, HTMLElement];
    expect(within(first).getByTestId('row-patient-id')).toHaveTextContent('SYN-0002');
    expect(within(first).getByTestId('row-test')).toHaveTextContent('Potassium');
    expect(within(first).getByTestId('row-value')).toHaveTextContent('6.1 mmol/L');
    expect(within(first).getByTestId('band-chip')).toHaveTextContent('Abnormal');
    expect(within(first).getByTestId('row-score')).toHaveTextContent('score 15');
    expect(within(first).getByText('1 day overdue')).toBeInTheDocument();
    expect(first).toHaveTextContent('Synthetic Lab (lab range: 3.5-5.1)');
    expect(within(first).getByText('Ask clinician')).toBeInTheDocument();
    expect(within(second).getByTestId('row-patient-id')).toHaveTextContent('SYN-0001');
    expect(within(second).getByText('not overdue')).toBeInTheDocument();
    expect(screen.getByTestId('open-count')).toHaveTextContent('Open 2');
  });

  it('links each row to its detail screen through the row end, not the test name', async () => {
    stubList(jsonResponse(TWO_ITEMS));
    renderPage();
    await screen.findByTestId('worklist-list');
    const [first] = screen.getAllByTestId('worklist-row');
    expect(within(first!).getByTestId('row-test').closest('a')).toBeNull();
    expect(within(first!).getByRole('link', { name: /^Open Potassium for / })).toHaveAttribute(
      'href',
      '/worklist/r-2',
    );
  });

  it('shows a band-less item as Needs review', async () => {
    stubList(jsonResponse(worklist([item({ band: null, value: '' })])));
    renderPage();
    expect(await screen.findByTestId('band-chip')).toHaveTextContent('Needs review');
    expect(screen.getByTestId('row-value')).toHaveTextContent('—');
  });

  it.each([
    [0, NOTHING_LOADED_MESSAGE],
    [5, NOTHING_OPEN_MESSAGE],
  ])('says why the list is empty (results_stored %i)', async (stored, message) => {
    stubList(jsonResponse(worklist([], stored)));
    renderPage();
    expect(await screen.findByText(message, { exact: false })).toBeInTheDocument();
    expect(screen.queryByRole('link', { name: 'Load a file' })).toBe(
      stored === 0 ? screen.getByRole('link', { name: 'Load a file' }) : null,
    );
    expect(screen.queryByTestId('worklist-list')).not.toBeInTheDocument();
  });

  it('narrows the list to one clinician and keeps the order', async () => {
    stubList(jsonResponse(TWO_ITEMS));
    renderPage();
    await screen.findByTestId('worklist-list');
    const filter = screen.getByTestId('clinician-filter');
    expect(filter).toHaveTextContent('All clinicians');
    fireEvent.click(filter);
    expect(
      within(screen.getByRole('listbox'))
        .getAllByRole('option')
        .map((o) => o.textContent),
    ).toEqual(['All clinicians', 'Dr Example', 'Dr Sample']);
    fireEvent.click(screen.getByRole('option', { name: 'Dr Sample' }));
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
    expect(filter).toHaveTextContent('Dr Sample');
    expect(screen.getAllByTestId('worklist-row')).toHaveLength(1);
    expect(screen.getByTestId('row-patient-id')).toHaveTextContent('SYN-0001');
    chooseClinician('All clinicians');
    expect(screen.getAllByTestId('worklist-row')).toHaveLength(2);
  });

  it('works the clinician dropdown from the keyboard', async () => {
    stubList(jsonResponse(TWO_ITEMS));
    renderPage();
    await screen.findByTestId('worklist-list');
    const filter = screen.getByTestId('clinician-filter');
    fireEvent.keyDown(filter, { key: 'ArrowDown' });
    const list = screen.getByRole('listbox');
    expect(filter).toHaveAttribute('aria-expanded', 'true');
    fireEvent.keyDown(list, { key: 'ArrowDown' });
    fireEvent.keyDown(list, { key: 'ArrowDown' });
    fireEvent.keyDown(list, { key: 'Enter' });
    expect(filter).toHaveTextContent('Dr Sample');
    expect(screen.getAllByTestId('worklist-row')).toHaveLength(1);
    fireEvent.keyDown(filter, { key: 'Enter' });
    fireEvent.keyDown(screen.getByRole('listbox'), { key: 'a' });
    fireEvent.keyDown(screen.getByRole('listbox'), { key: 'Escape' });
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
    expect(filter).toHaveTextContent('Dr Sample');
    fireEvent.keyDown(filter, { key: ' ' });
    fireEvent.keyDown(screen.getByRole('listbox'), { key: 'Home' });
    fireEvent.keyDown(screen.getByRole('listbox'), { key: ' ' });
    expect(screen.getAllByTestId('worklist-row')).toHaveLength(2);
  });

  it('closes the clinician dropdown on an outside click', async () => {
    stubList(jsonResponse(TWO_ITEMS));
    renderPage();
    await screen.findByTestId('worklist-list');
    fireEvent.click(screen.getByTestId('clinician-filter'));
    expect(screen.getByRole('listbox')).toBeInTheDocument();
    fireEvent.mouseDown(document.body);
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
  });

  it('says so when the chosen clinician has no open items and offers all clinicians', async () => {
    const onlyExample = worklist([TWO_ITEMS.items[0] as WorklistItem], 5);
    stubList(jsonResponse(TWO_ITEMS), jsonResponse(onlyExample));
    renderPage();
    await screen.findByTestId('worklist-list');
    chooseClinician('Dr Sample');
    fireEvent.click(screen.getByTestId('retry'));
    expect(await screen.findByText('Dr Sample')).toBeInTheDocument();
    expect(screen.getByText(/No open items for/)).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Show all clinicians' }));
    expect(screen.getAllByTestId('worklist-row')).toHaveLength(1);
  });

  it('keeps the last list on screen when a refresh fails', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    stubList(jsonResponse(TWO_ITEMS), new TypeError('Failed to fetch'));
    renderPage();
    await screen.findByTestId('worklist-list');
    fireEvent.click(screen.getByTestId('retry'));
    expect(await screen.findByRole('alert')).toHaveTextContent(UNREACHABLE_MESSAGE);
    expect(screen.getAllByTestId('worklist-row')).toHaveLength(2);
    expect(screen.getByTestId('retry')).toHaveTextContent('Try again');
  });

  it('renders markup in a value as literal text', async () => {
    const hostile = '<script>alert(1)</script>';
    const image = '<img src=x onerror="alert(2)">';
    stubList(
      jsonResponse(
        worklist([item({ patient_name: hostile, value: image, unit: null, reason: image })]),
      ),
    );
    const { container } = renderPage();
    await screen.findByTestId('worklist-list');
    expect(screen.getByText(hostile)).toBeInTheDocument();
    expect(screen.getAllByText(image).length).toBeGreaterThan(0);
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
      vi.fn((input: RequestInfo | URL) =>
        String(input).endsWith('/done')
          ? Promise.resolve(jsonResponse({ items: [] }))
          : new Promise<Response>((resolve) => (answer = resolve)),
      ),
    );
    renderPage();
    expect(screen.getByRole('status')).toHaveTextContent('Loading…');
    expect(screen.queryByTestId('retry')).not.toBeInTheDocument();
    answer(jsonResponse(TWO_ITEMS));
    await waitFor(() => expect(screen.queryByRole('status')).not.toBeInTheDocument());
  });

  it('shows only fixed strings from the allowed set besides file values', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    stubList(
      jsonResponse(TWO_ITEMS),
      new TypeError('Failed to fetch'),
      jsonResponse(worklist([], 0)),
    );
    const { container } = renderPage();
    const seen = new Set<string>();
    const collect = () => {
      const walker = document.createTreeWalker(container, NodeFilter.SHOW_TEXT);
      for (let node = walker.nextNode(); node; node = walker.nextNode()) {
        const text = node.textContent?.trim();
        const isFileValue = node.parentElement?.closest('[data-file-value]') != null;
        if (text && !isFileValue) seen.add(text);
      }
    };
    collect();
    await screen.findByTestId('worklist-list');
    collect();
    fireEvent.click(screen.getByTestId('retry'));
    await screen.findByRole('alert');
    collect();
    fireEvent.click(screen.getByTestId('retry'));
    await screen.findByText(NOTHING_LOADED_MESSAGE, { exact: false });
    collect();
    expect([...seen].filter((text) => !ALLOWED_TEXT.has(text))).toEqual([]);
    expect(seen.has('Abnormal')).toBe(true);
  });

  it('carries the data-testids the end-to-end check uses', async () => {
    stubList(jsonResponse(TWO_ITEMS));
    renderPage();
    expect(await screen.findByTestId('worklist-list')).toBeInTheDocument();
    expect(screen.getAllByTestId('worklist-row')).toHaveLength(2);
    expect(screen.getByTestId('retry')).toBeInTheDocument();
  });
});

describe('pagination', () => {
  it('shows 10 rows a page with Previous and Next, ranks continuing across pages', async () => {
    const items = Array.from({ length: 12 }, (_, i) =>
      item({ result_id: `r${i}`, patient_id: `P${i}` }),
    );
    stubList(jsonResponse(worklist(items)));
    renderPage();
    await screen.findByTestId('worklist-list');
    expect(screen.getAllByTestId('worklist-row')).toHaveLength(10);
    expect(screen.getByTestId('page-status')).toHaveTextContent('Page 1 of 2');
    fireEvent.click(screen.getByRole('button', { name: 'Next' }));
    expect(screen.getAllByTestId('worklist-row')).toHaveLength(2);
    expect(screen.getAllByTestId('row-patient-id')[0]).toHaveTextContent('P10');
    expect(screen.getByRole('button', { name: 'Next' })).toBeDisabled();
  });
});
