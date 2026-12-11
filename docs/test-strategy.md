# Test strategy

## Objective

Record the testing objectives, scope, and risk choices behind this portfolio so a reader can see what the suite is meant to cover and what it deliberately does not claim.

## Testing objectives

- Show UI, API, data, accessibility, and access-control checks in one Playwright and TypeScript project.
- Keep assertions specific: URLs, visible text, field values, status codes, and response bodies.
- Separate educational demos from checks against Sauce Demo, JSONPlaceholder, and httpbin.
- Keep public latency thresholds out of the default CI regression.

## Applications and systems under test

| System | How it is used | Persistence |
|---|---|---|
| [Sauce Demo](https://www.saucedemo.com/) | Login, inventory, cart, checkout | Demo shop. Tests reset app state only in `pom-checkout.spec.ts`. |
| [JSONPlaceholder](https://jsonplaceholder.typicode.com/) | Posts and one user read. POST, PUT, and DELETE are called. | Writes are simulated. The suite does not read back a created post. |
| [httpbin](https://httpbin.org/) | Basic auth, bearer token, header echo, and a forced 403. | The tests assert individual endpoint responses. |
| In-memory SQLite | One SQL example. | Discarded when the connection closes. |
| Local HTML and a local HTTP server | Accessibility, locator, and access-control demos. | The HTML is loaded in a test browser context. The server runs in the Playwright workers that use it. |

## In-scope functionality

- Sauce Demo login success, wrong password, locked-out user, and empty credentials.
- Adding one product, adding two products, removing one product, and the cart badge.
- Price sort ascending and descending.
- Checkout with three customer rows, a single happy-path checkout, required-field errors, subtotal compared with cart prices, and an empty cart badge after purchase.
- JSONPlaceholder GET samples, including ids outside the 1–100 post range, plus response shape checks for one post and one user.
- POST, PUT, and DELETE response checks against JSONPlaceholder.
- httpbin basic auth and bearer token examples.
- One route fulfillment (HTTP 500) and one aborted navigation.
- One SQLite left join with counts and sums.
- Keyboard order and accessible names on a local form.
- Four local role checks: admin, regular user, missing token, invalid token.
- Optional response-time smokes, excluded from the default run.

## Out-of-scope functionality

- Logout, direct access to inventory while logged out, name sorting, tax total, and checkout total beyond the item subtotal.
- Visual comparison, mobile device projects, and multi-user concurrency.
- Persistent CRUD, contract tests owned by a backend team, and production monitoring.
- Axe scans, a full WCAG audit, and security scanning or penetration testing of third-party sites.
- Load, stress, and soak testing.
- The separate `qa-automation-learning` repository.

## Risk-based prioritization

The Capstone requirements rank cart contents, subtotal accuracy, and cart clearing as high. The badge count and single-item removal are medium. Price sorting is low. Those ranks are in [Capstone requirements](capstone-requirements.md).

Outside that matrix, login failures are included because every shop flow depends on authentication. Invalid post ids are included because clients need a predictable 404 rather than a 200 with a wrong body. Performance stays optional because a public host's latency is a poor default gate.

## Positive and negative testing

Positive paths reach inventory, cart, checkout complete, HTTP 200 or 201, and the local admin response `Access granted`.

Negative UI paths check specific error messages. Several also check that the URL stays on the login page or checkout step one. API negative paths check HTTP 401, 403, or 404. The empty-credentials case checks the username-required message with both fields blank.

## Boundary Value Analysis

JSONPlaceholder posts are treated as valid for ids 1 through 100. The data-driven spec calls the edges `0`, `1`, `100`, and `101`, plus nearby and mid-range samples `2`, `3`, `10`, and `99`. `api-negative.spec.ts` also calls `999999`. The suite does not call every integer in the range.

Sauce Demo prices are not fixed in the subtotal spec. The test reads the two cart prices, checks that each is finite and greater than 0, and compares their sum with the overview subtotal to two decimal places.

## Equivalence Partitioning

| Partition | Samples in the suite | Expected result |
|---|---|---|
| Valid post id (1–100) | 1, 2, 3, 10, 99, 100 | HTTP 200 and the same id |
| Invalid post id | 0, 101, 999999 | HTTP 404 and `{}` |
| Valid Sauce Demo user | `standard_user` / `secret_sauce` | Inventory URL |
| Unknown password | `standard_user` / `wrong_password` | Credential mismatch error |
| Locked account | `locked_out_user` / `secret_sauce` | Locked-out error |
| Missing login input | Submit with empty fields | Username-required error |
| Local admin token | `Bearer admin-token` | HTTP 200 |
| Local user token | `Bearer user-token` | HTTP 403 |
| Missing or unknown local token | No header, or `Bearer invalid-token` | HTTP 401 |

Ids 1 and 2 are requested in both data-driven loops. That overlap is current coverage, not two different contracts.

## Regression testing

The default regression is `npm test`: every spec under `tests/` except tests tagged `@performance`, on all three projects. `npx playwright test --list` on 11 December 2026 reported 168 tests in 27 files. That is 56 scenarios times three projects. Two more spec files hold the performance smokes.

CI runs that same default command. Retries in CI are 2. Local retries are 0.

## Cross-browser testing

Chromium, Firefox, and WebKit use the Desktop Chrome, Desktop Firefox, and Desktop Safari device descriptors. UI behavior is the reason for three browsers. API and database specs are still scheduled on all three because they live in the same test directory. A WebKit checkout failure mode is documented in the [checkout case study](case-studies/webkit-checkout-debugging.md).

## Environment dependencies

- Node.js 26.13.1 (verified) or a compatible Node.js release with built-in `node:sqlite` support.
- Playwright browser binaries from `npx playwright install`.
- `.env.dev` locally, or the variables exported by CI.
- Network access for Sauce Demo, JSONPlaceholder, and httpbin.
- No Docker database and no extra service account.

`playwright.config.ts` fails fast when `UI_BASE_URL` or `API_BASE_URL` is missing, or when `TEST_ENV` is not `dev` or `staging`.

## Entry and exit criteria

Entry for a local regression:

- Dependencies are installed.
- Browsers are installed.
- `.env.dev` defines both base URLs, unless the variables are already in the environment.
- The public hosts used by the selected specs are reachable.

Exit for the default regression:

- `npm test` finishes with no failed or flaky tests, and no `test.only`.
- CI attempts to upload the generated HTML report if the job is still active, including after test failures.

Exit does not require the performance smokes. Those stay optional because the thresholds depend on public latency.

## Known risks and limitations

- Public service outages and network errors can fail the checks that depend on those services.
- Checkout uses an explicit click before filling the first name based on the WebKit investigation. The exact cause remains unconfirmed.
- JSONPlaceholder write assertions cover simulated responses. Production request validation and persistence are outside their scope.
- The `/status/403` httpbin call does not prove that an application forbids a user.
- Accessibility and RBAC results do not transfer automatically to Sauce Demo.
- Performance thresholds can fail on a slow network even when the API returns 200.
- Repeating browser-independent tests on three projects lengthens CI without adding browser coverage for those specs.

## Related source files

- [playwright.config.ts](../playwright.config.ts)
- [Capstone requirements](capstone-requirements.md)
- [CI/CD](ci-cd.md)
