/**
 * Epic 2 Integration Tests: Load Results and View Worklist
 *
 * Critical E2E flows covering US2.1-US2.4:
 * - File upload and worklist population
 * - Clear existing vs Add on top
 * - Load summary display
 *
 * These tests require both frontend and backend running.
 */
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { expect, test, type Page } from '@playwright/test';

const FIXTURES_DIR = join(dirname(fileURLToPath(import.meta.url)), '..', 'fixtures');
const SKELETON_FILE = join(FIXTURES_DIR, 'skeleton-5-rows.csv');

// Helper: Wait for load to complete and navigate to worklist
async function loadFileAndNavigate(page: Page, filePath: string, mode: 'clear' | 'add' = 'add') {
  await page.goto('/load');

  // Select file
  await page.getByTestId('file-input').setInputFiles(filePath);

  // Select mode (use working selectors from e2e/uat.spec.ts)
  if (mode === 'clear') {
    await page.getByTestId('mode-clear').check();
  } else {
    await page.getByTestId('mode-add').check();
  }

  // Submit
  await page.getByTestId('load-submit').click();

  // If clear mode, confirm dialog
  if (mode === 'clear') {
    await page.getByTestId('clear-confirm').click();
  }

  // Wait for load summary to appear (use working selector)
  await expect(page.getByTestId('load-summary')).toBeVisible({ timeout: 10000 });

  // Manually navigate to worklist (like e2e/uat.spec.ts does)
  await page.goto('/worklist');
  await expect(page.getByTestId('worklist-row').first()).toBeVisible();
}

test.describe('Epic 2: Load Results - Critical Flows', () => {
  // ========================================
  // US2.1: Walking Skeleton
  // ========================================

  test('TC-INT-2-001: Load 5-row CSV and verify 2 abnormal results appear in worklist', async ({
    page,
  }) => {
    await loadFileAndNavigate(page, SKELETON_FILE, 'clear');

    // Verify worklist displays results
    const rows = page.getByTestId('worklist-row');
    await expect(rows).toHaveCount(5);

    // Verify first two are abnormal (use working selector from e2e/uat.spec.ts)
    const firstRow = rows.nth(0);
    await expect(firstRow.getByTestId('band-chip')).toHaveText('Abnormal');

    const secondRow = rows.nth(1);
    await expect(secondRow.getByTestId('band-chip')).toHaveText('Abnormal');
  });

  test('TC-INT-2-002: Data persists after browser reload', async ({ page }) => {
    // Load file first
    await loadFileAndNavigate(page, SKELETON_FILE, 'clear');

    // Verify initial state
    await expect(page.getByTestId('worklist-row')).toHaveCount(5);

    // Reload page
    await page.reload();

    // Verify data still there
    await expect(page.getByTestId('worklist-row')).toHaveCount(5);
  });

  // ========================================
  // US2.2: Clear Existing vs Add On Top
  // ========================================

  test('TC-INT-2-006: Clear existing shows confirmation dialog', async ({ page }) => {
    // Load initial file
    await loadFileAndNavigate(page, SKELETON_FILE, 'clear');
    await expect(page.getByTestId('worklist-row')).toHaveCount(5);

    // Go back to load page
    await page.goto('/load');

    // Select clear mode (use working selector)
    await page.getByTestId('mode-clear').check();

    // Select file
    await page.getByTestId('file-input').setInputFiles(SKELETON_FILE);

    // Click load
    await page.getByTestId('load-submit').click();

    // Verify dialog appears (use working selector from e2e/uat.spec.ts)
    await expect(page.getByTestId('clear-confirm')).toBeVisible();
  });

  test('TC-INT-2-008: Clear existing - Cancel keeps existing data', async ({ page }) => {
    // Load initial file
    await loadFileAndNavigate(page, SKELETON_FILE, 'clear');

    // Go back and try to clear
    await page.goto('/load');
    await page.getByTestId('mode-clear').check();
    await page.getByTestId('file-input').setInputFiles(SKELETON_FILE);
    await page.getByTestId('load-submit').click();

    // Cancel dialog - look for cancel button in the dialog
    await page
      .getByRole('dialog')
      .getByRole('button', { name: /cancel/i })
      .click();

    // Verify still on load page
    await expect(page).toHaveURL(/\/load/);

    // Go to worklist
    await page.goto('/worklist');

    // Verify original data still there
    await expect(page.getByTestId('worklist-row')).toHaveCount(5);
  });

  // ========================================
  // US2.3: Load Summary
  // ========================================

  test('TC-INT-2-022: Display load summary with correct counts', async ({ page }) => {
    await page.goto('/load');
    await page.getByTestId('file-input').setInputFiles(SKELETON_FILE);
    await page.getByTestId('mode-clear').check();
    await page.getByTestId('load-submit').click();
    await page.getByTestId('clear-confirm').click();

    // Wait for summary (use working selector)
    const summary = page.getByTestId('load-summary');
    await expect(summary).toBeVisible({ timeout: 10000 });

    // Verify counts (5-row file)
    await expect(summary).toContainText('5');
  });

  test('TC-INT-2-023: Add mode combines with existing data', async ({ page }) => {
    // First load - clear mode
    await loadFileAndNavigate(page, SKELETON_FILE, 'clear');
    await expect(page.getByTestId('worklist-row')).toHaveCount(5);

    // Second load - add mode
    await page.goto('/load');
    await page.getByTestId('file-input').setInputFiles(SKELETON_FILE);
    await page.getByTestId('mode-add').check();
    await page.getByTestId('load-submit').click();

    // Wait for summary
    await expect(page.getByTestId('load-summary')).toBeVisible({ timeout: 10000 });

    // Navigate to worklist
    await page.goto('/worklist');

    // Verify data combined (5 + 5 = 10, but duplicates filtered = 5)
    const rows = page.getByTestId('worklist-row');
    await expect(rows).toHaveCount(5);
  });
});
