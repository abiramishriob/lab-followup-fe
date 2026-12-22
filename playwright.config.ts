/**
 * `npm run verify`: the Construction Verification Command (US2.1, AC2.1.3).
 *
 * Starts the back end from the sibling `../lab-followup-be` folder on a fresh
 * database file and the front end (Vite), loads the committed 5-row synthetic
 * file through the browser, and checks the Worklist lists exactly its 2
 * Abnormal rows. Playwright stops both apps when the run ends.
 */
import { mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { defineConfig, devices } from '@playwright/test';

const ROOT = dirname(fileURLToPath(import.meta.url));
const LOG_DIR = join(ROOT, 'e2e-logs');
// Defaults are the dev ports; set E2E_BACKEND_PORT and E2E_FRONTEND_PORT to run
// beside a dev server already using them (together with CI=1).
const BACKEND_PORT = Number(process.env.E2E_BACKEND_PORT ?? 8000);
const FRONTEND_PORT = Number(process.env.E2E_FRONTEND_PORT ?? 5173);
const API_BASE_URL = `http://localhost:${BACKEND_PORT}`;
const APP_URL = `http://localhost:${FRONTEND_PORT}`;

// The back end's output is captured outside test-results/ (which Playwright
// empties at the start of a run) and uploaded by CI on failure. It is written
// with a plain redirect, not a pipe, so a back-end crash at start-up ends the
// command with uvicorn's own exit code and Playwright reports it at once.
mkdirSync(LOG_DIR, { recursive: true });
const BACKEND_LOG = join(LOG_DIR, 'backend.log');
// A fresh database file per run; the back end creates its folder.
const dbPath = join(LOG_DIR, `db-${Date.now()}-${process.pid}`, 'resultloop.db');

export default defineConfig({
  testDir: './e2e',
  outputDir: './test-results',
  fullyParallel: false,
  workers: 1,
  forbidOnly: !!process.env.CI,
  retries: 0,
  timeout: 30_000,
  reporter: [['list'], ['html', { open: 'never', outputFolder: 'playwright-report' }]],
  use: {
    baseURL: APP_URL,
    trace: 'retain-on-failure',
  },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
  webServer: [
    {
      cwd: join(ROOT, '..', 'lab-followup-be'),
      command:
        `uv run uvicorn resultloop.main:app --app-dir src --workers 1 --no-access-log ` +
        `--log-config logging.json --port ${BACKEND_PORT} ` +
        `> ${JSON.stringify(BACKEND_LOG)} 2>&1`,
      url: `${API_BASE_URL}/health`,
      timeout: 60_000,
      reuseExistingServer: !process.env.CI,
      env: {
        RESULTLOOP_DB_PATH: dbPath,
        RESULTLOOP_ALLOWED_ORIGINS: APP_URL,
        RESULTLOOP_LOG_LEVEL: 'info',
      },
      stdout: 'pipe',
      stderr: 'pipe',
    },
    {
      command: `npm run dev -- --port ${FRONTEND_PORT} --strictPort${process.env.E2E_FRONTEND_PORT ? ' --bypass-lock' : ''}`,
      url: APP_URL,
      timeout: 60_000,
      reuseExistingServer: !process.env.CI,
      env: { VITE_API_BASE_URL: API_BASE_URL },
    },
  ],
});
