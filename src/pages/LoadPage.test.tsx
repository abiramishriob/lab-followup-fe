import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router';
import { UNREACHABLE_MESSAGE } from '../api/client';
import { MAX_FILE_BYTES } from '../lib/fileCheck';
import { csvFile, jsonResponse } from '../test/fakeApi';
import { LoadPage } from './LoadPage';

const REPORT = {
  rows_read: 5,
  rows_stored: 4,
  rows_skipped: 1,
  results_added: 3,
  results_updated: 1,
  rows_flagged: 2,
  rows_rejected: [{ row_number: 4, reason: 'No patient ID' }],
};

function deferredFetch() {
  let resolve: (response: Response) => void = () => {};
  const fetchMock = vi.fn(
    () =>
      new Promise<Response>((r) => {
        resolve = r;
      }),
  );
  vi.stubGlobal('fetch', fetchMock);
  return { fetchMock, answer: (response: Response) => resolve(response) };
}

function renderLoadPage() {
  render(
    <MemoryRouter initialEntries={['/load']}>
      <Routes>
        <Route path="/load" element={<LoadPage />} />
        <Route path="/worklist" element={<p>Worklist page reached</p>} />
      </Routes>
    </MemoryRouter>,
  );
}

function chooseFile(file: File = csvFile(), mode: 'add' | 'clear' = 'add') {
  fireEvent.change(screen.getByTestId('file-input'), { target: { files: [file] } });
  fireEvent.click(screen.getByTestId(`mode-${mode}`));
}

