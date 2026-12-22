import { csvFile, jsonResponse, pendingFetch, worklist, item } from '../test/fakeApi';
import {
  LOAD_TIMEOUT_MS,
  SERVER_ERROR_MESSAGE,
  TIMEOUT_MESSAGE,
  UNREACHABLE_MESSAGE,
  WORKLIST_TIMEOUT_MS,
  getResult,
  getWorklist,
  loadResults,
} from './client';

describe('API client', () => {
  it('loads a file as multipart form data and returns the report', async () => {
    const fetchMock = vi.fn(async () =>
      jsonResponse({ rows_read: 5, rows_stored: 5, rows_skipped: 0 }),
    );
    vi.stubGlobal('fetch', fetchMock);
    const result = await loadResults(csvFile(), 'clear_existing');
    expect(result).toEqual({ ok: true, data: { rows_read: 5, rows_stored: 5, rows_skipped: 0 } });
    const [url, init] = fetchMock.mock.calls[0] as unknown as [string, RequestInit];
    expect(url).toMatch(/\/results\/load$/);
    expect(init.method).toBe('POST');
    expect((init.body as FormData).get('file')).toBeInstanceOf(File);
    expect((init.body as FormData).get('mode')).toBe('clear_existing');
  });

  it('reads the worklist with snake_case fields unchanged', async () => {
    const body = worklist([item()], 5);
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => jsonResponse(body)),
    );
    const result = await getWorklist();
    expect(result).toEqual({ ok: true, data: body });
    if (result.ok) expect(result.data.results_stored).toBe(5);
  });

  it('passes a refusal message through as it is', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => jsonResponse({ message: 'The file has no patient_id column.' }, 400)),
    );
    expect(await loadResults(csvFile(), 'clear_existing')).toEqual({
      ok: false,
      message: 'The file has no patient_id column.',
      status: 400,
    });
  });

  it('says the server cannot be reached when the request never gets an answer', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => {
        throw new TypeError('Failed to fetch');
      }),
    );
    expect(await getWorklist()).toEqual({
      ok: false,
      message: UNREACHABLE_MESSAGE,
      status: 'unreachable',
    });
  });

  it('says the server could not complete the request when an error answer has no message', async () => {
    const errorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => new Response('<html>Bad gateway</html>', { status: 502 })),
    );
    const result = await getWorklist();
    expect(result).toEqual({ ok: false, message: SERVER_ERROR_MESSAGE, status: 502 });
    expect(errorSpy).toHaveBeenCalledWith('ResultLoop API request failed', {
      endpoint: '/worklist',
      status: 502,
      request_id: null,
    });
  });

  it('says the server could not complete the request when a success answer is not JSON', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => new Response('not json', { status: 200 })),
    );
    expect(await getWorklist()).toEqual({
      ok: false,
      message: SERVER_ERROR_MESSAGE,
      status: 200,
    });
  });

  it('times out a load after 30 seconds', async () => {
    vi.useFakeTimers();
    vi.spyOn(console, 'error').mockImplementation(() => {});
    const fetchMock = pendingFetch();
    vi.stubGlobal('fetch', fetchMock);
    const pending = loadResults(csvFile(), 'clear_existing');
    await vi.advanceTimersByTimeAsync(LOAD_TIMEOUT_MS - 1);
    let settled = false;
    void pending.then(() => (settled = true));
    await Promise.resolve();
    expect(settled).toBe(false);
    await vi.advanceTimersByTimeAsync(1);
    expect(await pending).toEqual({ ok: false, message: TIMEOUT_MESSAGE, status: 'timeout' });
  });

  it('times out a worklist read after 10 seconds', async () => {
    vi.useFakeTimers();
    vi.spyOn(console, 'error').mockImplementation(() => {});
    vi.stubGlobal('fetch', pendingFetch());
    const pending = getWorklist();
    await vi.advanceTimersByTimeAsync(WORKLIST_TIMEOUT_MS);
    expect(await pending).toEqual({ ok: false, message: TIMEOUT_MESSAGE, status: 'timeout' });
  });

  it('logs the endpoint, status and X-Request-ID on failure', async () => {
    const errorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    vi.stubGlobal(
      'fetch',
      vi.fn(async () =>
        jsonResponse({ message: 'The server could not complete the request.' }, 500, 'req-abc-123'),
      ),
    );
    await getWorklist();
    expect(errorSpy).toHaveBeenCalledWith('ResultLoop API request failed', {
      endpoint: '/worklist',
      status: 500,
      request_id: 'req-abc-123',
    });
  });

  it('never retries a failed request', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    const fetchMock = vi.fn(async () =>
      jsonResponse({ message: 'The file could not be loaded. Nothing was changed.' }, 500),
    );
    vi.stubGlobal('fetch', fetchMock);
    const result = await loadResults(csvFile(), 'clear_existing');
    expect(result.ok).toBe(false);
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it('reads one item by id, encoding the id in the path', async () => {
    const body = item({ result_id: 'a/b c' });
    const fetchMock = vi.fn(async () => jsonResponse(body));
    vi.stubGlobal('fetch', fetchMock);
    expect(await getResult('a/b c')).toEqual({ ok: true, data: body });
    expect(String((fetchMock.mock.calls[0] as unknown[])[0])).toMatch(/\/results\/a%2Fb%20c$/);
  });

  it('returns the server message when an item is not found', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => jsonResponse({ message: 'No result with id x.' }, 404)),
    );
    expect(await getResult('x')).toEqual({
      ok: false,
      message: 'No result with id x.',
      status: 404,
    });
  });
});
