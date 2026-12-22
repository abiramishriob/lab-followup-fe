/**
 * The 7 UAT cases of the brief, end to end (NFR7, FR15.3, UAT mapping in the
 * requirements). The synthetic demo file is generated fresh for today (FR15.4)
 * with `scripts/gen-demo-data.mjs`, and the planted rows are found through its
 * key file, so the checks hold on any day.
 */
import { execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { expect, test, type Locator, type Page } from '@playwright/test';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const OUT = mkdtempSync(join(tmpdir(), 'resultloop-demo-'));
execFileSync('node', [join(ROOT, 'scripts', 'gen-demo-data.mjs'), '--out', OUT]);
const FILE = join(OUT, 'demo-300.csv');
const KEY: {
  rows: number;
  planted: { uat: string; patient_id: string; line: number }[];
} = JSON.parse(readFileSync(join(OUT, 'demo-300.key.json'), 'utf8'));

/** The patient ID planted for a UAT case; `index` picks among several rows. */
function planted(uat: string, index = 0): string {
  return KEY.planted.filter((p) => p.uat === uat)[index].patient_id;
}

/** Opens the Worklist and pages forward until the patient's row shows. */
async function findRow(page: Page, patientId: string): Promise<Locator> {
  await page.goto('/worklist');
  const row = page
    .getByTestId('worklist-row')
    .filter({ has: page.getByTestId('row-patient-id').getByText(patientId, { exact: true }) });
  const next = page.getByRole('button', { name: 'Next' });
  await expect(page.getByTestId('worklist-row').first()).toBeVisible();
  for (let i = 0; i < 40; i += 1) {
    if ((await row.count()) > 0) return row;
    await next.click();
  }
  throw new Error(`${patientId} is not on the Worklist`);
}

async function scoreOf(row: Locator): Promise<number> {
  const text = (await row.textContent()) ?? '';
  const match = /score (\d+)/.exec(text);
  if (!match) throw new Error(`no score in "${text}"`);
  return Number(match[1]);
}

test.describe.configure({ mode: 'serial' });

test.beforeAll(async ({ browser }) => {
  const page = await browser.newPage();
  await page.goto('/load');
  await page.getByTestId('file-input').setInputFiles(FILE);
  await page.getByTestId('mode-clear').check();
  await page.getByTestId('load-submit').click();
  await page.getByTestId('clear-confirm').click();
  await expect(page.getByTestId('load-summary')).toBeVisible();
  await expect(page.getByTestId('load-summary')).toContainText(String(KEY.rows));
  await page.close();
});

test('UAT-1: a clearly normal result sits at the bottom, waiting for No Action Needed', async ({
  page,
}) => {
  const row = await findRow(page, planted('UAT-1'));
  await expect(row).toContainText('Normal result');
  await expect(row).toContainText('Mark No Action Needed');
  expect(await scoreOf(row)).toBe(0);
  const top = page.getByTestId('worklist-row').first();
  await page.goto('/worklist');
  expect(await scoreOf(top)).toBeGreaterThan(0);
});

test('UAT-2: an abnormal result with no recorded action ranks high and says Ask clinician', async ({
  page,
}) => {
  const row = await findRow(page, planted('UAT-2'));
  await expect(row.getByTestId('band-chip')).toHaveText('Abnormal');
  await expect(row).toContainText('Abnormal result, no follow-up recorded');
  await expect(row).toContainText('Ask clinician');
  expect(await scoreOf(row)).toBeGreaterThan(5);
});

test('UAT-3: a borderline result ranks below a comparable abnormal one', async ({ page }) => {
  const borderline = await findRow(page, planted('UAT-3', 0));
  await expect(borderline.getByTestId('band-chip')).toHaveText('Borderline');
  await expect(borderline).toContainText('Borderline result, no follow-up recorded');
  const borderlineScore = await scoreOf(borderline);
  const abnormal = await findRow(page, planted('UAT-3', 1));
  await expect(abnormal.getByTestId('band-chip')).toHaveText('Abnormal');
  expect(borderlineScore).toBeLessThan(await scoreOf(abnormal));
});

test('UAT-4: a repeat test ordered but not taken is overdue, with the step Rebook test', async ({
  page,
}) => {
  const row = await findRow(page, planted('UAT-4'));
  await expect(row).toContainText(/Result overdue by \d+ days/);
  await expect(row).toContainText('Rebook test');
});

test('UAT-5: a result reviewed with no note stays open with the clinician-review step', async ({
  page,
}) => {
  const row = await findRow(page, planted('UAT-5'));
  await expect(row).toContainText('Reviewed by clinician, no action recorded');
  await expect(row).toContainText("Inform patient of the clinician's review");
});

test('UAT-6: two labs with different printed ranges get the same band, each range shown', async ({
  page,
}) => {
  const eastgate = await findRow(page, planted('UAT-6', 0));
  await expect(eastgate).toContainText('lab range: 3.5-5.1');
  const eastgateBand = await eastgate.getByTestId('band-chip').textContent();
  const westfield = await findRow(page, planted('UAT-6', 1));
  await expect(westfield).toContainText('lab range: 3.5-5.5');
  await expect(westfield.getByTestId('band-chip')).toHaveText(eastgateBand ?? '');
});

test('UAT-7: a patient contacted twice with no response ranks 4 higher', async ({ page }) => {
  const unreached = await findRow(page, planted('UAT-7', 0));
  await expect(unreached).toContainText('Patient not reached 2 times');
  await expect(unreached).toContainText('Call patient again');
  const unreachedScore = await scoreOf(unreached);
  const twin = await findRow(page, planted('UAT-7', 1));
  await expect(twin).not.toContainText('Patient not reached');
  expect(unreachedScore - (await scoreOf(twin))).toBe(4);
});
