import { test, expect } from '@playwright/test';
import { LoginPage } from '../../../pages/LoginPage';
import { InventoryPage } from '../../../pages/InventoryPage';

// TC-002 — covers REQ-04
test('Products are sorted by price ascending', async ({ page }) => {
  const loginPage = new LoginPage(page);
  const inventoryPage = new InventoryPage(page);

  await loginPage.goto();
  await loginPage.login('standard_user', 'secret_sauce');
  await expect(page).toHaveURL(/inventory.html/);

  await inventoryPage.sortProductsByPrice('lohi');

  const actualPrices = await inventoryPage.getProductPrices();
  expect(actualPrices).toHaveLength(6);
  for (const price of actualPrices) {
    expect(Number.isFinite(price)).toBe(true);
  }

  const expectedPrices = [...actualPrices].sort((a, b) => a - b);
  expect(actualPrices).toEqual(expectedPrices);
});

test('Products are sorted by price descending', async ({ page }) => {
  const loginPage = new LoginPage(page);
  const inventoryPage = new InventoryPage(page);

  await loginPage.goto();
  await loginPage.login('standard_user', 'secret_sauce');
  await expect(page).toHaveURL(/inventory.html/);

  await inventoryPage.sortProductsByPrice('hilo');

  const actualPrices = await inventoryPage.getProductPrices();
  expect(actualPrices).toHaveLength(6);
  for (const price of actualPrices) {
    expect(Number.isFinite(price)).toBe(true);
  }

  const expectedPrices = [...actualPrices].sort((a, b) => b - a);
  expect(actualPrices).toEqual(expectedPrices);
});
