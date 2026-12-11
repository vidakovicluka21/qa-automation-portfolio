import { test, expect } from '../../../fixtures/ui-fixtures';
import { defaultCustomer, products } from '../../../test-data/sauceDemoData';

test.describe('Single-item checkout', () => {
  test.afterEach(async ({ authenticatedInventory: inventoryPage }) => {
    await inventoryPage.resetAppState();
    await expect(inventoryPage.cartBadge).toHaveCount(0);
  });

  test('User can complete checkout and clear the cart', { tag: '@smoke' }, async ({
    page, authenticatedInventory: inventoryPage, cartPage, checkoutPage,
  }) => {
    const { backpack } = products;
    const { firstName, lastName, postalCode } = defaultCustomer;

    await inventoryPage.addProductToCart(backpack.id);
    await expect(inventoryPage.cartBadge).toHaveText('1');

    await inventoryPage.openCart();
    await expect(page).toHaveURL(/cart.html/);
    await expect(page.getByText(backpack.name, { exact: true })).toBeVisible();

    await cartPage.checkout();
    await expect(page).toHaveURL(/checkout-step-one.html/);

    await checkoutPage.fillForm(firstName, lastName, postalCode);
    await checkoutPage.continueCheckout();
    await expect(page).toHaveURL(/checkout-step-two.html/);
    await expect(page.getByText(backpack.name, { exact: true })).toBeVisible();

    await checkoutPage.finishCheckout();
    await expect(page).toHaveURL(/checkout-complete.html/);
    await expect(page.getByText('Thank you for your order!')).toBeVisible();
    await expect(inventoryPage.cartBadge).toHaveCount(0);
  });
});
