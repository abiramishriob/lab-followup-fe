import { DEFAULT_API_BASE_URL, apiBaseUrl, readApiBaseUrl } from './config';

describe('readApiBaseUrl', () => {
  it('uses VITE_API_BASE_URL when set', () => {
    expect(readApiBaseUrl({ VITE_API_BASE_URL: 'https://demo.example.test' })).toBe(
      'https://demo.example.test',
    );
  });

  it('falls back to the local default when unset or blank', () => {
    expect(readApiBaseUrl({})).toBe(DEFAULT_API_BASE_URL);
    expect(readApiBaseUrl({ VITE_API_BASE_URL: '   ' })).toBe(DEFAULT_API_BASE_URL);
  });

  it('drops trailing slashes so paths join cleanly', () => {
    expect(readApiBaseUrl({ VITE_API_BASE_URL: 'http://localhost:8000//' })).toBe(
      'http://localhost:8000',
    );
  });

  it('exports the resolved base URL', () => {
    expect(apiBaseUrl).toMatch(/^https?:\/\//);
  });
});
