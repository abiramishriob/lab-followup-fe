/** Helpers for stubbing `fetch` in tests. All data is synthetic (BR5.5). */
import { vi } from 'vitest';
import type { WorklistItem, WorklistResponse } from '../api/client';

export function jsonResponse(body: unknown, status = 200, requestId = 'req-test-0001'): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json', 'X-Request-ID': requestId },
  });
}

/** A fetch that never answers until its signal aborts. */
export function pendingFetch() {
  return vi.fn(
    (_input: RequestInfo | URL, init?: RequestInit) =>
      new Promise<Response>((_resolve, reject) => {
        init?.signal?.addEventListener('abort', () =>
          reject(new DOMException('The operation was aborted.', 'AbortError')),
        );
      }),
  );
}

export function item(overrides: Partial<WorklistItem> = {}): WorklistItem {
  return {
    result_id: 'r-0001',
    patient_id: 'SYN-0001',
    patient_name: 'Test Patient A',
    test_type: 'Haemoglobin',
    value: '8.9',
    unit: 'g/dL',
    band: 'Abnormal',
    score: 14,
    reason: 'Abnormal result, no follow-up recorded',
    next_step: 'Ask clinician',
    ...overrides,
  };
}

export function worklist(items: WorklistItem[], resultsStored = items.length): WorklistResponse {
  return { items, results_stored: resultsStored };
}

export function csvFile(content = 'patient_id\nSYN-0001\n', name = 'synthetic.csv'): File {
  return new File([content], name, { type: 'text/csv' });
}
