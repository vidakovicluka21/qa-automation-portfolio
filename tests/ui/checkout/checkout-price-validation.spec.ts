import { test, expect } from '@playwright/test';
import { LoginPage } from '../../../pages/LoginPage';
import { InventoryPage } from '../../../pages/InventoryPage';
import { CartPage } from '../../../pages/CartPage';
import { CheckoutPage } from '../../../pages/CheckoutPage';

// TC-003 — covers REQ-05, REQ-06
test('Checkout subtotal matches product prices and cart clears after purchase', async ({ page }) => {
  const loginPage = new LoginPage(page);
  const inventoryPage = new InventoryPage(page);
  const cartPage = new CartPage(page);
  const checkoutPage = new CheckoutPage(page);

  await loginPage.goto();
  await loginPage.login('standard_user', 'secret_sauce');
  await expect(page).toHaveURL(/inventory.html/);

  await inventoryPage.addProductToCart('sauce-labs-backpack');
  await inventoryPage.addProductToCart('sauce-labs-bike-light');
  await expect(inventoryPage.cartBadge).toHaveText('2');

  await inventoryPage.openCart();
  await expect(page).toHaveURL(/cart.html/);
  await expect(cartPage.getCartItem('Sauce Labs Backpack')).toBeVisible();
  await expect(cartPage.getCartItem('Sauce Labs Bike Light')).toBeVisible();

  const backpackPrice = await cartPage.getProductPrice('Sauce Labs Backpack');
  const bikeLightPrice = await cartPage.getProductPrice('Sauce Labs Bike Light');
  expect(Number.isFinite(backpackPrice)).toBe(true);
  expect(backpackPrice).toBeGreaterThan(0);
  expect(Number.isFinite(bikeLightPrice)).toBe(true);
  expect(bikeLightPrice).toBeGreaterThan(0);
  const expectedSubtotal = backpackPrice + bikeLightPrice;

  await cartPage.checkout();
  await expect(page).toHaveURL(/checkout-step-one.html/);

  await checkoutPage.fillForm('John', 'Doe', '12345');
  await checkoutPage.continueCheckout();
  await expect(page).toHaveURL(/checkout-step-two.html/);

  const actualSubtotal = await checkoutPage.getSubtotal();
  expect(actualSubtotal).toBeCloseTo(expectedSubtotal, 2);

  await checkoutPage.finishCheckout();
  await expect(page).toHaveURL(/checkout-complete.html/);
  await expect(page.getByText('Thank you for your order!')).toBeVisible();
  await expect(inventoryPage.cartBadge).toHaveCount(0);
});
