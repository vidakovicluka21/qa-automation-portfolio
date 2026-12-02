import { test, expect } from '@playwright/test';

test('Should handle a mocked HTTP 500 response', async ({ page }) => {
  await page.route('**/posts/1', async (route) => {
    await route.fulfill({
      status: 500,
      contentType: 'application/json',
      body: JSON.stringify({ error: 'Internal Server Error' }),
    });
  });

  const response = await page.goto('https://jsonplaceholder.typicode.com/posts/1');

  expect(response?.status()).toBe(500);
  await expect(page.getByText('Internal Server Error')).toBeVisible();
});

test('Should handle an aborted request', async ({ page }) => {
  await page.route('**/posts/1', async (route) => {
    await route.abort();
  });

  await expect(
    page.goto('https://jsonplaceholder.typicode.com/posts/1')
  ).rejects.toThrow();
});
