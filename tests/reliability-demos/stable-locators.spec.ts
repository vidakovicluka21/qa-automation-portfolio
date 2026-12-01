import { test, expect } from '@playwright/test';

test('Stable locators - login form interactions', async ({ page }) => {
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

  await page.getByLabel('Email').fill('qa@example.com');
  await page.getByLabel('Password').fill('Test123!');
  await page.getByRole('button', { name: 'Login' }).click();

  await expect(page.getByLabel('Email')).toHaveValue('qa@example.com');
  await expect(page.getByLabel('Password')).toHaveValue('Test123!');
});

test('Verify test isolation', async ({ page }) => {
  await expect(page).toHaveURL('about:blank');
  await expect(page.getByLabel('Email')).toHaveCount(0);
});
