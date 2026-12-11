import { test, expect } from '../../../fixtures/ui-fixtures';
import { products } from '../../../test-data/sauceDemoData';

test('User can add a backpack to the cart', async ({ page, authenticatedInventory: inventoryPage }) => {
  const { backpack } = products;

  await inventoryPage.addProductToCart(backpack.id);
  await expect(inventoryPage.cartBadge).toHaveText('1');

  await inventoryPage.openCart();
  await expect(page).toHaveURL(/cart.html/);
  await expect(page.getByText(backpack.name, { exact: true })).toBeVisible();
});
