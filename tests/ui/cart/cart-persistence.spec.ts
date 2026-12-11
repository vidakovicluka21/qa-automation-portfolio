import { test, expect } from '../../../fixtures/ui-fixtures';
import { products } from '../../../test-data/sauceDemoData';

// TC-006 — covers REQ-09
test('Cart retains its contents when the shopper returns to inventory', async ({
  page, authenticatedInventory: inventoryPage, cartPage,
}) => {
  const { backpack } = products;
  await inventoryPage.addProductToCart(backpack.id);
  await inventoryPage.openCart();
  await expect(page).toHaveURL(/cart.html/);
  await expect(cartPage.getCartItem(backpack.name)).toBeVisible();

  await cartPage.continueShopping();
  await expect(page).toHaveURL(/inventory.html/);
  await expect(inventoryPage.cartBadge).toHaveText('1');

  await inventoryPage.openCart();
  await expect(page).toHaveURL(/cart.html/);
  await expect(cartPage.getCartItem(backpack.name)).toBeVisible();
  await expect(inventoryPage.cartBadge).toHaveText('1');
});
