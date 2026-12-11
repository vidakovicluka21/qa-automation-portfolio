# UI testing

## Objective

Check Sauce Demo login, cart, inventory sorting, and checkout with Playwright, including the Capstone scenarios.

## Scope

All specs under `tests/ui` except `tests/ui/accessibility`, which uses a local document and is described in [Accessibility testing](accessibility-testing.md).

The application under test is [Sauce Demo](https://www.saucedemo.com/). `UI_BASE_URL` is the Playwright `baseURL`. Navigation uses `/` and then asserts the resulting path.

Sauce Demo's standard and locked-out users are public demo accounts printed on the login page. They are test data, not production secrets.

## Test approach

Most cart, inventory, and checkout specs construct `LoginPage`, `InventoryPage`, `CartPage`, and `CheckoutPage` inside the test. Negative checkout, the direct login spec, the locked-out spec, and the empty-credentials spec use locators in the spec instead.

Assertions stay in the spec: URL, badge text, row visibility, field values, error text, price order, and subtotal. Page objects perform navigation and reads.

`pom-checkout.spec.ts` resets app state in `afterEach` and expects the cart badge to be absent. The other UI specs rely on a new browser context per test.

## Test coverage

| Scenario | Expected behavior | Implementation |
|---|---|---|
| Valid login, locators in the spec | URL matches `inventory.html` | [login.spec.ts](../tests/ui/login/login.spec.ts) |
| Valid login through `LoginPage` | URL matches `inventory.html` | [pom-login.spec.ts](../tests/ui/login/pom-login.spec.ts) |
| Wrong password | Visible error `Epic sadface: Username and password do not match any user in this service`, URL stays `/` | [login-failed.spec.ts](../tests/ui/login/login-failed.spec.ts) |
| Locked-out user | Visible error `Epic sadface: Sorry, this user has been locked out.`, URL stays `/` | [login-locked-out.spec.ts](../tests/ui/login/login-locked-out.spec.ts) |
| Empty username and password | Visible error `Epic sadface: Username is required`, URL stays `/` | [login-empty-credentials.spec.ts](../tests/ui/login/login-empty-credentials.spec.ts) |
| TC-001. Add backpack and bike light, then remove the backpack | Badge `1`, then `2`; both rows visible; backpack row count 0; bike light still visible; badge `1` | [multi-item-cart.spec.ts](../tests/ui/cart/multi-item-cart.spec.ts) |
| Add backpack only | Badge `1`, cart URL, backpack name visible | [pom-cart.spec.ts](../tests/ui/cart/pom-cart.spec.ts) |
| Remove backpack | Badge absent and backpack row count 0 | [pom-remove-cart.spec.ts](../tests/ui/cart/pom-remove-cart.spec.ts) |
| TC-002. Sort prices low to high | Six finite prices, equal to those prices sorted ascending | [product-sorting.spec.ts](../tests/ui/inventory/product-sorting.spec.ts) |
| TC-002. Sort prices high to low | Six finite prices, equal to those prices sorted descending | [product-sorting.spec.ts](../tests/ui/inventory/product-sorting.spec.ts) |
| Checkout John Doe, Jane Smith, and Jim Beam | Field values match the row, overview shows the backpack, complete page shows `Thank you for your order!` | [pom-checkout-data.spec.ts](../tests/ui/checkout/pom-checkout-data.spec.ts) |
| Checkout one backpack and reset app state | Complete page thank-you text, badge absent, and `afterEach` still sees no badge after reset | [pom-checkout.spec.ts](../tests/ui/checkout/pom-checkout.spec.ts) |
| TC-003. Subtotal and cart cleared | Both cart prices finite and greater than 0; overview subtotal compared with their sum to two decimal places; thank-you text; badge absent | [checkout-price-validation.spec.ts](../tests/ui/checkout/checkout-price-validation.spec.ts) |
| Continue with first name empty | Field values are empty, `Doe`, `10000`; error `Error: First Name is required`; still on step one | [checkout-negative.spec.ts](../tests/ui/checkout/checkout-negative.spec.ts) |
| Continue with last name empty | First name is clicked before fill; values are `John`, empty, `10000`; error `Error: Last Name is required` | [checkout-negative.spec.ts](../tests/ui/checkout/checkout-negative.spec.ts) |
| Continue with postal code empty | First name is clicked before fill; values are `John`, `Doe`, empty; error `Error: Postal Code is required` | [checkout-negative.spec.ts](../tests/ui/checkout/checkout-negative.spec.ts) |

The two valid-login specs both stop at the inventory URL. They are overlapping positive coverage, kept as separate examples of inline locators and a page object.

## Design decisions

- Capstone prices are read from the cart at runtime. The spec does not hardcode `$29.99` and `$9.99`.
- `CheckoutPage.getSubtotal()` strips non-numeric characters from a label such as `Item total: $39.98`.
- `CheckoutPage.fillForm()` clicks the first name field before `fill`. Negative checkout repeats that click in the two tests that must submit a first name. The [case study](case-studies/webkit-checkout-debugging.md) explains why.
- Data-driven checkout asserts each field value before Continue, so a blank first name fails in the spec instead of only failing later as a validation error.
- Sorting asserts the current price array, its length, and that every value is finite. It does not snapshot the product list before the sort.

## Implementation examples

Customer form fill used by the checkout specs:

```ts
await this.firstName.click();
await this.firstName.fill(firstName);
await this.lastName.fill(lastName);
await this.postalCode.fill(postalCode);
```

TC-003 compares the subtotal to two decimal places.

```ts
const expectedSubtotal = backpackPrice + bikeLightPrice;
const actualSubtotal = await checkoutPage.getSubtotal();
expect(actualSubtotal).toBeCloseTo(expectedSubtotal, 2);
```

## Execution commands

```bash
npm run test:ui
npx playwright test tests/ui --project=chromium
npx playwright test tests/ui
```

`npm run test:ui` is Chromium only. `npm test` runs these specs on Chromium, Firefox, and WebKit together with the rest of the default regression.

## Limitations

- Logout is not covered.
- Opening `inventory.html` without a session is not covered.
- Empty password with a non-empty username is not covered.
- Name sorting is not covered.
- Tax and the final total are not asserted. REQ-05 is the item subtotal only.
- Price sorting does not prove that sorting preserved the same products.
- Negative checkout does not use the page objects.
- Sauce Demo availability and WebKit input behavior can fail a run. See the case study.

## Related source files

- [pages/LoginPage.ts](../pages/LoginPage.ts)
- [pages/InventoryPage.ts](../pages/InventoryPage.ts)
- [pages/CartPage.ts](../pages/CartPage.ts)
- [pages/CheckoutPage.ts](../pages/CheckoutPage.ts)
- [Capstone requirements](capstone-requirements.md)
- [Case study: WebKit checkout debugging](case-studies/webkit-checkout-debugging.md)
