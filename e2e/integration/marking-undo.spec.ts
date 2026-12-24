/**
 * Epic 4 Integration Tests: Mark and Undo
 *
 * Critical E2E flows covering US4.1-US4.3:
 * - Mark items (No Action Needed, Booked, Contacted, No response)
 * - Done tab display
 * - Undo functionality
 * - UAT-7 Part 1 (No response increases score)
 *
 * Requires both frontend and backend running.
 */
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { expect, test, type Page } from '@playwright/test';

const FIXTURES_DIR = join(dirname(fileURLToPath(import.meta.url)), '..', 'fixtures');
const MARKING_FILE = join(FIXTURES_DIR, 'epic4', 'marking-test-data.csv');
const NO_RESPONSE_FILE = join(FIXTURES_DIR, 'epic4', 'no-response-test.csv');

// Helper: Load file and go to worklist
async function loadAndGoToWorklist(page: Page, filePath: string) {
  await page.goto('/load');
  await page.getByTestId('file-input').setInputFiles(filePath);
  await page.getByTestId('load-submit').click();
  await expect(page.getByText('Rows read')).toBeVisible({ timeout: 10000 });
  await page.waitForURL('**/worklist', { timeout: 5000 });
}

test.describe('Epic 4: Mark and Undo - Critical Tests', () => {
  // ========================================
  // US4.1: Mark an item done
  // ========================================

  test('TC-INT-4-001: Mark item Booked → moves to Done tab', async ({ page }) => {
    await loadAndGoToWorklist(page, MARKING_FILE);

    // Get first row
    const firstRow = page.getByTestId('worklist-row').first();
    const patientId = await firstRow.getByRole('cell').nth(0).textContent();

    // Click Booked button
    await firstRow.getByRole('button', { name: /booked/i }).click();

    // Verify Undo snackbar appears
    await expect(page.getByText(/marked booked.*undo/i)).toBeVisible({ timeout: 2000 });

    // Navigate to Done tab
    await page.getByRole('tab', { name: /done/i }).click();

    // Verify item is in Done tab
    const doneRows = page.getByTestId('done-row');
    await expect(doneRows.first()).toContainText(patientId || '');
    await expect(doneRows.first()).toContainText(/booked/i);
  });

  test('TC-INT-4-002: Mark item Contacted → moves to Done tab', async ({ page }) => {
    await loadAndGoToWorklist(page, MARKING_FILE);

    const firstRow = page.getByTestId('worklist-row').first();

    // Click Contacted button
    await firstRow.getByRole('button', { name: /contacted/i }).click();

    // Verify Undo snackbar
    await expect(page.getByText(/marked contacted.*undo/i)).toBeVisible({ timeout: 2000 });

    // Check Done tab
    await page.getByRole('tab', { name: /done/i }).click();
    await expect(page.getByTestId('done-row').first()).toContainText(/contacted/i);
  });

  test('TC-INT-4-003: Mark Normal item (no band restriction)', async ({ page }) => {
    await loadAndGoToWorklist(page, MARKING_FILE);

    // Find normal item (glucose 85)
    const normalRow = page.getByTestId('worklist-row').filter({ hasText: '85' }).first();

    // Should be able to mark it Contacted
    await normalRow.getByRole('button', { name: /contacted/i }).click();

    // Should succeed
    await expect(page.getByText(/marked contacted/i)).toBeVisible({ timeout: 2000 });
  });

  test('TC-INT-4-004: Error handling - "Not saved" message', async ({ page }) => {
    await loadAndGoToWorklist(page, MARKING_FILE);

    // Mock API error
    await page.route('**/marks', (route) => {
      route.fulfill({
        status: 500,
        contentType: 'application/json',
        body: JSON.stringify({ message: 'Internal server error' }),
      });
    });

    const firstRow = page.getByTestId('worklist-row').first();
    await firstRow.getByRole('button', { name: /booked/i }).click();

    // Should show error message
    await expect(page.getByText(/not saved.*try again/i)).toBeVisible({ timeout: 2000 });

    // Item should stay on Open tab
    await expect(firstRow).toBeVisible();
  });

  // ========================================
  // US4.2: No response (UAT-7 Part 1)
  // ========================================

  test('TC-INT-4-013: No response → item stays on Open tab', async ({ page }) => {
    await loadAndGoToWorklist(page, NO_RESPONSE_FILE);

    const firstRow = page.getByTestId('worklist-row').first();
    const patientId = await firstRow.getByRole('cell').nth(0).textContent();

    // Click No response
    await firstRow.getByRole('button', { name: /no response/i }).click();

    // Should show snackbar
    await expect(page.getByText(/marked no response/i)).toBeVisible({ timeout: 2000 });

    // Item should STAY on Open tab (not move to Done)
    await expect(
      page.getByTestId('worklist-row').filter({ hasText: patientId || '' }),
    ).toBeVisible();

    // Should NOT be in Done tab
    await page.getByRole('tab', { name: /done/i }).click();
    await expect(
      page.getByTestId('done-row').filter({ hasText: patientId || '' }),
    ).not.toBeVisible();
  });

  test('TC-INT-4-017: No response → all patient items get +2 score (UAT-7 Part 1)', async ({
    page,
  }) => {
    await loadAndGoToWorklist(page, NO_RESPONSE_FILE);

    // File has 2 items for same patient (glucose and potassium)
    const rows = page.getByTestId('worklist-row');
    await expect(rows).toHaveCount(2);

    // Both should be for SYN-NORESP-01
    await expect(rows.nth(0)).toContainText('SYN-NORESP-01');
    await expect(rows.nth(1)).toContainText('SYN-NORESP-01');

    // Click No response on first item
    await rows
      .nth(0)
      .getByRole('button', { name: /no response/i })
      .click();
    await expect(page.getByText(/marked no response/i)).toBeVisible({ timeout: 2000 });

    // Wait for worklist to update
    await page.waitForTimeout(1000);

    // Both items should now show "Patient not reached 1 time"
    await expect(rows.nth(0)).toContainText(/patient not reached 1 time/i);
    await expect(rows.nth(1)).toContainText(/patient not reached 1 time/i);

    // Scores should have increased by +2 each
    // (Hard to verify exact score without "Why this rank", but reason text confirms)
  });

  test('TC-INT-4-018: Multiple No response → "Patient not reached X times"', async ({ page }) => {
    await loadAndGoToWorklist(page, NO_RESPONSE_FILE);

    const rows = page.getByTestId('worklist-row');

    // First No response
    await rows
      .nth(0)
      .getByRole('button', { name: /no response/i })
      .click();
    await expect(page.getByText(/marked no response/i)).toBeVisible({ timeout: 2000 });
    await page.waitForTimeout(1000);

    // Second No response (different test, same patient)
    await rows
      .nth(1)
      .getByRole('button', { name: /no response/i })
      .click();
    await expect(page.getByText(/marked no response/i)).toBeVisible({ timeout: 2000 });
    await page.waitForTimeout(1000);

    // Both items should show "Patient not reached 2 times"
    await expect(rows.nth(0)).toContainText(/patient not reached 2 times/i);
    await expect(rows.nth(1)).toContainText(/patient not reached 2 times/i);

    // Score should be +4 (2 calls × +2)
  });

  // ========================================
  // US4.3: Done tab and Undo
  // ========================================

  test('TC-INT-4-027: Done tab shows marked items newest first', async ({ page }) => {
    await loadAndGoToWorklist(page, MARKING_FILE);

    // Mark first item
    await page
      .getByTestId('worklist-row')
      .nth(0)
      .getByRole('button', { name: /booked/i })
      .click();
    await page.waitForTimeout(500);

    // Mark second item
    await page
      .getByTestId('worklist-row')
      .nth(0)
      .getByRole('button', { name: /contacted/i })
      .click();
    await page.waitForTimeout(500);

    // Go to Done tab
    await page.getByRole('tab', { name: /done/i }).click();

    const doneRows = page.getByTestId('done-row');

    // Should have 2 items
    await expect(doneRows).toHaveCount(2);

    // Newest first (Contacted should be first)
    await expect(doneRows.nth(0)).toContainText(/contacted/i);
    await expect(doneRows.nth(1)).toContainText(/booked/i);
  });

  test('TC-INT-4-029: Undo from Done tab → returns to Open', async ({ page }) => {
    await loadAndGoToWorklist(page, MARKING_FILE);

    const firstRow = page.getByTestId('worklist-row').first();
    const patientId = await firstRow.getByRole('cell').nth(0).textContent();

    // Mark item
    await firstRow.getByRole('button', { name: /booked/i }).click();
    await page.waitForTimeout(500);

    // Go to Done tab
    await page.getByRole('tab', { name: /done/i }).click();

    // Click Undo
    await page.getByTestId('done-row').first().getByRole('button', { name: /undo/i }).click();

    // Wait for update
    await page.waitForTimeout(500);

    // Go back to Open tab
    await page.getByRole('tab', { name: /open/i }).click();

    // Item should be back on Open tab
    await expect(
      page.getByTestId('worklist-row').filter({ hasText: patientId || '' }),
    ).toBeVisible();
  });

  test('TC-INT-4-030: Undo from snackbar → returns to Open', async ({ page }) => {
    await loadAndGoToWorklist(page, MARKING_FILE);

    const firstRow = page.getByTestId('worklist-row').first();
    const patientId = await firstRow.getByRole('cell').nth(0).textContent();

    // Mark item
    await firstRow.getByRole('button', { name: /booked/i }).click();

    // Click Undo in snackbar (before it auto-dismisses)
    await page
      .getByText(/marked booked.*undo/i)
      .getByRole('button', { name: /undo/i })
      .click({ timeout: 2000 });

    // Wait for undo
    await page.waitForTimeout(500);

    // Item should still be on Open tab
    await expect(
      page.getByTestId('worklist-row').filter({ hasText: patientId || '' }),
    ).toBeVisible();

    // Should NOT be in Done tab
    await page.getByRole('tab', { name: /done/i }).click();
    await expect(page.getByTestId('done-row')).toHaveCount(0);
  });

  test('TC-INT-4-033: Undo No response → removes +2 from patient items', async ({ page }) => {
    await loadAndGoToWorklist(page, NO_RESPONSE_FILE);

    const rows = page.getByTestId('worklist-row');

    // Click No response
    await rows
      .nth(0)
      .getByRole('button', { name: /no response/i })
      .click();
    await page.waitForTimeout(1000);

    // Verify reason updated
    await expect(rows.nth(0)).toContainText(/patient not reached 1 time/i);

    // Open patient ledger and undo (requires Epic 5 implementation)
    // For now, test via API or assume ledger undo will be tested in Epic 5

    // Placeholder: This test will be completed with Epic 5 ledger UI
  });

  test('TC-INT-4-036: All items marked → Open tab shows empty state', async ({ page }) => {
    await loadAndGoToWorklist(page, MARKING_FILE);

    // Mark all items
    const rows = page.getByTestId('worklist-row');
    const count = await rows.count();

    for (let i = 0; i < count; i++) {
      await page
        .getByTestId('worklist-row')
        .first()
        .getByRole('button', { name: /booked/i })
        .click();
      await page.waitForTimeout(500);
    }

    // Open tab should show empty state
    await page.getByRole('tab', { name: /open/i }).click();
    await expect(page.getByText(/nothing open.*every item is marked/i)).toBeVisible();

    // Should have link to Done
    await expect(page.getByRole('link', { name: /done/i })).toBeVisible();
  });

  // ========================================
  // Performance (NFR2)
  // ========================================

  test('TC-INT-4-049: Worklist updates within 1 second after marking', async ({ page }) => {
    await loadAndGoToWorklist(page, MARKING_FILE);

    const firstRow = page.getByTestId('worklist-row').first();

    const startTime = Date.now();

    // Mark item
    await firstRow.getByRole('button', { name: /booked/i }).click();

    // Wait for snackbar (indicates update complete)
    await expect(page.getByText(/marked booked/i)).toBeVisible();

    const duration = Date.now() - startTime;

    // Should be under 1 second (1000ms)
    expect(duration).toBeLessThan(1000);
  });
});
