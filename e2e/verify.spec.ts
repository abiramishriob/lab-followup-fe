/**
 * The walking skeleton end to end (WF5; AC2.1.1, AC2.1.2, AC2.1.3).
 * Synthetic data only: the fixture has 5 rows, exactly 2 Abnormal by the
 * team catalogue (Haemoglobin 8.9, Potassium 6.1).
 */
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { expect, test, type Page } from '@playwright/test';

const FIXTURE = join(dirname(fileURLToPath(import.meta.url)), 'fixtures', 'skeleton-5-rows.csv');

// BR3.2 order: older result date first (Potassium 2026-12-02, then Haemoglobin 2026-12-03).
const EXPECTED_ROWS = [
  { patientId: 'SYN-0002', testType: 'Potassium', value: '6.1 mmol/L' },
  { patientId: 'SYN-0001', testType: 'Haemoglobin', value: '8.9 g/dL' },
];

async function expectTheTwoAbnormalRows(page: Page) {
  const rows = page.getByTestId('worklist-row');
  await expect(rows).toHaveCount(2);
  for (const [index, expected] of EXPECTED_ROWS.entries()) {
    const cells = rows.nth(index).getByRole('cell');
    await expect(cells.nth(0)).toHaveText(expected.patientId);
    await expect(cells.nth(2)).toHaveText(expected.testType);
    await expect(cells.nth(3)).toHaveText(expected.value);
    await expect(cells.nth(4)).toHaveText('Abnormal');
  }
}

test('loading the 5-row file lists exactly its 2 Abnormal results, also after a reload', async ({
  page,
}) => {
  await page.goto('/load');
  await expect(page.getByText('Synthetic data — not real patients')).toBeVisible();
  await page.getByTestId('file-input').setInputFiles(FIXTURE);
  await page.getByTestId('load-submit').click();

  await expect(page.getByText('Rows read')).toBeVisible();
  await page.waitForURL('**/worklist');
  await expectTheTwoAbnormalRows(page);

  // AC2.1.2: the list comes from the back end's storage, not the page.
  await page.reload();
  await expectTheTwoAbnormalRows(page);
});
