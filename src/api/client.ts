/**
 * The only module that calls the back end (logical-components "API client").
 *
 * - Field names are the contract's snake_case names, unchanged (BR5.1).
 * - Every failure becomes one plain message the page can show as it is (BR6.3).
 * - No automatic retries: the person retries with the page's own button, so a
 *   load is never sent twice by accident (reliability-design).
 * - On failure, logs the endpoint, the status and the X-Request-ID to the
 *   console, so a page error can be matched to its back-end log line (NFR9.6).
 */
import { apiBaseUrl } from '../config';
import type { components } from './schema';

export type LoadReport = components['schemas']['LoadReport'];
export type WorklistItem = components['schemas']['WorklistItem'];
export type WorklistResponse = components['schemas']['WorklistResponse'];
export type Mark = components['schemas']['Mark'];
export type MarkValue = components['schemas']['MarkRequest']['mark'];
export type DoneItem = components['schemas']['DoneItem'];
export type DoneResponse = components['schemas']['DoneResponse'];
export type LedgerEntry = components['schemas']['LedgerEntry'];
export type LedgerResponse = components['schemas']['LedgerResponse'];

export const UNREACHABLE_MESSAGE = 'Cannot reach the server. Try again.';
export const TIMEOUT_MESSAGE = 'The server did not answer in time. Try again.';
/** The server answered, but with nothing readable (e.g. an HTML 502 from a proxy). */
export const SERVER_ERROR_MESSAGE = 'The server could not complete the request.';

/** NFR2.3: how long each page waits for the back end. */
export const LOAD_TIMEOUT_MS = 30_000;
export const WORKLIST_TIMEOUT_MS = 10_000;

export type ApiResult<T> =
  | { ok: true; data: T }
  | { ok: false; message: string; status: number | 'timeout' | 'unreachable' };

async function readMessage(response: Response): Promise<string | null> {
  try {
    const body: unknown = await response.json();
    if (body && typeof body === 'object' && 'message' in body) {
      const message = (body as { message: unknown }).message;
      if (typeof message === 'string' && message.trim()) return message;
    }
  } catch {
    // Not JSON: treated as an answer with no readable message.
  }
  return null;
}

function logFailure(endpoint: string, status: number | string, requestId: string | null): void {
  console.error('ResultLoop API request failed', {
    endpoint,
    status,
    request_id: requestId,
  });
}

async function request<T>(
  endpoint: string,
  init: RequestInit,
  timeoutMs: number,
): Promise<ApiResult<T>> {
  const controller = new AbortController();
  let timedOut = false;
  const timer = setTimeout(() => {
    timedOut = true;
    controller.abort();
  }, timeoutMs);

  const failed = (): ApiResult<T> => {
    if (timedOut) {
      logFailure(endpoint, 'timeout', null);
      return { ok: false, message: TIMEOUT_MESSAGE, status: 'timeout' };
    }
    logFailure(endpoint, 'unreachable', null);
    return { ok: false, message: UNREACHABLE_MESSAGE, status: 'unreachable' };
  };

  try {
    let response: Response;
    try {
      response = await fetch(`${apiBaseUrl}${endpoint}`, {
        ...init,
        signal: controller.signal,
      });
    } catch {
      return failed();
    }
    // From here on the server did answer, so "cannot reach" would be wrong.
    const requestId = response.headers.get('X-Request-ID');
    if (!response.ok) {
      const message = (await readMessage(response)) ?? SERVER_ERROR_MESSAGE;
      logFailure(endpoint, response.status, requestId);
      return { ok: false, message, status: response.status };
    }
    try {
      const data = (await response.json()) as T;
      return { ok: true, data };
    } catch {
      if (timedOut) return failed();
      logFailure(endpoint, response.status, requestId);
      return { ok: false, message: SERVER_ERROR_MESSAGE, status: response.status };
    }
  } finally {
    clearTimeout(timer);
  }
}

export type LoadMode = 'add_on_top' | 'clear_existing';

/**
 * POST /results/load with the chosen CSV file (WF1) and the chosen mode:
 * `add_on_top` keeps marks and ledgers, `clear_existing` replaces everything.
 */
export function loadResults(file: File, mode: LoadMode): Promise<ApiResult<LoadReport>> {
  const form = new FormData();
  form.append('file', file);
  form.append('mode', mode);
  return request<LoadReport>('/results/load', { method: 'POST', body: form }, LOAD_TIMEOUT_MS);
}

/** GET /worklist (WF2). */
export function getWorklist(): Promise<ApiResult<WorklistResponse>> {
  return request<WorklistResponse>('/worklist', { method: 'GET' }, WORKLIST_TIMEOUT_MS);
}

/** GET /results/{result_id}: one item in the same shape as a worklist row (S2). */
export function getResult(resultId: string): Promise<ApiResult<WorklistItem>> {
  return request<WorklistItem>(
    `/results/${encodeURIComponent(resultId)}`,
    { method: 'GET' },
    WORKLIST_TIMEOUT_MS,
  );
}

/** POST /marks: record a coordinator mark on a result (US4.1, US4.2). */
export function postMark(resultId: string, mark: MarkValue): Promise<ApiResult<Mark>> {
  return request<Mark>(
    '/marks',
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ result_id: resultId, mark }),
    },
    WORKLIST_TIMEOUT_MS,
  );
}

/** DELETE /marks/{mark_id}: undo a coordinator mark. */
export function undoMark(markId: string): Promise<ApiResult<{ undone: true }>> {
  return request<{ undone: true }>(
    `/marks/${encodeURIComponent(markId)}`,
    { method: 'DELETE' },
    WORKLIST_TIMEOUT_MS,
  );
}

/** GET /done: closed items, newest mark first (S1b). */
export function getDone(): Promise<ApiResult<DoneResponse>> {
  return request<DoneResponse>('/done', { method: 'GET' }, WORKLIST_TIMEOUT_MS);
}

/** GET /patients/{patient_id}/ledger: marks and calls for one patient, newest first (S3). */
export function getLedger(patientId: string): Promise<ApiResult<LedgerResponse>> {
  return request<LedgerResponse>(
    `/patients/${encodeURIComponent(patientId)}/ledger`,
    { method: 'GET' },
    WORKLIST_TIMEOUT_MS,
  );
}
