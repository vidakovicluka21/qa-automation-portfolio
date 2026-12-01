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

  async checkout() {
    await this.checkoutButton.click();
  }
}
