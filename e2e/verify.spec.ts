/**
 * The walking skeleton end to end (WF5; AC2.1.1, AC2.1.2, AC2.1.3).
 * Synthetic data only: the fixture has 5 rows, exactly 2 Abnormal by the
 * team catalogue (Haemoglobin 8.9, Potassium 6.1). Since U3 every open item is
 * listed (FR5), so the 3 Normal results follow the 2 Abnormal ones (FR8.1).
 */
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { expect, test, type Page } from '@playwright/test';

const FIXTURE = join(dirname(fileURLToPath(import.meta.url)), 'fixtures', 'skeleton-5-rows.csv');

// The 2 Abnormal results rank first (FR8): Potassium, then Haemoglobin.
const EXPECTED_TOP_ROWS = [
  { patientId: 'SYN-0002', testType: 'Potassium', value: '6.1 mmol/L' },
  { patientId: 'SYN-0001', testType: 'Haemoglobin', value: '8.9 g/dL' },
];

/** Chooses the fixture and Clear existing, confirms the dialog, and waits for the summary. */
async function loadFixture(page: Page) {
  await page.getByTestId('file-input').setInputFiles(FIXTURE);
  await page.getByTestId('mode-clear').check();
  await page.getByTestId('load-submit').click();
  await page.getByTestId('clear-confirm').click();
  await expect(page.getByTestId('load-summary')).toBeVisible();
}

async function expectTheAbnormalRowsFirst(page: Page) {
  const rows = page.getByTestId('worklist-row');
  await expect(rows).toHaveCount(5);
  for (const [index, expected] of EXPECTED_TOP_ROWS.entries()) {
    const row = rows.nth(index);
    await expect(row.getByTestId('row-patient-id')).toHaveText(expected.patientId);
    await expect(row.getByTestId('row-test')).toHaveText(expected.testType);
    await expect(row.getByTestId('row-value')).toHaveText(expected.value);
    await expect(row.getByTestId('band-chip')).toHaveText('Abnormal');
  }
  for (let index = EXPECTED_TOP_ROWS.length; index < 5; index++) {
    await expect(rows.nth(index).getByTestId('band-chip')).toHaveText('Normal');
  }
}

test('loading the 5-row file lists its 2 Abnormal results first, also after a reload', async ({
  page,
}) => {
  await page.goto('/load');
  await expect(page.getByText('Synthetic data — not real patients')).toBeVisible();
  await loadFixture(page);
  await expect(page.getByText('Rows read')).toBeVisible();
  await page.getByTestId('go-to-worklist').click();
  await page.waitForURL('**/worklist');
  await expectTheAbnormalRowsFirst(page);

  // AC2.1.2: the list comes from the back end's storage, not the page.
  await page.reload();
  await expectTheAbnormalRowsFirst(page);
});

test('a row opens its item detail with Why this rank, and Back returns to the list', async ({
  page,
}) => {
  await page.goto('/load');
  await loadFixture(page);
  await page.getByTestId('go-to-worklist').click();
  await page.waitForURL('**/worklist');
  await page.getByTestId('worklist-row').first().getByRole('link').click();
  await expect(page.getByTestId('score-parts')).toBeVisible();
  await expect(page.getByTestId('detail-next-step')).not.toBeEmpty();
  await page.getByTestId('back-to-worklist').click();
  await expect(page.getByTestId('worklist-row')).toHaveCount(5);
});

test('marking a row Contacted moves it to Done, and Undo brings it back (US4.1, FR12.2)', async ({
  page,
}) => {
  await page.goto('/load');
  await loadFixture(page);
  await page.getByTestId('go-to-worklist').click();
  await page.waitForURL('**/worklist');
  await expect(page.getByTestId('worklist-row')).toHaveCount(5);

  const firstRow = page.getByTestId('worklist-row').first();
  await firstRow.getByTestId('mark-menu').click();
  await firstRow.getByTestId('mark-contacted').click();
  await expect(page.getByTestId('snackbar')).toContainText('Marked Contacted');
  await expect(page.getByTestId('worklist-row')).toHaveCount(4);

  await page.getByTestId('done-count').click();
  await expect(page.getByTestId('done-row')).toHaveCount(1);
  await page.getByTestId('done-undo').click();
  await page.getByTestId('open-count').click();
  await expect(page.getByTestId('worklist-row')).toHaveCount(5);
});
