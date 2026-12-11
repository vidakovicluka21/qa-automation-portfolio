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
| [Sauce Demo](https://www.saucedemo.com/) | Sign-in, logout, inventory, cart, checkout, and login accessibility | Demo shop. Tests reset app state only in `complete-checkout.spec.ts`. |
| [JSONPlaceholder](https://jsonplaceholder.typicode.com/) | Post and user boundaries, JSON response contracts, and simulated post writes | Writes return simulated responses. |
| [httpbin](https://httpbin.org/) | Basic auth, bearer token, header echo, and a forced 403. | The tests assert individual endpoint responses. |
| In-memory SQLite | Filtering, aggregation, order insertion, and constraints | Each test seeds its own database and discards it on close. |
| Controlled HTML and loopback HTTP | Catalog recovery, keyboard and locator demos, and role and ownership checks | Browser routes or local HTML provide the pages. The access-control server runs in the Playwright workers that use it. |

## In-scope functionality

- Sauce Demo login success, wrong or missing password, locked-out user, empty credentials, logout, and the signed-out inventory redirect.
- Adding and removing products, cart badge counts, and persistence through an inventory-to-cart round trip.
- Price and name sorting in both directions, including verification that the product collection is preserved.
- Checkout with three customer rows, required-field errors, subtotal and tax-inclusive total arithmetic, and cart clearing.
- JSONPlaceholder post and user boundaries, JSON media types, and runtime checks of response fields and error bodies.
- POST, PUT, and DELETE response checks against JSONPlaceholder.
- httpbin basic auth and bearer token examples.
- Mocked document navigation plus catalog loading, failure, retry, and recovery.
- A complete SQLite left join, role and activity filtering, insert readback, and rejection of orphaned and negative-amount orders.
- Keyboard navigation and accessible names on both a local form and the Sauce Demo login. The public form also checks error alert semantics and post-submit focus.
- Four local admin-route checks plus same-role profile ownership checks.
- Optional response-time smokes, excluded from the default run.

## Out-of-scope functionality

- Tax-rate validation, cross-session cart retention, and protected paths beyond the inventory redirect scenario.
- Visual comparison, mobile device projects, and multi-user concurrency.
- Persistent CRUD, contract tests owned by a backend team, and production monitoring.
- A recurring axe gate, a full WCAG audit, and security scanning or penetration testing of third-party sites.
- Load, stress, and soak testing.
- The separate `qa-automation-learning` repository.

## Risk-based prioritization

The Capstone prioritizes session access, cart contents, checkout arithmetic, and cart clearing. Sorting is lower risk. [Capstone requirements](capstone-requirements.md)

Outside that matrix, login failures are included because every shop flow depends on authentication. Invalid post ids are included because clients need a predictable 404 rather than a 200 with a wrong body. Performance stays optional because a public host's latency is a poor default gate.

## Positive and negative testing

Positive paths reach inventory, cart, checkout complete, HTTP 200 or 201, and the local admin response `Access granted`.

Negative UI paths check specific error messages. Several also check that the URL stays on the login page or checkout step one. API negative paths check HTTP 401, 403, or 404. The empty-credentials case checks the username-required message with both fields blank.

## Boundary Value Analysis

JSONPlaceholder post IDs are sampled at `0`, `1`, `2`, `99`, `100`, and `101`, with valid samples `3`, `10` and a distant missing ID `999999`. User IDs are sampled at `0`, `1`, `10`, and `11` to cover both valid endpoints and their adjacent missing IDs.

The checkout spec reads two finite, positive cart prices. It compares their sum with the overview subtotal and adds the displayed tax to verify the order total, both to two decimal places.

## Equivalence Partitioning

| Partition | Samples in the suite | Expected result |
|---|---|---|
| Valid post id (1–100) | 1, 2, 3, 10, 99, 100 | HTTP 200 and the same id |
| Invalid post id | 0, 101, 999999 | HTTP 404 and `{}` |
| User ID at a valid edge | 1, 10 | HTTP 200 and a matching JSON user |
| User ID outside the range | 0, 11 | HTTP 404 and `{}` |
| Valid Sauce Demo user | `standard_user` / `secret_sauce` | Inventory URL |
| Unknown password | `standard_user` / `wrong_password` | Credential mismatch error |
| Locked account | `locked_out_user` / `secret_sauce` | Locked-out error |
| Missing login input | Submit with empty fields | Username-required error |
| Missing password for a valid user | `standard_user` / empty password | Password-required error |
| Local admin route | Admin token, user token, missing or unknown token | HTTP 200, 403, or 401 respectively |
| Local profile route | Owner token, different user's token | HTTP 200 with profile ID, or 403 |

## Regression testing

The default regression is `npm test` on all three projects. `npx playwright test --list --reporter=list` discovers 210 executions in 30 files, with 70 scenarios per project. Two additional files contain three optional `@performance` scenarios.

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
- Sauce Demo accessibility checks sample the login form. Local role and ownership scenarios verify the loopback server's rules.
- Performance thresholds can fail on a slow network even when the API returns 200.
- Repeating browser-independent tests on three projects lengthens CI without adding browser coverage for those specs.

## Related source files

- [playwright.config.ts](../playwright.config.ts)
- [Capstone requirements](capstone-requirements.md)
- [CI/CD](ci-cd.md)
