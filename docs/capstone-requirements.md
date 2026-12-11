# Capstone QA Project — Requirements

## Project scope

Validate core e-commerce functionality in Sauce Demo, focusing on cart management, product sorting, and checkout accuracy.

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

## Requirements Traceability Matrix

| Requirement | Test case | Automated test | Status |
|---|---|---|---|
| REQ-01 | TC-001 | [Multi-item cart](../tests/ui/cart/multi-item-cart.spec.ts) | Automated |
| REQ-02 | TC-001 | [Multi-item cart](../tests/ui/cart/multi-item-cart.spec.ts) | Automated |
| REQ-03 | TC-001 | [Multi-item cart](../tests/ui/cart/multi-item-cart.spec.ts) | Automated |
| REQ-04 | TC-002 | [Price sorting](../tests/ui/inventory/product-sorting.spec.ts) | Automated |
| REQ-05 | TC-003 | [Checkout subtotal](../tests/ui/checkout/checkout-price-validation.spec.ts) | Automated |
| REQ-06 | TC-003 | [Checkout subtotal](../tests/ui/checkout/checkout-price-validation.spec.ts) | Automated |

Pass or fail for a given run is recorded in the execution snapshot below. The matrix status means the requirement has an automated scenario. It does not mean every future run has passed.

### Mapping notes

Checked against the specs on 11 December 2026:

- TC-001 is one scenario. It adds Sauce Labs Backpack and Sauce Labs Bike Light, expects badge text `1` then `2`, removes the backpack, expects the backpack row to be gone, and expects the bike light and badge text `1` to remain. That covers REQ-01, REQ-02, and REQ-03 together. The spec comment cites those three requirement ids.
- TC-002 is two scenarios in one file: price ascending (`lohi`) and price descending (`hilo`). Each expects six finite prices in that order. The traceability comment sits on the ascending test. Both tests implement REQ-04.
- TC-003 is one scenario. It reads the two cart prices, compares their sum with the checkout item subtotal, finishes the order, and expects the cart badge to be absent. That covers REQ-05 and REQ-06. The spec comment cites both requirement ids.
- Other checkout, cart, and login specs are additional coverage. They are not rows in this matrix. They are listed in [UI testing](ui-testing.md).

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

Capstone scenarios are part of those 168 executions. Each of TC-001, the two TC-002 sorts, and TC-003 ran on Chromium, Firefox, and WebKit in that default suite.

The investigation notes report a final local regression of 168/168. The [checkout case study](case-studies/webkit-checkout-debugging.md) records the WebKit experiments and the UI regression results.

## Scope limitations

This project is an educational QA automation exercise against a public demo application. Requirements are defined for demonstration purposes and are not official product specifications.

REQ-05 checks the item subtotal label, not tax and not the order total. REQ-04 checks the order of the prices on the page. It does not compare the price multiset with a copy taken before sorting.

## Related documents

- [UI testing](ui-testing.md)
- [Test strategy](test-strategy.md)
- [Case study: WebKit checkout debugging](case-studies/webkit-checkout-debugging.md)
