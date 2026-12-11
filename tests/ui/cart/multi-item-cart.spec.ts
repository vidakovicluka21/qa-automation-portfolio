import { test, expect } from '@playwright/test';
import { LoginPage } from '../../../pages/LoginPage';
import { InventoryPage } from '../../../pages/InventoryPage';
import { CartPage } from '../../../pages/CartPage';

// TC-001 — covers REQ-01, REQ-02, REQ-03
test('User can manage multiple products in the cart', async ({ page }) => {
  const loginPage = new LoginPage(page);
  const inventoryPage = new InventoryPage(page);
  const cartPage = new CartPage(page);

  await loginPage.goto();
  await loginPage.login('standard_user', 'secret_sauce');
  await expect(page).toHaveURL(/inventory.html/);

  await inventoryPage.addProductToCart('sauce-labs-backpack');
  await expect(inventoryPage.cartBadge).toHaveText('1');

  await inventoryPage.addProductToCart('sauce-labs-bike-light');
  await expect(inventoryPage.cartBadge).toHaveText('2');

  await inventoryPage.openCart();
  await expect(page).toHaveURL(/cart.html/);
  await expect(cartPage.getCartItem('Sauce Labs Backpack')).toBeVisible();
  await expect(cartPage.getCartItem('Sauce Labs Bike Light')).toBeVisible();

  await cartPage.removeProductFromCart('sauce-labs-backpack');
  await expect(cartPage.getCartItem('Sauce Labs Backpack')).toHaveCount(0);

  await expect(cartPage.getCartItem('Sauce Labs Bike Light')).toBeVisible();
  await expect(inventoryPage.cartBadge).toHaveText('1');
});