describe('LoadPage', () => {
  it('disables sending while the file is loading', async () => {
    const { answer } = deferredFetch();
    renderLoadPage();
    expect(screen.getByTestId('load-submit')).toBeDisabled(); // nothing chosen yet
    chooseFile();
    fireEvent.click(screen.getByTestId('load-submit'));
    expect(await screen.findByText('Loading…')).toBeInTheDocument();
    expect(screen.getByTestId('load-submit')).toBeDisabled();
    expect(screen.getByTestId('file-input')).toBeDisabled();
    answer(jsonResponse(REPORT));
    expect(await screen.findByText('Rows read')).toBeInTheDocument();
  });

  it('shows the counts and rejected rows, then goes to the Worklist on request', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => jsonResponse(REPORT)),
    );
    renderLoadPage();
    chooseFile();
    fireEvent.click(screen.getByTestId('load-submit'));
    const summary = await screen.findByTestId('load-summary');
    expect(summary).toHaveTextContent('Load complete');
    expect(summary).toHaveTextContent('Rows read5');
    expect(summary).toHaveTextContent('Added3');
    expect(summary).toHaveTextContent('Updated1');
    expect(summary).toHaveTextContent('Rejected1');
    expect(summary).toHaveTextContent('Flagged for missing information2');
    expect(screen.getByTestId('rejected-rows')).toHaveTextContent('Row 4 — No patient ID');
    expect(screen.queryByText('Worklist page reached')).not.toBeInTheDocument();
    fireEvent.click(screen.getByTestId('go-to-worklist'));
    expect(await screen.findByText('Worklist page reached')).toBeInTheDocument();
  });

  it('keeps Load disabled until a file and an option are chosen', () => {
    renderLoadPage();
    fireEvent.change(screen.getByTestId('file-input'), { target: { files: [csvFile()] } });
    expect(screen.getByTestId('load-submit')).toBeDisabled();
    fireEvent.click(screen.getByTestId('mode-add'));
    expect(screen.getByTestId('load-submit')).toBeEnabled();
  });

  it('sends Add on top without asking for confirmation', async () => {
    const fetchMock = vi.fn<typeof fetch>(async () => jsonResponse(REPORT));
    vi.stubGlobal('fetch', fetchMock);
    renderLoadPage();
    chooseFile(csvFile(), 'add');
    fireEvent.click(screen.getByTestId('load-submit'));
    await screen.findByTestId('load-summary');
    expect(screen.queryByTestId('clear-dialog')).not.toBeInTheDocument();
    const form = fetchMock.mock.calls[0]?.[1]?.body as FormData;
    expect(form.get('mode')).toBe('add_on_top');
  });

  it('asks before Clear existing: Cancel sends nothing, Clear and load sends clear_existing', async () => {
    const fetchMock = vi.fn<typeof fetch>(async () => jsonResponse(REPORT));
    vi.stubGlobal('fetch', fetchMock);
    renderLoadPage();
    chooseFile(csvFile(), 'clear');
    fireEvent.click(screen.getByTestId('load-submit'));
    const dialog = screen.getByTestId('clear-dialog');
    expect(dialog).toHaveTextContent('Clear everything?');
    expect(dialog).toHaveTextContent(
      'This removes all results, marks and patient ledgers. Continue?',
    );
    fireEvent.click(screen.getByTestId('clear-cancel'));
    expect(screen.queryByTestId('clear-dialog')).not.toBeInTheDocument();
    expect(fetchMock).not.toHaveBeenCalled();

    fireEvent.click(screen.getByTestId('load-submit'));
    fireEvent.click(screen.getByTestId('clear-confirm'));
    await screen.findByTestId('load-summary');
    const form = fetchMock.mock.calls[0]?.[1]?.body as FormData;
    expect(form.get('mode')).toBe('clear_existing');
  });

  it('Cancel on the form clears the choices', () => {
    renderLoadPage();
    chooseFile();
    fireEvent.click(screen.getByTestId('load-cancel'));
    expect(screen.getByTestId('load-submit')).toBeDisabled();
    expect(screen.getByTestId('mode-add')).not.toBeChecked();
  });

  it("shows the back end's refusal message and stays", async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => jsonResponse({ message: 'The file has no patient_id column.' }, 400)),
    );
    renderLoadPage();
    chooseFile();
    fireEvent.click(screen.getByTestId('load-submit'));
    expect(await screen.findByRole('alert')).toHaveTextContent(
      'The file has no patient_id column.',
    );
    expect(screen.queryByText('Worklist page reached')).not.toBeInTheDocument();
    chooseFile(); // choosing another file returns to Idle
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });

  it('shows the failure sentence when storing fails or the server is unreachable', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    vi.stubGlobal(
      'fetch',
      vi.fn(async () =>
        jsonResponse({ message: 'The file could not be loaded. Nothing was changed.' }, 500),
      ),
    );
    renderLoadPage();
    chooseFile();
    fireEvent.click(screen.getByTestId('load-submit'));
    expect(await screen.findByRole('alert')).toHaveTextContent(
      'The file could not be loaded. Nothing was changed.',
    );
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => {
        throw new TypeError('Failed to fetch');
      }),
    );
    fireEvent.click(screen.getByTestId('load-submit'));
    await waitFor(() => expect(screen.getByRole('alert')).toHaveTextContent(UNREACHABLE_MESSAGE));
  });

  it('refuses an oversize file without calling fetch', async () => {
    const fetchMock = vi.fn();
    vi.stubGlobal('fetch', fetchMock);
    renderLoadPage();
    chooseFile(new File([new Uint8Array(MAX_FILE_BYTES + 1)], 'big.csv', { type: 'text/csv' }));
    fireEvent.click(screen.getByTestId('load-submit'));
    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Files are limited to 5 MB and 5,000 rows',
    );
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('sends the file once on a double click', async () => {
    const { fetchMock, answer } = deferredFetch();
    renderLoadPage();
    chooseFile();
    const button = screen.getByTestId('load-submit');
    fireEvent.click(button);
    fireEvent.click(button);
    fireEvent.submit(button.closest('form') as HTMLFormElement);
    expect(fetchMock).toHaveBeenCalledTimes(1);
    answer(jsonResponse(REPORT));
    expect(await screen.findByText('Rows read')).toBeInTheDocument();
  });

  it('lets the person retry after a failure', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    const fetchMock = vi
      .fn()
      .mockRejectedValueOnce(new TypeError('Failed to fetch'))
      .mockResolvedValueOnce(jsonResponse(REPORT));
    vi.stubGlobal('fetch', fetchMock);
    renderLoadPage();
    chooseFile();
    fireEvent.click(screen.getByTestId('load-submit'));
    expect(await screen.findByRole('alert')).toHaveTextContent(UNREACHABLE_MESSAGE);
    expect(screen.getByTestId('load-submit')).toBeEnabled();
    fireEvent.click(screen.getByTestId('load-submit'));
    expect(await screen.findByText('Rows read')).toBeInTheDocument();
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });
});
