# Architecture

## Objective

Describe the test architecture that is in the repository today: how configuration, browser projects, page objects, the API client, fixtures, data, and local demos fit together.

## Scope

The layout below matches the current tree. It does not describe planned project splits or fixtures that are not in the code.

```text
api/PostsApi.ts
fixtures/api-fixtures.ts
pages/LoginPage.ts
pages/InventoryPage.ts
pages/CartPage.ts
pages/CheckoutPage.ts
test-data/postData.ts
types/Post.ts
types/User.ts
utils/performance.ts
playwright.config.ts
.env.example
tests/
  ui/login|cart|checkout|inventory|accessibility
  api/
  database/
  fixtures-demos/
  reliability-demos/
```

## Test approach

`playwright.config.ts` loads `.env.dev` or `.env.staging` based on `TEST_ENV` (default `dev`). Both `UI_BASE_URL` and `API_BASE_URL` must be set or configuration throws. The browser `baseURL` is `UI_BASE_URL`. API specs do not use that browser base URL for JSONPlaceholder calls. `fixtures/api-fixtures.ts` replaces the `request` fixture with a context whose `baseURL` is `API_BASE_URL`, then disposes it.

Every project points at `./tests`. There is one test directory and three projects.

## Design decisions

### Page Object Model

UI page objects wrap Sauce Demo locators and a small set of actions.

- `LoginPage` opens `/` and submits username and password. It exposes the error locator.
- `InventoryPage` adds products, reads the cart badge, sorts by the `lohi` and `hilo` option values, reads prices, opens the cart, and resets app state from the menu.
- `CartPage` finds a cart row by product name, reads a row price, removes a product, and starts checkout.
- `CheckoutPage` fills the customer form, continues, finishes, and parses the item subtotal label.

`InventoryPage` still has both `addBackpackToCart()` and `addProductToCart(productId)`. `CartPage` still has both backpack-specific and generic remove methods. Callers of the specific methods are still in the suite.

Some UI specs do not use page objects. Positive login, locked-out login, empty credentials, and negative checkout call locators from the test. That is the current split, not an unfinished migration hidden in the docs.

### API client layer

`PostsApi` takes a Playwright `APIRequestContext` and calls:

- `GET /posts/:id`
- `POST /posts`
- `PUT /posts/:id` with the id merged into the body
- `DELETE /posts/:id`

It returns `APIResponse`. Status and body assertions stay in the specs. There is no PATCH method on the client. The invalid PATCH spec uses `request` directly.

### Custom fixtures

`fixtures/api-fixtures.ts` is test-scoped. Each test gets its own API context and a `postsApi` instance. The fixture is not worker-scoped.

`tests/fixtures-demos/fixture-order.spec.ts` defines a separate local `test` extension. `order` depends on `customer`. Both values are plain objects created in the fixture. Nothing is written to a database. Console lines mark setup and teardown.

Login and other UI specs import `test` from `@playwright/test`. They do not receive an authenticated page fixture. Each of those tests signs in itself, or does not sign in.

### Test data

`test-data/postData.ts` exports one `NewPostPayload` used by the POST spec. The PUT payload is declared in `tests/api/api-crud.spec.ts`. Checkout names and Sauce Demo usernames are inline in the UI specs. Public demo credentials are test data. They are the accounts Sauce Demo prints on its login page, httpbin's demo auth URLs, and tokens defined in the local access-control spec.

### TypeScript types

`types/Post.ts` defines `Post` and `NewPostPayload` (`Post` without `id`). `types/User.ts` defines `id`, `name`, `username`, and `email`.

A `as Post` or `as User` cast checks nothing at runtime. Specs that need a runtime shape check use `expect(responseBody).toMatchObject(...)`. The user schema spec checks `address` and `company` even though those fields are not on the `User` interface. The interface is a partial model of the JSONPlaceholder user resource.

### Environment configuration

| Variable | Role |
|---|---|
| `TEST_ENV` | `dev` or `staging`. Anything else throws. |
| `UI_BASE_URL` | Playwright `use.baseURL` for browser navigation. |
| `API_BASE_URL` | Base URL for the API `request` fixture. |
| `PLAYWRIGHT_INCLUDE_PERFORMANCE` | Set to `1` to stop excluding `@performance`. |

