import { test, expect } from '../../../fixtures/ui-fixtures';

const inventorySignInError = "Epic sadface: You can only access '/inventory.html' when you are logged in.";

// TC-004 — covers REQ-07
test('Logging out ends the inventory session', async ({ page, authenticatedInventory, loginPage }) => {
  await authenticatedInventory.logout();

  await expect(page).toHaveURL('/');
  await expect(loginPage.loginButton).toBeVisible();
  await expect(authenticatedInventory.productItems).toHaveCount(0);

  await page.goto('/inventory.html');
  await expect(page).toHaveURL('/');
  await expect(loginPage.errorMessage).toHaveText(inventorySignInError);
});

// TC-005 — covers REQ-08
test('Signed-out visitor is sent to login from inventory', async ({ page, loginPage }) => {
  await page.goto('/inventory.html');

  await expect(page).toHaveURL('/');
  await expect(loginPage.loginButton).toBeVisible();
  await expect(loginPage.errorMessage).toHaveText(inventorySignInError);
});
