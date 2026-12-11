import { test, expect } from '../../../fixtures/ui-fixtures';
import { defaultCustomer, products } from '../../../test-data/sauceDemoData';

const { firstName, lastName } = defaultCustomer;
const postalCode = '10000';

test.describe('Checkout validation', () => {
  test.beforeEach(async ({ page, authenticatedInventory: inventoryPage, cartPage }) => {
    await inventoryPage.addProductToCart(products.backpack.id);
    await expect(inventoryPage.cartBadge).toHaveText('1');

    await inventoryPage.openCart();
    await expect(page).toHaveURL(/cart.html/);

    await cartPage.checkout();
    await expect(page).toHaveURL(/checkout-step-one.html/);
  });

  test('First name is required', async ({ page, checkoutPage }) => {
    // Click the first field this scenario fills before entering text.
    await checkoutPage.lastName.click();
    await checkoutPage.lastName.fill(lastName);
    await checkoutPage.postalCode.fill(postalCode);

    await expect(checkoutPage.firstName).toHaveValue('');
    await expect(checkoutPage.lastName).toHaveValue(lastName);
    await expect(checkoutPage.postalCode).toHaveValue(postalCode);

    await checkoutPage.continueCheckout();

    await expect(page).toHaveURL(/checkout-step-one.html/);
    await expect(checkoutPage.errorMessage).toHaveText('Error: First Name is required');
  });

  test('Last name is required', async ({ checkoutPage }) => {
    await checkoutPage.fillFirstName(firstName);
    await checkoutPage.postalCode.fill(postalCode);

    await expect(checkoutPage.firstName).toHaveValue(firstName);
    await expect(checkoutPage.lastName).toHaveValue('');
    await expect(checkoutPage.postalCode).toHaveValue(postalCode);

    await checkoutPage.continueCheckout();

    await expect(checkoutPage.errorMessage).toHaveText('Error: Last Name is required');
  });

  test('Postal code is required', async ({ checkoutPage }) => {
    await checkoutPage.fillFirstName(firstName);
    await checkoutPage.lastName.fill(lastName);

    await expect(checkoutPage.firstName).toHaveValue(firstName);
    await expect(checkoutPage.lastName).toHaveValue(lastName);
    await expect(checkoutPage.postalCode).toHaveValue('');

    await checkoutPage.continueCheckout();

    await expect(checkoutPage.errorMessage).toHaveText('Error: Postal Code is required');
  });
});
