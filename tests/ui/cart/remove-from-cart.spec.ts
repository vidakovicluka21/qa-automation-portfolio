import { test, expect } from '../../../fixtures/ui-fixtures';
import { products } from '../../../test-data/sauceDemoData';

test('Removing the only item clears the cart badge', async ({
  page, authenticatedInventory: inventoryPage, cartPage,
}) => {
  const { backpack } = products;

  await inventoryPage.addProductToCart(backpack.id);
  await expect(inventoryPage.cartBadge).toHaveText('1');

  await inventoryPage.openCart();
  await expect(page).toHaveURL(/cart.html/);
  await expect(cartPage.getCartItem(backpack.name)).toBeVisible();

  await cartPage.removeProductFromCart(backpack.id);
  await expect(inventoryPage.cartBadge).toHaveCount(0);
  await expect(cartPage.getCartItem(backpack.name)).toHaveCount(0);
});
