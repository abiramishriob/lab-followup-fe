import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router';
import { SnackbarProvider, NOT_SAVED_MESSAGE } from '../components/Snackbar';
import { item, jsonResponse, worklist } from '../test/fakeApi';
import { LedgerPage, LEDGER_EMPTY_MESSAGE } from './LedgerPage';
import { WorklistPage, NOTHING_DONE_MESSAGE } from './WorklistPage';

type Call = { url: string; method: string; body: string | undefined };

/** Routes fetch by path; `worklists` are served in order, the last one repeating. */
function stubApi(opts: {
  worklists?: ReturnType<typeof worklist>[];
  done?: unknown[];
  ledger?: unknown[];
  markStatus?: number;
}) {
  const calls: Call[] = [];
  let worklistReads = 0;
  vi.stubGlobal(
    'fetch',
    vi.fn((input: RequestInfo | URL, init?: RequestInit) => {
      const url = String(input).replace(/^https?:\/\/[^/]+/, '');
      const method = init?.method ?? 'GET';
      calls.push({ url, method, body: init?.body as string | undefined });
      if (url === '/worklist') {
        const lists = opts.worklists ?? [worklist([])];
        const next = lists[Math.min(worklistReads++, lists.length - 1)];
        return Promise.resolve(jsonResponse(next));
      }
      if (url === '/done') return Promise.resolve(jsonResponse({ items: opts.done ?? [] }));
      if (url === '/marks' && method === 'POST') {
        const status = opts.markStatus ?? 201;
        return Promise.resolve(
          status === 201
            ? jsonResponse(
                {
                  mark_id: 'm-1',
                  result_id: 'r-1',
                  mark: 'Booked',
                  marked_at: '2026-12-22T10:00:00Z',
                },
                201,
              )
            : jsonResponse({ message: 'nope' }, status),
        );
      }
      if (url.startsWith('/marks/') && method === 'DELETE') {
        return Promise.resolve(jsonResponse({ undone: true }));
      }
      if (url.endsWith('/ledger')) {
        return Promise.resolve(
          jsonResponse({ patient_id: 'SYN-0001', entries: opts.ledger ?? [] }),
        );
      }
      return Promise.reject(new Error(`unexpected ${method} ${url}`));
    }),
  );
  return calls;
}

function renderAt(path: string) {
  return render(
    <SnackbarProvider>
      <MemoryRouter initialEntries={[path]}>
        <Routes>
          <Route path="/worklist" element={<WorklistPage />} />
          <Route path="/worklist/:resultId" element={<p>detail page</p>} />
          <Route path="/patients/:patientId/ledger" element={<LedgerPage />} />
        </Routes>
      </MemoryRouter>
    </SnackbarProvider>,
  );
}

/** Opens the row's Mark menu and picks a mark. */
async function chooseMark(testId: string) {
  fireEvent.click(await screen.findByTestId('mark-menu'));
  fireEvent.click(screen.getByTestId(testId));
}

const ONE = worklist([
  item({ result_id: 'r-1', patient_id: 'SYN-0001', next_step: 'Call patient again' }),
]);
const DONE_ITEM = {
  result_id: 'r-1',
  mark_id: 'm-9',
  mark: 'Booked',
  marked_at: '2026-12-22T10:42:00Z',
  patient_name: 'Test Patient A',
  test_type: 'Haemoglobin',
  band: 'Abnormal',
  ordering_clinician: 'Dr Example',
};

describe('marking from the worklist', () => {
  it('sends the mark, refreshes the list and offers Undo', async () => {
    const calls = stubApi({ worklists: [ONE, worklist([], 1)], done: [] });
    renderAt('/worklist');
    await chooseMark('mark-booked');
    expect(await screen.findByTestId('snackbar')).toHaveTextContent('Marked Booked');
    const post = calls.find((c) => c.method === 'POST');
    expect(JSON.parse(post?.body ?? '{}')).toEqual({ result_id: 'r-1', mark: 'Booked' });
    await waitFor(() => expect(screen.queryByTestId('worklist-row')).not.toBeInTheDocument());

    fireEvent.click(screen.getByTestId('snackbar-undo'));
    await waitFor(() =>
      expect(calls.some((c) => c.method === 'DELETE' && c.url === '/marks/m-1')).toBe(true),
    );
    expect(await screen.findByTestId('snackbar')).toHaveTextContent('Back on the worklist');
  });

  it('names the patient for No response and keeps the row', async () => {
    stubApi({ worklists: [ONE] });
    renderAt('/worklist');
    await chooseMark('mark-no-response');
    expect(await screen.findByTestId('snackbar')).toHaveTextContent(
      'No response recorded for SYN-0001',
    );
    expect(screen.getAllByTestId('worklist-row')).toHaveLength(1);
  });

  it('says Not saved when the mark fails and leaves the row', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    stubApi({ worklists: [ONE], markStatus: 500 });
    renderAt('/worklist');
    await chooseMark('mark-booked');
    expect(await screen.findByTestId('snackbar')).toHaveTextContent(NOT_SAVED_MESSAGE);
    expect(screen.queryByTestId('snackbar-undo')).not.toBeInTheDocument();
    expect(screen.getAllByTestId('worklist-row')).toHaveLength(1);
  });
});

