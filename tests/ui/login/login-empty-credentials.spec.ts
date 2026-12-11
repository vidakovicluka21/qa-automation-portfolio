import { test, expect } from '../../../fixtures/ui-fixtures';

test('Login with empty credentials', async ({ page, loginPage }) => {
  await loginPage.goto();
  await loginPage.loginButton.click();

  await expect(loginPage.errorMessage).toBeVisible();
  await expect(loginPage.errorMessage).toHaveText('Epic sadface: Username is required');
  await expect(page).toHaveURL('/');
});
