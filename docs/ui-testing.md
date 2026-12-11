# UI testing

## Objective

Check Sauce Demo login, cart, inventory sorting, and checkout with Playwright, including the Capstone scenarios.

## Scope

The functional scenarios below cover the storefront. The separate accessibility specs exercise the Sauce Demo login and a local form. [Accessibility testing](accessibility-testing.md)

The application under test is [Sauce Demo](https://www.saucedemo.com/). `UI_BASE_URL` is the Playwright `baseURL`. Navigation uses `/` and then asserts the resulting path.

Sauce Demo's standard and locked-out users are public demo accounts printed on the login page. They are test data, not production secrets.

## Test approach

`ui-fixtures.ts` provides test-scoped page objects. Cart, inventory, and checkout specs request `authenticatedInventory` to sign in and check the inventory URL before running the scenario. Login specs start with a fresh page and use `LoginPage` to submit their own inputs.

Assertions stay in the spec: URL, badge text, row visibility, field values, error text, price order, and subtotal. Page objects perform navigation and reads.

`complete-checkout.spec.ts` resets app state in `afterEach` and expects the cart badge to be absent. Each UI test runs in a fresh browser context.

## Test coverage

| Scenario | Expected behavior | Implementation |
|---|---|---|
| Valid login through `LoginPage` | URL matches `inventory.html` | [login.spec.ts](../tests/ui/login/login.spec.ts) |
| Wrong password | Visible error `Epic sadface: Username and password do not match any user in this service`, URL stays `/` | [login-failed.spec.ts](../tests/ui/login/login-failed.spec.ts) |
| Locked-out user | Visible error `Epic sadface: Sorry, this user has been locked out.`, URL stays `/` | [login-locked-out.spec.ts](../tests/ui/login/login-locked-out.spec.ts) |
| Empty username and password | Visible error `Epic sadface: Username is required`, URL stays `/` | [login-empty-credentials.spec.ts](../tests/ui/login/login-empty-credentials.spec.ts) |
| TC-008. Valid username, empty password | Visible error `Epic sadface: Password is required`, URL stays `/` | [login-empty-credentials.spec.ts](../tests/ui/login/login-empty-credentials.spec.ts) |
| TC-004. Logout from inventory | Login form is visible at `/`. Opening inventory again in the same context redirects to login. | [session.spec.ts](../tests/ui/login/session.spec.ts) |
| TC-005. Open inventory while signed out | Redirect to `/` and show the inventory sign-in error | [session.spec.ts](../tests/ui/login/session.spec.ts) |
| TC-001. Add backpack and bike light, then remove the backpack | Badge `1`, then `2`; both rows visible; backpack row count 0; bike light still visible; badge `1` | [multi-item-cart.spec.ts](../tests/ui/cart/multi-item-cart.spec.ts) |
| Add backpack only | Badge `1`, cart URL, backpack name visible | [add-to-cart.spec.ts](../tests/ui/cart/add-to-cart.spec.ts) |
| Remove backpack | Badge absent and backpack row count 0 | [remove-from-cart.spec.ts](../tests/ui/cart/remove-from-cart.spec.ts) |
| TC-006. Return from cart to inventory and reopen cart | The backpack and badge `1` remain | [cart-persistence.spec.ts](../tests/ui/cart/cart-persistence.spec.ts) |
| TC-002. Sort prices in both directions | Six finite prices in the selected order, with all original name-and-price pairs retained | [product-sorting.spec.ts](../tests/ui/inventory/product-sorting.spec.ts) |
| TC-007. Sort names A to Z and Z to A | The original products appear in the selected name order | [product-sorting.spec.ts](../tests/ui/inventory/product-sorting.spec.ts) |
| Checkout John Doe, Jane Smith, and Jim Beam | Field values match the row, overview shows the backpack, complete page shows `Thank you for your order!` | [checkout-customer-details.spec.ts](../tests/ui/checkout/checkout-customer-details.spec.ts) |
| Checkout one backpack and reset app state | Complete page thank-you text, badge absent, and `afterEach` still sees no badge after reset | [complete-checkout.spec.ts](../tests/ui/checkout/complete-checkout.spec.ts) |
| TC-003. Subtotal, tax-inclusive total, and cart clearing | Subtotal matches the two cart prices, order total includes displayed tax, and completed checkout shows the thank-you text with an empty badge | [checkout-price-validation.spec.ts](../tests/ui/checkout/checkout-price-validation.spec.ts) |
| Continue with first name empty | Field values are empty, `Doe`, `10000`; error `Error: First Name is required`; still on step one | [checkout-negative.spec.ts](../tests/ui/checkout/checkout-negative.spec.ts) |
| Continue with last name empty | First name is clicked before fill; values are `John`, empty, `10000`; error `Error: Last Name is required` | [checkout-negative.spec.ts](../tests/ui/checkout/checkout-negative.spec.ts) |
| Continue with postal code empty | First name is clicked before fill; values are `John`, `Doe`, empty; error `Error: Postal Code is required` | [checkout-negative.spec.ts](../tests/ui/checkout/checkout-negative.spec.ts) |

## Design decisions

- Capstone prices are read from the cart at runtime. The spec does not hardcode `$29.99` and `$9.99`.
- `CheckoutPage` reads dollar amounts from the subtotal, tax, and total labels.
- `CheckoutPage.fillFirstName()` clicks the first-name field before `fill`. The full form and the negative tests that submit a first name share this action. [WebKit checkout case study](case-studies/webkit-checkout-debugging.md)
- Data-driven checkout asserts each field value before Continue, so a blank first name fails in the spec instead of only failing later as a validation error.
- Sorting captures product names and prices before applying the selection. Price sorting compares the price order separately from the product pairs so ties can keep either order.

## Implementation examples

The first-name action shared by checkout specs:

```ts
async fillFirstName(firstName: string) {
  await this.firstName.click();
  await this.firstName.fill(firstName);
}
```

TC-003 compares the subtotal and order total to two decimal places.

```ts
const expectedSubtotal = backpackPrice + bikeLightPrice;
const actualSubtotal = await checkoutPage.getSubtotal();
expect(actualSubtotal).toBeCloseTo(expectedSubtotal, 2);
expect(orderTotal).toBeCloseTo(expectedSubtotal + tax, 2);
```

## Execution commands

```bash
npm run test:ui
npx playwright test tests/ui --project=chromium
npx playwright test tests/ui
```

`npm run test:ui` is Chromium only. `npm test` runs these specs on Chromium, Firefox, and WebKit together with the rest of the default regression.

## Limitations

- The checkout test verifies the total using the displayed tax. Tax rates and rounding policy by jurisdiction are outside scope.
- Cart persistence is checked within one session.
- Sauce Demo availability and WebKit input behavior can fail a run. See the case study.

## Related source files

- [fixtures/ui-fixtures.ts](../fixtures/ui-fixtures.ts)
- [test-data/sauceDemoData.ts](../test-data/sauceDemoData.ts)
- [pages/LoginPage.ts](../pages/LoginPage.ts)
- [pages/InventoryPage.ts](../pages/InventoryPage.ts)
- [pages/CartPage.ts](../pages/CartPage.ts)
- [pages/CheckoutPage.ts](../pages/CheckoutPage.ts)
- [Capstone requirements](capstone-requirements.md)
- [Case study: WebKit checkout debugging](case-studies/webkit-checkout-debugging.md)
