import { test, expect } from '../../../fixtures/ui-fixtures';
import { checkoutCustomers, products } from '../../../test-data/sauceDemoData';

const { backpack } = products;

for (const { firstName, lastName, postalCode } of checkoutCustomers) {
  test(`Checkout completes for ${firstName} ${lastName}`, async ({
    page, authenticatedInventory: inventoryPage, cartPage, checkoutPage,
  }) => {
    await inventoryPage.addProductToCart(backpack.id);
    await expect(inventoryPage.cartBadge).toHaveText('1');

    await inventoryPage.openCart();
    await expect(page).toHaveURL(/cart.html/);
    await expect(page.getByText(backpack.name, { exact: true })).toBeVisible();

    await cartPage.checkout();
    await expect(page).toHaveURL(/checkout-step-one.html/);

    await checkoutPage.fillForm(firstName, lastName, postalCode);
    await expect(checkoutPage.firstName).toHaveValue(firstName);
    await expect(checkoutPage.lastName).toHaveValue(lastName);
    await expect(checkoutPage.postalCode).toHaveValue(postalCode);
    await checkoutPage.continueCheckout();
    await expect(page).toHaveURL(/checkout-step-two.html/);
    await expect(page.getByText(backpack.name, { exact: true })).toBeVisible();

    await checkoutPage.finishCheckout();
    await expect(page).toHaveURL(/checkout-complete.html/);
    await expect(page.getByText('Thank you for your order!')).toBeVisible();
  });
}
