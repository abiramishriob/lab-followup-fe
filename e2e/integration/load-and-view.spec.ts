/**
 * Epic 2 Integration Tests: Load Results and View Worklist
 *
 * Critical E2E flows covering US2.1-US2.4:
 * - File upload and worklist population
 * - Clear existing vs Add on top
 * - Load summary display
 * - File validation and refusals
 * - Missing information handling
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

  // Select mode if needed (default is likely 'add')
  // This depends on your UI implementation

  // Submit
  await page.getByTestId('load-submit').click();

  // Wait for summary to appear
  await expect(page.getByText('Rows read')).toBeVisible({ timeout: 10000 });

  // Auto-navigation to worklist happens after delay
  await page.waitForURL('**/worklist', { timeout: 5000 });
}

test.describe('Epic 2: Load Results - Critical Flows', () => {

  // ========================================
  // US2.1: Walking Skeleton
  // ========================================

  test('TC-INT-2-001: Load 5-row CSV and verify 2 abnormal results appear in worklist', async ({ page }) => {
    await loadFileAndNavigate(page, SKELETON_FILE);

    // Verify worklist displays results
    const rows = page.getByTestId('worklist-row');
    await expect(rows).toHaveCount(5);

    // Verify first two are abnormal (from walking skeleton test)
    const firstRow = rows.nth(0);
    await expect(firstRow.getByRole('cell').nth(4)).toHaveText('Abnormal');

    const secondRow = rows.nth(1);
    await expect(secondRow.getByRole('cell').nth(4)).toHaveText('Abnormal');
  });

  test('TC-INT-2-002: Data persists after browser reload', async ({ page }) => {
    // Load file first
    await loadFileAndNavigate(page, SKELETON_FILE);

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
    await loadFileAndNavigate(page, SKELETON_FILE);
    await expect(page.getByTestId('worklist-row')).toHaveCount(5);

    // Go back to load page
    await page.goto('/load');

    // Select clear mode
    // TODO: Update selector based on actual UI
    await page.getByLabel(/clear existing/i).click();

    // Select file
    await page.getByTestId('file-input').setInputFiles(SKELETON_FILE);

    // Click load
    await page.getByTestId('load-submit').click();

    // Verify dialog appears
    await expect(page.getByText(/this removes all results/i)).toBeVisible();

    // Verify Continue button
    await expect(page.getByRole('button', { name: /continue/i })).toBeVisible();

    // Verify Cancel button
    await expect(page.getByRole('button', { name: /cancel/i })).toBeVisible();
  });

  test('TC-INT-2-007: Clear existing - Continue removes all data', async ({ page }) => {
    // Load initial file
    await loadFileAndNavigate(page, SKELETON_FILE);

    // Go back and clear
    await page.goto('/load');
    await page.getByLabel(/clear existing/i).click();
    await page.getByTestId('file-input').setInputFiles(SKELETON_FILE);
    await page.getByTestId('load-submit').click();

    // Confirm dialog
    await page.getByRole('button', { name: /continue/i }).click();

    // Wait for load to complete
    await expect(page.getByText('Rows read')).toBeVisible({ timeout: 10000 });
    await page.waitForURL('**/worklist');

    // Verify data is fresh (5 rows still there, but re-loaded)
    await expect(page.getByTestId('worklist-row')).toHaveCount(5);
  });

  test('TC-INT-2-008: Clear existing - Cancel keeps existing data', async ({ page }) => {
    // Load initial file
    await loadFileAndNavigate(page, SKELETON_FILE);

    // Go back and try to clear
    await page.goto('/load');
    await page.getByLabel(/clear existing/i).click();
    await page.getByTestId('file-input').setInputFiles(SKELETON_FILE);
    await page.getByTestId('load-submit').click();

    // Cancel dialog
    await page.getByRole('button', { name: /cancel/i }).click();

    // Verify still on load page
    await expect(page).toHaveURL(/\/load/);

    // Go to worklist
    await page.goto('/worklist');

    // Verify original data still there
    await expect(page.getByTestId('worklist-row')).toHaveCount(5);
  });

  // ========================================
  // US2.3: Load Summary and Refusals
  // ========================================

  test('TC-INT-2-022: Display load summary with correct counts', async ({ page }) => {
    await page.goto('/load');
    await page.getByTestId('file-input').setInputFiles(SKELETON_FILE);
    await page.getByTestId('load-submit').click();

    // Wait for summary
    await expect(page.getByText('Rows read')).toBeVisible({ timeout: 10000 });

    // Verify summary panel displays
    const summary = page.locator('.load-report, [data-testid="load-summary"]');

    // Verify counts (5-row file)
    await expect(summary.getByText(/rows read.*5/i)).toBeVisible();
    await expect(summary.getByText(/rows stored.*5/i)).toBeVisible();
    await expect(summary.getByText(/rows skipped.*0/i)).toBeVisible();
  });

  test('TC-INT-2-026: Refuse file over 5MB with appropriate message', async ({ page }) => {
    // Create a large file (this is a mock - in real test, use actual large file)
    const largeCsvContent = 'patient_id,patient_name,test_type,value,unit\n' +
      'P001,Test,Glucose,100,mg/dL\n'.repeat(100000); // ~5MB+

    const largeFile = {
      name: 'large-file.csv',
      mimeType: 'text/csv',
      buffer: Buffer.from(largeCsvContent)
    };

    await page.goto('/load');

    // Try to upload large file
    // Note: Client-side check should catch this
    await page.getByTestId('file-input').setInputFiles(largeFile);
    await page.getByTestId('load-submit').click();

    // Verify refusal message
    await expect(page.getByRole('alert')).toContainText(/files are limited to 5 mb/i);
  });

  test('TC-INT-2-029: Refuse empty CSV file', async ({ page }) => {
    const emptyFile = {
      name: 'empty.csv',
      mimeType: 'text/csv',
      buffer: Buffer.from('')
    };

    await page.goto('/load');
    await page.getByTestId('file-input').setInputFiles(emptyFile);
    await page.getByTestId('load-submit').click();

    // Backend should refuse
    await expect(page.getByRole('alert')).toBeVisible({ timeout: 5000 });
    // Message depends on backend validation
  });

  test('TC-INT-2-030: Refuse file without header row', async ({ page }) => {
    const noHeaderFile = {
      name: 'no-header.csv',
      mimeType: 'text/csv',
      buffer: Buffer.from('P001,Test Patient,Glucose,100,mg/dL\n')
    };

    await page.goto('/load');
    await page.getByTestId('file-input').setInputFiles(noHeaderFile);
    await page.getByTestId('load-submit').click();

    // Backend should refuse
    await expect(page.getByRole('alert')).toContainText(/header/i, { timeout: 5000 });
  });

  // ========================================
  // US2.4: Missing Information
  // ========================================

  test('TC-INT-2-036: Flag result with missing value', async ({ page }) => {
    const missingValueCsv = `patient_id,patient_name,test_type,value,unit,lab_range,lab,ordering_clinician,date_ordered,date_resulted,date_reviewed,followup_action,followup_note,urgency_note,contact_attempts,contact_outcome
SYN-0001,Test Patient,Glucose,,mg/dL,70-99,Lab,Dr Test,2026-12-01,2026-12-02,,,,,,`;

    const missingValueFile = {
      name: 'missing-value.csv',
      mimeType: 'text/csv',
      buffer: Buffer.from(missingValueCsv)
    };

    await page.goto('/load');
    await page.getByTestId('file-input').setInputFiles(missingValueFile);
    await page.getByTestId('load-submit').click();

    await expect(page.getByText('Rows read')).toBeVisible({ timeout: 10000 });
    await page.waitForURL('**/worklist');

    // Verify item appears in worklist with missing info reason
    const row = page.getByTestId('worklist-row').first();
    await expect(row).toContainText(/missing information.*value/i);
    await expect(row).toContainText(/check with lab/i);
  });

  test('TC-INT-2-037: Flag result with unknown test type', async ({ page }) => {
    const unknownTestCsv = `patient_id,patient_name,test_type,value,unit,lab_range,lab,ordering_clinician,date_ordered,date_resulted,date_reviewed,followup_action,followup_note,urgency_note,contact_attempts,contact_outcome
SYN-0001,Test Patient,Vitamin D,25,ng/mL,30-100,Lab,Dr Test,2026-12-01,2026-12-02,,,,,,`;

    const unknownTestFile = {
      name: 'unknown-test.csv',
      mimeType: 'text/csv',
      buffer: Buffer.from(unknownTestCsv)
    };

    await page.goto('/load');
    await page.getByTestId('file-input').setInputFiles(unknownTestFile);
    await page.getByTestId('load-submit').click();

    await expect(page.getByText('Rows read')).toBeVisible({ timeout: 10000 });
    await page.waitForURL('**/worklist');

    // Verify item flagged with unknown test type
    const row = page.getByTestId('worklist-row').first();
    await expect(row).toContainText(/missing information.*unknown test type/i);
    await expect(row).toContainText(/Unbanded|no band/i);
  });

  test('TC-INT-2-041: Accept valid mammogram scan format (BI-RADS 4)', async ({ page }) => {
    const mammogramCsv = `patient_id,patient_name,test_type,value,unit,lab_range,lab,ordering_clinician,date_ordered,date_resulted,date_reviewed,followup_action,followup_note,urgency_note,contact_attempts,contact_outcome
SYN-0001,Test Patient,Screening mammogram,BI-RADS 4,category,,Lab,Dr Test,2026-12-01,2026-12-06,,,,,,`;

    const mammogramFile = {
      name: 'mammogram.csv',
      mimeType: 'text/csv',
      buffer: Buffer.from(mammogramCsv)
    };

    await page.goto('/load');
    await page.getByTestId('file-input').setInputFiles(mammogramFile);
    await page.getByTestId('load-submit').click();

    await expect(page.getByText('Rows read')).toBeVisible({ timeout: 10000 });
    await page.waitForURL('**/worklist');

    // Verify BI-RADS 4 is Abnormal
    const row = page.getByTestId('worklist-row').first();
    await expect(row).toContainText('Abnormal');
    await expect(row).not.toContainText(/missing information/i);
  });

  test('TC-INT-2-042: Flag invalid mammogram scan format', async ({ page }) => {
    const invalidMammogramCsv = `patient_id,patient_name,test_type,value,unit,lab_range,lab,ordering_clinician,date_ordered,date_resulted,date_reviewed,followup_action,followup_note,urgency_note,contact_attempts,contact_outcome
SYN-0001,Test Patient,Screening mammogram,BI-RADS 7,category,,Lab,Dr Test,2026-12-01,2026-12-06,,,,,,`;

    const invalidMammogramFile = {
      name: 'invalid-mammogram.csv',
      mimeType: 'text/csv',
      buffer: Buffer.from(invalidMammogramCsv)
    };

    await page.goto('/load');
    await page.getByTestId('file-input').setInputFiles(invalidMammogramFile);
    await page.getByTestId('load-submit').click();

    await expect(page.getByText('Rows read')).toBeVisible({ timeout: 10000 });
    await page.waitForURL('**/worklist');

    // Verify flagged as missing information
    const row = page.getByTestId('worklist-row').first();
    await expect(row).toContainText(/missing information.*value/i);
  });

  test('TC-INT-2-048: Flag result with invalid unit (glucose in mmol/L)', async ({ page }) => {
    const wrongUnitCsv = `patient_id,patient_name,test_type,value,unit,lab_range,lab,ordering_clinician,date_ordered,date_resulted,date_reviewed,followup_action,followup_note,urgency_note,contact_attempts,contact_outcome
SYN-0001,Test Patient,Fasting blood glucose,6.5,mmol/L,3.9-5.5,Lab,Dr Test,2026-12-01,2026-12-02,,,,,,`;

    const wrongUnitFile = {
      name: 'wrong-unit.csv',
      mimeType: 'text/csv',
      buffer: Buffer.from(wrongUnitCsv)
    };

    await page.goto('/load');
    await page.getByTestId('file-input').setInputFiles(wrongUnitFile);
    await page.getByTestId('load-submit').click();

    await expect(page.getByText('Rows read')).toBeVisible({ timeout: 10000 });
    await page.waitForURL('**/worklist');

    // Verify flagged for wrong unit (catalogue expects mg/dL)
    const row = page.getByTestId('worklist-row').first();
    await expect(row).toContainText(/missing information/i);
  });

  // ========================================
  // Performance & Error Recovery
  // ========================================

  test('TC-INT-2-056: Load completes within 3 seconds for 300-row file', async ({ page }) => {
    // This test requires a 300-row synthetic file
    // Skip if not available
    test.skip(true, 'Requires 300-row synthetic file');

    // const largeFile = join(FIXTURES_DIR, 'synthetic-300-rows.csv');
    // const startTime = Date.now();
    // await loadFileAndNavigate(page, largeFile);
    // const duration = Date.now() - startTime;
    // expect(duration).toBeLessThan(3000);
  });

  test('TC-INT-2-058: Handle network timeout gracefully', async ({ page }) => {
    await page.goto('/load');

    // Simulate network delay
    await page.route('**/results/load', route => {
      setTimeout(() => route.abort('timedout'), 35000); // Longer than 30s timeout
    });

    await page.getByTestId('file-input').setInputFiles(SKELETON_FILE);
    await page.getByTestId('load-submit').click();

    // Verify timeout error message
    await expect(page.getByRole('alert')).toContainText(/did not answer in time/i, { timeout: 40000 });
  });

  test('TC-INT-2-059: Handle server 500 error gracefully', async ({ page }) => {
    await page.goto('/load');

    // Simulate server error
    await page.route('**/results/load', route => {
      route.fulfill({
        status: 500,
        contentType: 'application/json',
        body: JSON.stringify({ message: 'Internal server error' })
      });
    });

    await page.getByTestId('file-input').setInputFiles(SKELETON_FILE);
    await page.getByTestId('load-submit').click();

    // Verify error message displayed
    await expect(page.getByRole('alert')).toContainText(/internal server error/i);
  });
});
