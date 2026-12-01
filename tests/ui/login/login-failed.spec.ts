import { test, expect } from '@playwright/test';

test('Login with invalid password', async ({ page }) => {
  await page.goto('/');
  await page.locator('[data-test="username"]').fill('standard_user');
  await page.locator('[data-test="password"]').fill('wrong_password');
  await page.locator('[data-test="login-button"]').click();

  const error = page.locator('[data-test="error"]');
  await expect(error).toBeVisible();
  await expect(error).toHaveText(
    'Epic sadface: Username and password do not match any user in this service'
  );
  await expect(page).toHaveURL('/');
});
