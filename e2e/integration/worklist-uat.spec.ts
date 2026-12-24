/**
 * Epic 3 Integration Tests: Worklist - UAT Acceptance Tests
 *
 * Critical UAT acceptance tests and band calculation validation.
 * These tests validate core business requirements from the brief.
 *
 * UAT-1: Normal result at bottom of list (FR5.3, FR8.1)
 * UAT-2: Abnormal result on Open tab (FR5.1, FR9)
 * UAT-3: Borderline ranks below abnormal (FR1.2, FR5.1)
 * UAT-6: Same band despite different lab ranges (FR3.2, FR3.3)
 *
 * Requires both frontend and backend running.
 */
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { expect, test, type Locator, type Page } from '@playwright/test';

const FIXTURES_DIR = join(dirname(fileURLToPath(import.meta.url)), '..', 'fixtures', 'epic3');

// Helper: Load file and navigate to worklist (using working selectors from e2e/uat.spec.ts)
async function loadFileAndGoToWorklist(page: Page, fileName: string) {
  const filePath = join(FIXTURES_DIR, fileName);

  await page.goto('/load');
  await page.getByTestId('file-input').setInputFiles(filePath);
  await page.getByTestId('mode-clear').check();
  await page.getByTestId('load-submit').click();
  await page.getByTestId('clear-confirm').click();

  // Wait for load summary (use working selector)
  await expect(page.getByTestId('load-summary')).toBeVisible({ timeout: 10000 });
  await expect(page.getByTestId('load-summary')).toContainText(/\d+/); // Contains row count

  // Navigate to worklist
  await page.goto('/worklist');
  await expect(page.getByTestId('worklist-row').first()).toBeVisible();
}

// Helper: Get worklist rows
function getWorklistRows(page: Page) {
  return page.getByTestId('worklist-row');
}

// Helper: Expect band chip color/text (using working selector from e2e/uat.spec.ts)
async function expectBandChip(row: Locator, expectedBand: 'Normal' | 'Borderline' | 'Abnormal') {
  const bandChip = row.getByTestId('band-chip');
  await expect(bandChip).toHaveText(expectedBand);
}

test.describe('Epic 3: UAT Acceptance Tests', () => {

  // ========================================
  // UAT-1: Normal Result at Bottom
  // ========================================

  test('TC-UAT-1: Normal result appears at bottom of Open tab', async ({ page }) => {
    // Load file with 2 abnormal + 1 normal
    await loadFileAndGoToWorklist(page, 'uat-1-normal-at-bottom.csv');

    const rows = getWorklistRows(page);

    // Verify total count (3 rows: 2 abnormal + 1 normal)
    await expect(rows).toHaveCount(3);

    // First two rows should be Abnormal
    await expectBandChip(rows.nth(0), 'Abnormal');
    await expectBandChip(rows.nth(1), 'Abnormal');

    // Last row should be Normal
    const normalRow = rows.nth(2);
    await expectBandChip(normalRow, 'Normal');

    // Verify reason: "Normal result"
    await expect(normalRow).toContainText(/normal result/i);

    // Verify step: "Mark No Action Needed"
    await expect(normalRow).toContainText(/mark no action needed/i);
  });

  // ========================================
  // UAT-2: Abnormal on Open Tab
  // ========================================

  test('TC-UAT-2: Abnormal result appears on Open tab', async ({ page }) => {
    // Load file with abnormal result
    await loadFileAndGoToWorklist(page, 'uat-2-abnormal-on-open.csv');

    const rows = getWorklistRows(page);

    // Verify at least one row
    await expect(rows).toHaveCount(1);

    const abnormalRow = rows.first();

    // Verify band is Abnormal
    await expectBandChip(abnormalRow, 'Abnormal');

    // Verify reason: "Abnormal result, no follow-up recorded"
    await expect(abnormalRow).toContainText(/abnormal result.*no follow-up recorded/i);

    // Verify step: "Ask clinician"
    await expect(abnormalRow).toContainText(/ask clinician/i);

    // Verify on Open tab (not Done)
    await expect(page.getByRole('tab', { name: /open/i })).toHaveAttribute('aria-selected', 'true');
  });

  // ========================================
  // UAT-3: Abnormal Ranks Above Borderline
  // ========================================

  test('TC-UAT-3: Abnormal glucose ranks higher than borderline glucose', async ({ page }) => {
    // Load file with abnormal (130) and borderline (110) glucose
    await loadFileAndGoToWorklist(page, 'uat-3-abnormal-ranks-above-borderline.csv');

    const rows = getWorklistRows(page);

    // Verify 2 rows
    await expect(rows).toHaveCount(2);

    // First row should be Abnormal (glucose 130)
    const firstRow = rows.nth(0);
    await expectBandChip(firstRow, 'Abnormal');
    await expect(firstRow).toContainText('130'); // glucose value

    // Second row should be Borderline (glucose 110)
    const secondRow = rows.nth(1);
    await expectBandChip(secondRow, 'Borderline');
    await expect(secondRow).toContainText('110'); // glucose value
  });

  // ========================================
  // UAT-6: Same Band, Different Lab Ranges
  // ========================================

  test('TC-UAT-6: Same band for different lab ranges', async ({ page }) => {
    // Load file with glucose 110 from Lab A (range 70-110) and Lab B (range 70-99)
    await loadFileAndGoToWorklist(page, 'uat-6-same-band-different-labs.csv');

    const rows = getWorklistRows(page);

    // Verify 2 rows (same patient, different labs)
    await expect(rows).toHaveCount(2);

    // Both should be Borderline
    await expectBandChip(rows.nth(0), 'Borderline');
    await expectBandChip(rows.nth(1), 'Borderline');

    // Both should show glucose 110
    await expect(rows.nth(0)).toContainText('110');
    await expect(rows.nth(1)).toContainText('110');
  });
});

test.describe('Epic 3: Critical Band Calculation Tests', () => {

  // ========================================
  // Band Edge Cases
  // ========================================

  test('TC-INT-3-001: Haemoglobin 10.0 is Borderline (edge inclusive)', async ({ page }) => {
    await loadFileAndGoToWorklist(page, 'bands-edge-cases.csv');

    const rows = getWorklistRows(page);

    // Find row with haemoglobin 10.0
    const hb10Row = rows.filter({ hasText: '10.0' }).first();

    // Verify Borderline (edge is inclusive: 10.0-11.9)
    await expectBandChip(hb10Row, 'Borderline');
  });

  test('TC-INT-3-002: Haemoglobin 9.9 is Abnormal', async ({ page }) => {
    await loadFileAndGoToWorklist(page, 'bands-edge-cases.csv');

    const rows = getWorklistRows(page);

    // Find row with haemoglobin 9.9
    const hb99Row = rows.filter({ hasText: '9.9' }).first();

    // Verify Abnormal (< 10.0)
    await expectBandChip(hb99Row, 'Abnormal');
  });

  test('TC-INT-3-004: Creatinine 0.5 between bands is Borderline', async ({ page }) => {
    await loadFileAndGoToWorklist(page, 'bands-edge-cases.csv');

    const rows = getWorklistRows(page);

    // Find row with creatinine 0.5
    const creatRow = rows.filter({ hasText: 'Creatinine' }).first();

    // Verify Borderline (0.5 is between listed bands)
    await expectBandChip(creatRow, 'Borderline');
  });
});
