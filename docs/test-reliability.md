# Test reliability

## Objective

Record the isolation and locator practices already used in the suite, and point to the WebKit checkout investigation.

## Scope

Reliability in this repository means:

- locators tied to role, label, or `data-test`
- Playwright auto-waiting assertions instead of sleeps
- a new context per test
- explicit field values before a checkout assertion that depends on those values
- CI retries only after a failure, with a trace on the first retry

The local locator spec is a demonstration. Sauce Demo specs are the application checks.

## Test approach

`playwright.config.ts` sets `fullyParallel: true`, local `retries: 0`, and CI `retries: 2`. `trace` is `on-first-retry`. Screenshot capture is left at the Playwright default (`off`). The reporter is HTML.

A search of the TypeScript sources shows no `waitForTimeout`.

The checkout workaround clicks the first-name field before `fill`. The data-driven and negative checkout specs also assert field values before Continue. [WebKit checkout case study](case-studies/webkit-checkout-debugging.md)

## Test coverage

| Scenario | Expected behavior | Implementation |
|---|---|---|
| Fill a local form by label and role | Email and password values match what was filled | [stable-locators.spec.ts](../tests/reliability-demos/stable-locators.spec.ts) |
| Next test starts clean | URL is `about:blank` and the email field count is 0 | [stable-locators.spec.ts](../tests/reliability-demos/stable-locators.spec.ts) |
| Fixture setup order | `order.customerId` is the customer id created by the dependency fixture | [fixture-order.spec.ts](../tests/fixtures-demos/fixture-order.spec.ts) |

Checkout field-value assertions that protect the validation and overview checks:

| Scenario | Expected behavior | Implementation |
|---|---|---|
| Data-driven checkout fields | First name, last name, and postal code match the data row before Continue | [checkout-customer-details.spec.ts](../tests/ui/checkout/checkout-customer-details.spec.ts) |
| Negative checkout fields | The empty field is empty and the filled fields match, before Continue | [checkout-negative.spec.ts](../tests/ui/checkout/checkout-negative.spec.ts) |

## Design decisions

- The isolation spec does not clear cookies itself. A fresh page is the assertion.
- The fixture demo logs setup and teardown. The assertions are on the object the dependent fixture received. No shared worker state is used.
- CI retries a failure up to 2 times. Local retries are 0, so a local failure is visible on the first attempt. Traces are collected on the first retry, not for every passing test.
- `complete-checkout.spec.ts` resets Sauce Demo app state in its own browser context after the test.

## Implementation examples

CI retry and trace settings:

```ts
retries: process.env.CI ? 2 : 0,
workers: process.env.CI ? 1 : undefined,
use: {
  baseURL: uiBaseURL,
  trace: 'on-first-retry',
},
```

## Execution commands

```bash
npx playwright test tests/reliability-demos tests/fixtures-demos --project=chromium
```

## Limitations

- The locator and fixture demos do not call Sauce Demo.
- Three browser projects still repeat tests that never open a page.
- CI retries are 2. A test that fails once and passes on retry is reported as flaky by Playwright, not deleted from the results.

## Related source files

- [playwright.config.ts](../playwright.config.ts)
- [tests/reliability-demos/stable-locators.spec.ts](../tests/reliability-demos/stable-locators.spec.ts)
- [tests/fixtures-demos/fixture-order.spec.ts](../tests/fixtures-demos/fixture-order.spec.ts)
- [pages/CheckoutPage.ts](../pages/CheckoutPage.ts)
- [Case study: WebKit checkout debugging](case-studies/webkit-checkout-debugging.md)
