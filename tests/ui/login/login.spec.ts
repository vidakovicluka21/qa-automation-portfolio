import { test, expect } from '../../../fixtures/ui-fixtures';
import { demoUsers } from '../../../test-data/sauceDemoData';

test('User can log in with valid credentials', { tag: '@smoke' }, async ({ page, loginPage }) => {
  const { username, password } = demoUsers.standard;
  await loginPage.goto();
  await loginPage.login(username, password);
  await expect(page).toHaveURL(/inventory.html/);
});
