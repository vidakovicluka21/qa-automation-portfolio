import { test, expect } from '@playwright/test';

test('Login form supports keyboard navigation and accessible names', async ({ page }) => {
  await page.setContent(`
    <form>
      <label>
        Email
        <input type="email" name="email" />
      </label>
      <label>
        Password
        <input type="password" name="password" />
      </label>
      <button type="button">Login</button>
    </form>
  `);

  await expect(page.getByLabel('Email')).toHaveAccessibleName('Email');
  await expect(page.getByLabel('Password')).toHaveAccessibleName('Password');
  await expect(page.getByRole('button', { name: 'Login' })).toHaveAccessibleName('Login');

  await page.keyboard.press('Tab');
  await expect(page.getByLabel('Email')).toBeFocused();

  await page.keyboard.press('Tab');
  await expect(page.getByLabel('Password')).toBeFocused();

  await page.keyboard.press('Tab');
  await expect(page.getByRole('button', { name: 'Login' })).toBeFocused();

  await page.keyboard.press('Shift+Tab');
  await expect(page.getByLabel('Password')).toBeFocused();
});
