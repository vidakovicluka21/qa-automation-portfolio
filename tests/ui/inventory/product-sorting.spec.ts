import { test, expect } from '../../../fixtures/ui-fixtures';

const priceSorts = [
  { direction: 'ascending', option: 'lohi', compare: (a: number, b: number) => a - b },
  { direction: 'descending', option: 'hilo', compare: (a: number, b: number) => b - a },
] as const;

// TC-002 — covers REQ-04
for (const { direction, option, compare } of priceSorts) {
  test(`Products are sorted by price ${direction} without changing the catalog`, async ({
    authenticatedInventory: inventoryPage,
  }) => {
    await expect(inventoryPage.productItems).toHaveCount(6);
    const before = await inventoryPage.getProducts();

    await inventoryPage.sortProducts(option);
    const after = await inventoryPage.getProducts();

    const actualPrices = after.map(({ price }) => price);
    expect(actualPrices).toHaveLength(6);
    for (const price of actualPrices) {
      expect(Number.isFinite(price)).toBe(true);
    }

    const expectedPrices = before.map(({ price }) => price).sort(compare);
    expect(actualPrices).toEqual(expectedPrices);

    const byNameAndPrice = (a: typeof before[number], b: typeof before[number]) =>
      a.name.localeCompare(b.name) || a.price - b.price;
    expect([...after].sort(byNameAndPrice)).toEqual([...before].sort(byNameAndPrice));
  });
}

const nameSorts = [
  { direction: 'A to Z', option: 'az', compare: (a: string, b: string) => a.localeCompare(b) },
  { direction: 'Z to A', option: 'za', compare: (a: string, b: string) => b.localeCompare(a) },
] as const;

// TC-007 — covers REQ-11
for (const { direction, option, compare } of nameSorts) {
  test(`Products are sorted by name from ${direction}`, async ({ authenticatedInventory: inventoryPage }) => {
    await expect(inventoryPage.productItems).toHaveCount(6);
    const expected = (await inventoryPage.getProducts()).sort((a, b) => compare(a.name, b.name));

    await inventoryPage.sortProducts(option);

    expect(await inventoryPage.getProducts()).toEqual(expected);
  });
}