describe('Done tab', () => {
  it('lists closed items with a count and undoes one', async () => {
    const calls = stubApi({ worklists: [worklist([], 1)], done: [DONE_ITEM] });
    renderAt('/worklist?tab=done');
    expect(await screen.findByTestId('done-count')).toHaveTextContent('Done 1');
    const row = await screen.findByTestId('done-row');
    expect(within(row).getByText('Booked')).toBeInTheDocument();
    expect(within(row).getByText('Test Patient A')).toBeInTheDocument();
    fireEvent.click(within(row).getByTestId('done-undo'));
    await waitFor(() =>
      expect(calls.some((c) => c.method === 'DELETE' && c.url === '/marks/m-9')).toBe(true),
    );
  });

  it('says so when nothing is marked and switches back to Open', async () => {
    stubApi({ worklists: [ONE] });
    renderAt('/worklist?tab=done');
    expect(await screen.findByText(NOTHING_DONE_MESSAGE)).toBeInTheDocument();
    fireEvent.click(screen.getByTestId('open-count'));
    expect(await screen.findByTestId('worklist-row')).toBeInTheDocument();
  });
});

describe('patient ledger', () => {
  it('shows Undo only on coordinator entries', async () => {
    stubApi({
      ledger: [
        {
          entry_id: 'e-2',
          patient_id: 'SYN-0001',
          result_id: 'r-1',
          test_type: 'Haemoglobin',
          entry: 'No response',
          source: 'coordinator',
          recorded_at: '2026-12-22T11:00:00Z',
        },
        {
          entry_id: 'e-1',
          patient_id: 'SYN-0001',
          result_id: 'r-1',
          test_type: 'Haemoglobin',
          entry: 'No response',
          source: 'file',
          recorded_at: '2026-12-20T09:00:00Z',
        },
      ],
    });
    renderAt('/patients/SYN-0001/ledger');
    const rows = await screen.findAllByTestId('ledger-row');
    expect(rows).toHaveLength(2);
    expect(within(rows[0]!).getByText('Coordinator')).toBeInTheDocument();
    expect(within(rows[0]!).getByTestId('ledger-undo')).toBeInTheDocument();
    expect(within(rows[1]!).getByText('Results file')).toBeInTheDocument();
    expect(within(rows[1]!).queryByTestId('ledger-undo')).not.toBeInTheDocument();
  });

  it('shows the empty message for a patient with no entries', async () => {
    stubApi({ ledger: [] });
    renderAt('/patients/SYN-0001/ledger');
    expect(await screen.findByText(LEDGER_EMPTY_MESSAGE)).toBeInTheDocument();
  });
});

describe('the Mark menu', () => {
  it('opens the item when the row is clicked, but not when Mark is', async () => {
    stubApi({ worklists: [ONE] });
    renderAt('/worklist');
    const row = await screen.findByTestId('worklist-row');
    fireEvent.click(within(row).getByTestId('mark-menu'));
    expect(screen.queryByText('detail page')).not.toBeInTheDocument();
    fireEvent.click(within(row).getByTestId('row-patient-name'));
    expect(await screen.findByText('detail page')).toBeInTheDocument();
  });

  it('lists the marks for the next step with what each does, suggested first', async () => {
    stubApi({ worklists: [ONE] });
    renderAt('/worklist');
    const trigger = await screen.findByTestId('mark-menu');
    expect(trigger).toHaveAttribute('aria-expanded', 'false');
    fireEvent.click(trigger);
    expect(trigger).toHaveAttribute('aria-expanded', 'true');
    const items = within(screen.getByRole('menu')).getAllByRole('menuitem');
    expect(items.map((i) => i.firstChild?.textContent)).toEqual([
      'Contacted',
      'Booked',
      'No response',
    ]);
    expect(items[2]).toHaveTextContent('stays open');
    expect(items[0]).toHaveFocus();
  });

  it('moves with the arrow keys and closes on Escape', async () => {
    stubApi({ worklists: [ONE] });
    renderAt('/worklist');
    const trigger = await screen.findByTestId('mark-menu');
    fireEvent.click(trigger);
    const menu = screen.getByRole('menu');
    const items = within(menu).getAllByRole('menuitem');
    fireEvent.keyDown(menu, { key: 'ArrowUp' });
    expect(items[2]).toHaveFocus();
    fireEvent.keyDown(menu, { key: 'ArrowDown' });
    expect(items[0]).toHaveFocus();
    fireEvent.keyDown(menu, { key: 'Escape' });
    expect(screen.queryByRole('menu')).not.toBeInTheDocument();
    expect(trigger).toHaveFocus();
  });

  it('closes on Tab and on an outside click', async () => {
    stubApi({ worklists: [ONE] });
    renderAt('/worklist');
    fireEvent.click(await screen.findByTestId('mark-menu'));
    fireEvent.keyDown(screen.getByRole('menu'), { key: 'Tab' });
    expect(screen.queryByRole('menu')).not.toBeInTheDocument();
    fireEvent.click(screen.getByTestId('mark-menu'));
    fireEvent.mouseDown(document.body);
    expect(screen.queryByRole('menu')).not.toBeInTheDocument();
  });
});

describe('marks follow the next step', () => {
  it('puts the suggested mark first', async () => {
    const { orderedMarksFor } = await import('../components/MarkButtons');
    expect(orderedMarksFor('Call patient to rebook')).toEqual([
      'Booked',
      'Contacted',
      'No response',
    ]);
    expect(orderedMarksFor('Something new')).toHaveLength(4);
  });

  it('offers only the marks that fit each next step', async () => {
    const { marksFor } = await import('../components/MarkButtons');
    expect(marksFor('Ask clinician')).toEqual(['Contacted']);
    expect(marksFor('Mark No Action Needed')).toEqual(['No Action Needed']);
    expect(marksFor('Call patient again')).not.toContain('No Action Needed');
    expect(marksFor('Something new')).toHaveLength(4);
  });
});
