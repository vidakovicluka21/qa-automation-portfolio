import { test as base, expect } from '@playwright/test';
import { CartPage } from '../pages/CartPage';
import { CheckoutPage } from '../pages/CheckoutPage';
import { InventoryPage } from '../pages/InventoryPage';
import { LoginPage } from '../pages/LoginPage';
import { demoUsers } from '../test-data/sauceDemoData';

type UiFixtures = {
  loginPage: LoginPage;
  authenticatedInventory: InventoryPage;
  cartPage: CartPage;
  checkoutPage: CheckoutPage;
};

export const test = base.extend<UiFixtures>({
  loginPage: async ({ page }, use) => {
    await use(new LoginPage(page));
  },

  authenticatedInventory: async ({ page, loginPage }, use) => {
    const { username, password } = demoUsers.standard;
    await loginPage.goto();
    await loginPage.login(username, password);
    await expect(page).toHaveURL(/inventory.html/);
    await use(new InventoryPage(page));
  },

  cartPage: async ({ page }, use) => {
    await use(new CartPage(page));
  },

  checkoutPage: async ({ page }, use) => {
    await use(new CheckoutPage(page));
  },
});

export { expect };
