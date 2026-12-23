/** NFR1.1: no sideways scrolling on a phone, a tablet or a laptop. */
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { expect, test } from '@playwright/test';

const FIXTURE = join(dirname(fileURLToPath(import.meta.url)), 'fixtures', 'skeleton-5-rows.csv');
const API_BASE_URL = `http://localhost:${process.env.E2E_BACKEND_PORT ?? 8000}`;
const WIDTHS = [360, 768, 1280];

test.beforeAll(async ({ request }) => {
  // Load the synthetic file so the Worklist shows its table at every width.
  const response = await request.post(`${API_BASE_URL}/results/load`, {
    multipart: {
      mode: 'clear_existing',
      file: {
        name: 'skeleton-5-rows.csv',
        mimeType: 'text/csv',
        buffer: readFileSync(FIXTURE),
      },
    },
  });
  expect(response.status()).toBe(200);
});

for (const width of WIDTHS) {
  test(`no sideways scroll at ${width} px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 });
    for (const path of ['/load', '/worklist']) {
      await page.goto(path);
      if (path === '/worklist') {
        await expect(page.getByTestId('worklist-row')).toHaveCount(5);
      } else {
        await expect(page.getByTestId('file-input')).toBeVisible();
      }
      const { scrollWidth, clientWidth } = await page.evaluate(() => ({
        scrollWidth: document.documentElement.scrollWidth,
        clientWidth: document.documentElement.clientWidth,
      }));
      expect(scrollWidth, `${path} at ${width} px`).toBeLessThanOrEqual(clientWidth);
    }
  });
}

test('the worklist page does not scroll; only its list scrolls, and only up and down', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1280, height: 500 });
  await page.goto('/worklist');
  await expect(page.getByTestId('worklist-row')).toHaveCount(5);
  const sizes = await page.evaluate(() => {
    const list = document.querySelector('[data-testid="worklist-scroll"]')!;
    return {
      page: [document.documentElement.scrollHeight, document.documentElement.clientHeight],
      listY: [list.scrollHeight, list.clientHeight],
      listX: [list.scrollWidth, list.clientWidth],
    };
  });
  expect(sizes.page[0], 'page height').toBeLessThanOrEqual(sizes.page[1]!);
  expect(sizes.listY[0], 'list scrolls vertically').toBeGreaterThan(sizes.listY[1]!);
  expect(sizes.listX[0], 'list never scrolls sideways').toBeLessThanOrEqual(sizes.listX[1]!);
});
