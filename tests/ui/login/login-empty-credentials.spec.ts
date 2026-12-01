import { test, expect } from '@playwright/test';

test('Login with empty credentials', async ({ page }) => {
  await page.goto('/');
  await page.locator('[data-test="login-button"]').click();

  const error = page.locator('[data-test="error"]');
  await expect(error).toBeVisible();
  await expect(error).toHaveText('Epic sadface: Username is required');
  await expect(page).toHaveURL('/');
});
