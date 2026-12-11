import { test, expect } from '../../../fixtures/ui-fixtures';
import { demoUsers } from '../../../test-data/sauceDemoData';

test('Login with invalid password', async ({ page, loginPage }) => {
  await loginPage.goto();
  await loginPage.login(demoUsers.standard.username, 'wrong_password');

  await expect(loginPage.errorMessage).toBeVisible();
  await expect(loginPage.errorMessage).toHaveText(
    'Epic sadface: Username and password do not match any user in this service'
  );
  await expect(page).toHaveURL('/');
});
