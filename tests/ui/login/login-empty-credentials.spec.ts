import { test, expect } from '../../../fixtures/ui-fixtures';
import { demoUsers } from '../../../test-data/sauceDemoData';

test('Login with empty credentials', async ({ page, loginPage }) => {
  await loginPage.goto();
  await loginPage.loginButton.click();

  await expect(loginPage.errorMessage).toBeVisible();
  await expect(loginPage.errorMessage).toHaveText('Epic sadface: Username is required');
  await expect(page).toHaveURL('/');
});

// TC-008 — covers REQ-12
test('Login with a valid username and an empty password', async ({ page, loginPage }) => {
  await loginPage.goto();
  await loginPage.login(demoUsers.standard.username, '');

  await expect(loginPage.errorMessage).toBeVisible();
  await expect(loginPage.errorMessage).toHaveText('Epic sadface: Password is required');
  await expect(page).toHaveURL('/');
});
