import { test, expect } from '../../../fixtures/ui-fixtures';
import { defaultCustomer, products } from '../../../test-data/sauceDemoData';

// TC-003 — covers REQ-05, REQ-06, REQ-10
test('Checkout totals include the selected items and tax, and purchase clears the cart', async ({
  page, authenticatedInventory: inventoryPage, cartPage, checkoutPage,
}) => {
  const { backpack, bikeLight } = products;
  const { firstName, lastName, postalCode } = defaultCustomer;

  await inventoryPage.addProductToCart(backpack.id);
  await inventoryPage.addProductToCart(bikeLight.id);
  await expect(inventoryPage.cartBadge).toHaveText('2');

  await inventoryPage.openCart();
  await expect(page).toHaveURL(/cart.html/);
  await expect(cartPage.getCartItem(backpack.name)).toBeVisible();
  await expect(cartPage.getCartItem(bikeLight.name)).toBeVisible();

  const backpackPrice = await cartPage.getProductPrice(backpack.name);
  const bikeLightPrice = await cartPage.getProductPrice(bikeLight.name);
  expect(Number.isFinite(backpackPrice)).toBe(true);
  expect(backpackPrice).toBeGreaterThan(0);
  expect(Number.isFinite(bikeLightPrice)).toBe(true);
  expect(bikeLightPrice).toBeGreaterThan(0);
  const expectedSubtotal = backpackPrice + bikeLightPrice;

  await cartPage.checkout();
  await expect(page).toHaveURL(/checkout-step-one.html/);

  await checkoutPage.fillForm(firstName, lastName, postalCode);
  await checkoutPage.continueCheckout();
  await expect(page).toHaveURL(/checkout-step-two.html/);

  const actualSubtotal = await checkoutPage.getSubtotal();
  expect(actualSubtotal).toBeCloseTo(expectedSubtotal, 2);

  const tax = await checkoutPage.getTax();
  const orderTotal = await checkoutPage.getOrderTotal();
  expect(Number.isFinite(tax)).toBe(true);
  expect(tax).toBeGreaterThan(0);
  expect(orderTotal).toBeCloseTo(expectedSubtotal + tax, 2);

  await checkoutPage.finishCheckout();
  await expect(page).toHaveURL(/checkout-complete.html/);
  await expect(page.getByText('Thank you for your order!')).toBeVisible();
  await expect(inventoryPage.cartBadge).toHaveCount(0);
});
