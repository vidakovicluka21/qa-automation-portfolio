import { test, expect } from '../../../fixtures/ui-fixtures';
import { demoUsers } from '../../../test-data/sauceDemoData';

test('Login with locked out user', async ({ page, loginPage }) => {
  const { username, password } = demoUsers.lockedOut;
  await loginPage.goto();
  await loginPage.login(username, password);

  await expect(loginPage.errorMessage).toBeVisible();
  await expect(loginPage.errorMessage).toHaveText('Epic sadface: Sorry, this user has been locked out.');
  await expect(page).toHaveURL('/');
});
