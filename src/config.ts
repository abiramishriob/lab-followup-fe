/** Where the back end is (AC1.1.3). Set at build time; an address, not a secret. */
export const DEFAULT_API_BASE_URL = 'http://localhost:8000';

export function readApiBaseUrl(env: Record<string, string | undefined>): string {
  const raw = env.VITE_API_BASE_URL?.trim();
  const url = raw ? raw : DEFAULT_API_BASE_URL;
  return url.replace(/\/+$/, '');
}

export const apiBaseUrl: string = readApiBaseUrl(import.meta.env);