`dotenv` loads `.env.${TEST_ENV}` with `override: true`. `.env` and `.env.*` are gitignored except `.env.example`. httpbin URLs in the auth specs are absolute and do not use `API_BASE_URL`. The network-mocking specs navigate to an absolute JSONPlaceholder URL with `page.goto`.

### Test isolation

`fullyParallel` is true. Playwright's default is a new browser context per test. Local retries are 0. CI retries are 2 and CI workers are 1. `forbidOnly` is on in CI.

The SQLite spec opens `:memory:` inside the test and closes it in `finally`. With `fullyParallel` enabled, access-control tests can run in separate workers. Each worker running that spec starts its own server on `127.0.0.1` with an OS-assigned port in `beforeAll` and closes it in `afterAll`. The checkout spec in `pom-checkout.spec.ts` resets Sauce Demo app state in `afterEach`.

The locator demo's second test expects `about:blank` and no email field, which shows that the previous test's `setContent` document is not reused.

### Browser projects

| Project | Device descriptor |
|---|---|
| `chromium` | Desktop Chrome |
| `firefox` | Desktop Firefox |
| `webkit` | Desktop Safari |

There is no separate API or database project. A default run executes API, database, and local demo specs on each browser project. The performance tag is removed from that run unless `PLAYWRIGHT_INCLUDE_PERFORMANCE=1`.

### Shared utilities

`utils/performance.ts` measures sequential GET timings, optionally sends one warm-up GET, requires HTTP 200, and computes average, min, max, and a P95 index of `ceil(0.95 * n) - 1`. Only the `@performance` specs call it.

## Architecture diagram

```mermaid
flowchart TB
  envFile[".env.dev or .env.staging"]
  pwConfig["playwright.config.ts"]
  envFile --> pwConfig

  chromium[chromium]
  firefox[firefox]
  webkit[webkit]
  pwConfig --> chromium
  pwConfig --> firefox
  pwConfig --> webkit

  uiTests["UI specs"]
  apiTests["API specs"]
  dbTests["SQLite spec"]
  localDemos["Local HTML, fixture, and RBAC demos"]

  chromium --> uiTests
  firefox --> uiTests
  webkit --> uiTests
  chromium --> apiTests
  firefox --> apiTests
  webkit --> apiTests
  chromium --> dbTests
  firefox --> dbTests
  webkit --> dbTests
  chromium --> localDemos
  firefox --> localDemos
  webkit --> localDemos

  pages["pages/*"]
  sauce["Sauce Demo"]
  uiTests --> pages
  uiTests --> sauce

  apiFixtures["fixtures/api-fixtures.ts"]
  postsApi["api/PostsApi.ts"]
  apiTests --> apiFixtures
  apiFixtures --> postsApi
  postsApi --> jsonPlaceholder["JSONPlaceholder"]
  apiTests --> httpbin["httpbin"]

  dbTests --> sqlite["node:sqlite :memory:"]
  localDemos --> localTarget["setContent or 127.0.0.1"]
```

`@performance` specs are filtered out before these projects run, unless the include flag is set. `npm run test:performance` runs them on Chromium only.

## Limitations

- Page objects are not used by every UI spec.
- API and database tests are repeated on three browser projects.
- There is no shared authenticated UI fixture.
- Test data for users and checkout is not centralized.
- Type casts are not runtime validators.

## Related source files

- [playwright.config.ts](../playwright.config.ts)
- [.env.example](../.env.example)
- [fixtures/api-fixtures.ts](../fixtures/api-fixtures.ts)
- [api/PostsApi.ts](../api/PostsApi.ts)
- [pages/LoginPage.ts](../pages/LoginPage.ts)
- [pages/InventoryPage.ts](../pages/InventoryPage.ts)
- [pages/CartPage.ts](../pages/CartPage.ts)
- [pages/CheckoutPage.ts](../pages/CheckoutPage.ts)
- [test-data/postData.ts](../test-data/postData.ts)
- [types/Post.ts](../types/Post.ts)
- [types/User.ts](../types/User.ts)
- [utils/performance.ts](../utils/performance.ts)
