import { type Locator, type Page } from '@playwright/test';

export class CheckoutPage {
  readonly firstName: Locator;
  readonly lastName: Locator;
  readonly postalCode: Locator;
  readonly continueButton: Locator;
  readonly finishButton: Locator;
  readonly itemTotal: Locator;
  readonly errorMessage: Locator;

  constructor(page: Page) {
    this.firstName = page.locator('[data-test="firstName"]');
    this.lastName = page.locator('[data-test="lastName"]');
    this.postalCode = page.locator('[data-test="postalCode"]');
    this.continueButton = page.locator('[data-test="continue"]');
    this.finishButton = page.locator('[data-test="finish"]');
    this.itemTotal = page.locator('[data-test="subtotal-label"]');
    this.errorMessage = page.locator('[data-test="error"]');
  }

  async fillFirstName(firstName: string) {
    // Click before filling to preserve the WebKit checkout workaround.
    await this.firstName.click();
    await this.firstName.fill(firstName);
  }

  async fillForm(firstName: string, lastName: string, postalCode: string) {
    await this.fillFirstName(firstName);
    await this.lastName.fill(lastName);
    await this.postalCode.fill(postalCode);
  }

  async continueCheckout() {
    await this.continueButton.click();
  }

  async finishCheckout() {
    await this.finishButton.click();
  }

  async getSubtotal(): Promise<number> {
    // Parse labels such as "Item total: $39.98" down to 39.98.
    const text = await this.itemTotal.innerText();
    return Number(text.replace(/[^0-9.]/g, ''));
  }
}
