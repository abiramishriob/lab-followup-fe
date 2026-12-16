import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router';
import { UNREACHABLE_MESSAGE } from '../api/client';
import { MAX_FILE_BYTES } from '../lib/fileCheck';
import { csvFile, jsonResponse } from '../test/fakeApi';
import { LoadPage } from './LoadPage';

const REPORT = { rows_read: 5, rows_stored: 4, rows_skipped: 1 };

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

function renderLoadPage(doneDelayMs = 20) {
  render(
    <MemoryRouter initialEntries={['/load']}>
      <Routes>
        <Route path="/load" element={<LoadPage doneDelayMs={doneDelayMs} />} />
        <Route path="/worklist" element={<p>Worklist page reached</p>} />
      </Routes>
    </MemoryRouter>,
  );
}

function chooseFile(file: File = csvFile()) {
  fireEvent.change(screen.getByTestId('file-input'), { target: { files: [file] } });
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

  it('shows the counts, then opens the Worklist', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => jsonResponse(REPORT)),
    );
    renderLoadPage(50);
    chooseFile();
    fireEvent.click(screen.getByTestId('load-submit'));
    expect(await screen.findByText('Rows stored')).toBeInTheDocument();
    expect(screen.getByText('4')).toBeInTheDocument();
    expect(screen.getByText('1')).toBeInTheDocument();
    expect(await screen.findByText('Worklist page reached')).toBeInTheDocument();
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
