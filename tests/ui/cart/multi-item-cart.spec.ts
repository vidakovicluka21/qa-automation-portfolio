import { test, expect } from '../../../fixtures/ui-fixtures';
import { products } from '../../../test-data/sauceDemoData';

// TC-001 — covers REQ-01, REQ-02, REQ-03
test('User can manage multiple products in the cart', async ({
  page, authenticatedInventory: inventoryPage, cartPage,
}) => {
  const { backpack, bikeLight } = products;

  await inventoryPage.addProductToCart(backpack.id);
  await expect(inventoryPage.cartBadge).toHaveText('1');

  await inventoryPage.addProductToCart(bikeLight.id);
  await expect(inventoryPage.cartBadge).toHaveText('2');

  await inventoryPage.openCart();
  await expect(page).toHaveURL(/cart.html/);
  await expect(cartPage.getCartItem(backpack.name)).toBeVisible();
  await expect(cartPage.getCartItem(bikeLight.name)).toBeVisible();

  await cartPage.removeProductFromCart(backpack.id);
  await expect(cartPage.getCartItem(backpack.name)).toHaveCount(0);

  await expect(cartPage.getCartItem(bikeLight.name)).toBeVisible();
  await expect(inventoryPage.cartBadge).toHaveText('1');
});
