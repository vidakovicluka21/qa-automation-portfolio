# Case study: WebKit checkout debugging

The investigation focused on intermittent WebKit failures in the Sauce Demo checkout. The data-driven checkout sometimes stayed on step one when the test expected the overview. A negative checkout run reported `Error: First Name is required` when the test expected `Error: Last Name is required`. Both symptoms pointed to checking the first-name value before Continue.

## Recorded investigation results

The figures below come from the historical investigation notes and the recorded GitHub Actions run. They are separate from test discovery for this documentation update.

| Stage | Result | Observation |
|---|---|---|
| Initial UI regression | 55/57 passed | The investigation focused on the WebKit checkout failures. |
| Single-worker WebKit repeats | 14/15 passed | A failure still occurred with one worker. |
| Repeats after adding field-value assertions | 14/15 passed | The assertions checked the form values before Continue. |
| `pressSequentially` experiment | 24/30 passed | The first name sometimes contained only `J`. The experiment was reverted. |
| Explicit click before `fill` | 30/30 passed | Targeted WebKit executions of the data-driven checkout. |
| Subsequent UI regression | 56/57 passed | A negative checkout failure remained. |
| Negative checkout improvement | 30/30 passed | Targeted WebKit executions after adding the click where a first name was expected and checking field values. |
| Final UI regression | 57/57 passed | Across Chromium, Firefox, and WebKit. |
| Final local regression | 168/168 passed | Reported in the investigation notes. |
| GitHub Actions regression | 168/168 passed | Verified for commit `ecb0683`. [Workflow run 48771781724](https://github.com/vidakovicluka21/qa-automation-portfolio/actions/runs/48771781724) |

## Changes kept in the suite

`CheckoutPage.fillFirstName` clicks the first-name field before calling `fill`. The full form and the negative checkout tests for missing last name and missing postal code share this action. The data-driven and negative specs check all three field values with `toHaveValue` before Continue, including the field intentionally left blank in each negative case.

The targeted repeats passed after the explicit click was added. The exact cause of the intermittent input behavior remains unconfirmed.

During Phase 3 validation a WebKit execution of the missing-first-name case left the last name blank after `fill`. That case now clicks the last-name field before filling it and still checks all three field values before Continue.

## Related source files

- [pages/CheckoutPage.ts](../../pages/CheckoutPage.ts)
- [tests/ui/checkout/checkout-negative.spec.ts](../../tests/ui/checkout/checkout-negative.spec.ts)
- [tests/ui/checkout/checkout-customer-details.spec.ts](../../tests/ui/checkout/checkout-customer-details.spec.ts)
- [Capstone requirements](../capstone-requirements.md)
- [UI testing](../ui-testing.md)
- [Test reliability](../test-reliability.md)
