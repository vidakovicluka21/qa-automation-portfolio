import { type Locator, type Page } from '@playwright/test';

export class CartPage {
  readonly page: Page;
  readonly checkoutButton: Locator;
  readonly removeBackpackButton: Locator;
  readonly backpackItem: Locator;

  constructor(page: Page) {
    this.page = page;
    this.checkoutButton = page.locator('[data-test="checkout"]');
    this.removeBackpackButton = page.locator('[data-test="remove-sauce-labs-backpack"]');
    this.backpackItem = page.locator('.cart_item').filter({ hasText: 'Sauce Labs Backpack' });
  }

  async removeBackpackFromCart() {
    await this.removeBackpackButton.click();
  }

  async removeProductFromCart(productId: string) {
    await this.page.locator(`[data-test="remove-${productId}"]`).click();
  }

  getCartItem(productName: string): Locator {
    return this.page.locator('.cart_item').filter({ hasText: productName });
  }

  async getProductPrice(productName: string): Promise<number> {
    const priceText = await this.getCartItem(productName)
      .locator('[data-test="inventory-item-price"]')
      .innerText();
    return Number(priceText.replace('$', ''));
  }

  async checkout() {
    await this.checkoutButton.click();
  }
}
