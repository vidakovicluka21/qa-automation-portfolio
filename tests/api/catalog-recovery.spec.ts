import { resolve } from 'node:path';
import { test, expect } from '@playwright/test';

const catalogUrl = 'https://catalog.test';
const catalogPage = resolve(__dirname, '../fixtures-demos/catalog.html');

const failures = [
  { name: 'HTTP 500', status: 500, message: 'The server could not load products' },
  { name: 'aborted request', message: 'Could not reach the server' },
];

for (const failure of failures) {
  test(`Catalog shows an error and recovers after ${failure.name}`, async ({ page }) => {
    let releaseResponse!: () => void;
    const responseGate = new Promise<void>((resolve) => {
      releaseResponse = resolve;
    });
    let attempts = 0;

    await page.route(catalogUrl + '/', (route) => route.fulfill({ path: catalogPage }));
    await page.route(catalogUrl + '/api/products', async (route) => {
      attempts++;
      if (attempts === 1) {
        await responseGate;
        if (failure.status) {
          await route.fulfill({ status: failure.status });
        } else {
          await route.abort();
        }
        return;
      }
      await route.fulfill({ json: [{ name: 'Demo backpack' }] });
    });

    const status = page.getByRole('status');
    const error = page.getByRole('alert');
    const retry = page.getByRole('button', { name: 'Retry' });
    const items = page.getByRole('list', { name: 'Products' }).getByRole('listitem');
    try {
      await page.goto(catalogUrl);
      await expect(status).toHaveText('Loading products');
      await expect(retry).toBeHidden();
      await expect(items).toHaveCount(0);
    } finally {
      releaseResponse();
    }

    await expect(error).toHaveText(failure.message);
    await expect(items).toHaveCount(0);
    expect(attempts).toBe(1);

    await retry.click();

    await expect(status).toHaveText('Products loaded');
    await expect(items).toHaveText(['Demo backpack']);
    await expect(error).toBeHidden();
    await expect(retry).toBeHidden();
    expect(attempts).toBe(2);
  });
}
