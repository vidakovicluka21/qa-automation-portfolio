import { test, expect } from '../../../fixtures/ui-fixtures';

// TC-002 — covers REQ-04
test('Products are sorted by price ascending', async ({ authenticatedInventory: inventoryPage }) => {
  await inventoryPage.sortProductsByPrice('lohi');

  const actualPrices = await inventoryPage.getProductPrices();
  expect(actualPrices).toHaveLength(6);
  for (const price of actualPrices) {
    expect(Number.isFinite(price)).toBe(true);
  }

  const expectedPrices = [...actualPrices].sort((a, b) => a - b);
  expect(actualPrices).toEqual(expectedPrices);
});

test('Products are sorted by price descending', async ({ authenticatedInventory: inventoryPage }) => {
  await inventoryPage.sortProductsByPrice('hilo');

  const actualPrices = await inventoryPage.getProductPrices();
  expect(actualPrices).toHaveLength(6);
  for (const price of actualPrices) {
    expect(Number.isFinite(price)).toBe(true);
  }

  const expectedPrices = [...actualPrices].sort((a, b) => b - a);
  expect(actualPrices).toEqual(expectedPrices);
});
