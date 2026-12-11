import { type Locator, type Page } from '@playwright/test';

export class CartPage {
  readonly page: Page;
  readonly checkoutButton: Locator;

  constructor(page: Page) {
    this.page = page;
    this.checkoutButton = page.locator('[data-test="checkout"]');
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

  async continueShopping() {
    await this.page.getByRole('button', { name: 'Continue Shopping' }).click();
  }
}
