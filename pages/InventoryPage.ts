import { type Locator, type Page } from '@playwright/test';

export class InventoryPage {
  readonly page: Page;
  readonly cartBadge: Locator;
  readonly cartLink: Locator;
  readonly menuButton: Locator;
  readonly resetAppStateLink: Locator;
  readonly closeMenuButton: Locator;
  readonly sortDropdown: Locator;
  readonly productItems: Locator;

  constructor(page: Page) {
    this.page = page;
    this.cartBadge = page.locator('[data-test="shopping-cart-badge"]');
    this.cartLink = page.locator('[data-test="shopping-cart-link"]');
    this.menuButton = page.getByRole('button', { name: 'Open Menu' });
    this.resetAppStateLink = page.locator('[data-test="reset-sidebar-link"]');
    this.closeMenuButton = page.locator('#react-burger-cross-btn');
    this.sortDropdown = page.locator('[data-test="product-sort-container"]');
    this.productItems = page.locator('[data-test="inventory-item"]');
  }

  async addProductToCart(productId: string) {
    await this.page.locator(`[data-test="add-to-cart-${productId}"]`).click();
  }

  async sortProducts(order: 'lohi' | 'hilo' | 'az' | 'za') {
    await this.sortDropdown.selectOption(order);
  }

  async getProducts() {
    const items = await this.productItems.all();
    return Promise.all(items.map(async (item) => ({
      name: await item.locator('[data-test="inventory-item-name"]').innerText(),
      price: Number((await item.locator('[data-test="inventory-item-price"]').innerText()).replace('$', '')),
    })));
  }

  async openCart() {
    await this.cartLink.click();
  }

  async logout() {
    await this.menuButton.click();
    await this.page.getByRole('button', { name: 'Logout', exact: true }).click();
  }

  async resetAppState() {
    await this.menuButton.click();
    await this.resetAppStateLink.click();
    await this.closeMenuButton.click();
  }
}
