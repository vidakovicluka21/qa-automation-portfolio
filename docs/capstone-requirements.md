# Capstone QA Project — Requirements

## Project scope

Validate core e-commerce functionality in Sauce Demo, focusing on cart management, product sorting, and checkout accuracy.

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
| REQ-01 | TC-001 | [Multi-item cart](../tests/ui/cart/multi-item-cart.spec.ts) | Passed (Chromium, Firefox, WebKit) |
| REQ-02 | TC-001 | [Multi-item cart](../tests/ui/cart/multi-item-cart.spec.ts) | Passed (Chromium, Firefox, WebKit) |
| REQ-03 | TC-001 | [Multi-item cart](../tests/ui/cart/multi-item-cart.spec.ts) | Passed (Chromium, Firefox, WebKit) |
| REQ-04 | TC-002 | [Price sorting](../tests/ui/inventory/product-sorting.spec.ts) | Passed (Chromium, Firefox, WebKit) |
| REQ-05 | TC-003 | [Checkout subtotal](../tests/ui/checkout/checkout-price-validation.spec.ts) | Passed (Chromium, Firefox, WebKit) |
| REQ-06 | TC-003 | [Checkout subtotal](../tests/ui/checkout/checkout-price-validation.spec.ts) | Passed (Chromium, Firefox, WebKit) |

## Execution status

All four Capstone scenarios passed across Chromium, Firefox, and WebKit (12 executions). An initial full UI regression recorded 56/57 passed, with a WebKit checkout validation failure outside the Capstone scenarios. After adding explicit focus and field-value checks, the targeted negative checkout suite passed 30/30 WebKit executions. After the code cleanup, the UI regression was reported as 57/57 passed across all three browser projects. The final local full-suite regression was reported as 168/168 passed. CI validation remains pending.

## Scope limitations

This project is an educational QA automation exercise against a public demo application. Requirements are defined for demonstration purposes and are not official product specifications.