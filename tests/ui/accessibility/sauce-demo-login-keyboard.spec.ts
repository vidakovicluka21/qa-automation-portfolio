import { test, expect } from '../../../fixtures/ui-fixtures';

test('Sauce Demo login supports keyboard navigation and exposes validation as an alert', async ({
  page, loginPage,
}) => {
  await loginPage.goto();

  await expect(loginPage.username).toHaveAccessibleName('Username');
  await expect(loginPage.password).toHaveAccessibleName('Password');
  await expect(loginPage.loginButton).toHaveAccessibleName('Login');

  await page.keyboard.press('Tab');
  await expect(loginPage.username).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(loginPage.password).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(loginPage.loginButton).toBeFocused();
  await page.keyboard.press('Shift+Tab');
  await expect(loginPage.password).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(loginPage.loginButton).toBeFocused();

  await page.keyboard.press('Enter');
  await expect(page.getByRole('alert')).toHaveText('Epic sadface: Username is required');
  await expect(loginPage.loginButton).toBeFocused();
  await expect(page).toHaveURL('/');
});
