# Capstone QA Project — Requirements

## Project scope

Validate core e-commerce functionality in Sauce Demo, including session entry and exit, cart management, product sorting, and checkout accuracy.

These requirements were written for this educational exercise. They are not official Sauce Demo specifications.

## Functional requirements

| ID | Requirement | Risk |
|---|---|---|
| REQ-01 | Users can add multiple distinct products to the cart. | High |
| REQ-02 | The cart badge displays the correct number of products. | Medium |
| REQ-03 | Users can remove individual products without affecting remaining items. | Medium |
| REQ-04 | Products can be sorted by price in ascending and descending order. | Low |
| REQ-05 | The checkout item subtotal equals the sum of selected product prices. | High |
| REQ-06 | The cart is cleared after successful checkout. | High |
| REQ-07 | Logout returns a signed-in user to login and ends access to inventory in that browser session. | High |
| REQ-08 | Opening inventory while signed out returns the visitor to login with a sign-in message. | High |
| REQ-09 | The cart retains selected products when the shopper returns to inventory and reopens it. | Medium |
| REQ-10 | The checkout order total equals the item subtotal plus the displayed tax. | High |
| REQ-11 | Products can be sorted by name from A to Z and Z to A. | Low |
| REQ-12 | A valid username with an empty password is rejected with a password-required message. | Medium |

## Requirements Traceability Matrix

| Requirement | Test case | Automated test | Status |
|---|---|---|---|
| REQ-01 | TC-001 | [Multi-item cart](../tests/ui/cart/multi-item-cart.spec.ts) | Automated |
| REQ-02 | TC-001 | [Multi-item cart](../tests/ui/cart/multi-item-cart.spec.ts) | Automated |
| REQ-03 | TC-001 | [Multi-item cart](../tests/ui/cart/multi-item-cart.spec.ts) | Automated |
| REQ-04 | TC-002 | [Price sorting](../tests/ui/inventory/product-sorting.spec.ts) | Automated |
| REQ-05 | TC-003 | [Checkout subtotal](../tests/ui/checkout/checkout-price-validation.spec.ts) | Automated |
| REQ-06 | TC-003 | [Checkout subtotal](../tests/ui/checkout/checkout-price-validation.spec.ts) | Automated |
| REQ-07 | TC-004 | [Logout](../tests/ui/login/session.spec.ts) | Automated |
| REQ-08 | TC-005 | [Signed-out inventory navigation](../tests/ui/login/session.spec.ts) | Automated |
| REQ-09 | TC-006 | [Cart persistence during navigation](../tests/ui/cart/cart-persistence.spec.ts) | Automated |
| REQ-10 | TC-003 | [Checkout total including tax](../tests/ui/checkout/checkout-price-validation.spec.ts) | Automated |
| REQ-11 | TC-007 | [Name sorting](../tests/ui/inventory/product-sorting.spec.ts) | Automated |
| REQ-12 | TC-008 | [Empty-password validation](../tests/ui/login/login-empty-credentials.spec.ts) | Automated |

The matrix shows which current requirements have automated scenarios. The snapshot records the earlier suite on `ecb0683`.

### Mapping notes

- TC-001 is one scenario. It adds Sauce Labs Backpack and Sauce Labs Bike Light, expects badge text `1` then `2`, removes the backpack, expects the backpack row to be gone, and expects the bike light and badge text `1` to remain. That covers REQ-01, REQ-02, and REQ-03 together. The spec comment cites those three requirement ids.
- TC-002 keeps both price directions and verifies that the six name-and-price pairs are preserved. TC-007 checks the same catalog sorted by name in both directions.
- TC-003 checks the item subtotal against the cart prices, adds the displayed tax to verify the order total, and checks that the cart clears after purchase.
- TC-004 checks logout and confirms that reopening inventory in the same context returns to login. TC-005 starts with a fresh signed-out context. TC-008 covers the empty-password error.
- TC-006 checks the same cart item before and after the round trip through inventory. [Additional UI coverage](ui-testing.md)

## Execution snapshot — 11 December 2026

The snapshot records the default regression on commit `ecb0683`.

| Field | Record |
|---|---|
| Workflow run | [48771781724](https://github.com/vidakovicluka21/qa-automation-portfolio/actions/runs/48771781724) (run 23) |
| Commit | [`ecb0683`](https://github.com/vidakovicluka21/qa-automation-portfolio/commit/ecb0683) on `main` |
| Playwright result | 168 passed, 0 failed |
| Playwright duration | 50.5 seconds |
| Actions step "Run Playwright tests" | 11:23:11Z to 11:24:02Z |
| Job conclusion | success |

The GitHub Actions API, checked while updating this page, shows job `test` for commit `ecb0683d2580f20d0c98cc65356c550b6002460a` completed with conclusion `success`. The 168 passed count and the 50.5 second Playwright duration are the recorded result for that run. A local `npx playwright test --list` on the same commit lists 168 tests, which matches that count. `@performance` is excluded from both the listing and the workflow command.

The original TC-001, the two TC-002 sorts, and TC-003 ran on Chromium, Firefox, and WebKit in that default suite.

The investigation notes report a final local regression of 168/168. The [checkout case study](case-studies/webkit-checkout-debugging.md) records the WebKit experiments and the UI regression results.

## Scope limitations

This project is an educational QA automation exercise against a public demo application. Requirements are defined for demonstration purposes and are not official product specifications.

REQ-10 checks the arithmetic using the displayed tax. Tax-rate calculation and jurisdiction rules are outside the exercise. REQ-09 checks navigation within one session.

## Related documents

- [UI testing](ui-testing.md)
- [Test strategy](test-strategy.md)
- [Case study: WebKit checkout debugging](case-studies/webkit-checkout-debugging.md)
