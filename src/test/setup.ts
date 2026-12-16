import '@testing-library/jest-dom/vitest';
import { cleanup } from '@testing-library/react';
import { afterEach, vi } from 'vitest';

afterEach(() => {
  cleanup();
  // fetch mocks are reset per test (unit-test-instructions).
  vi.unstubAllGlobals();
  vi.useRealTimers();
});
