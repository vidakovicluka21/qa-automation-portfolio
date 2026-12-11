# Architecture

## Objective

Describe the test architecture that is in the repository today: how configuration, browser projects, page objects, the API client, fixtures, data, and local demos fit together.

## Scope

The layout below matches the current tree. It does not describe planned project splits or fixtures that are not in the code.

```text
api/PostsApi.ts
fixtures/api-fixtures.ts
fixtures/ui-fixtures.ts
pages/LoginPage.ts
pages/InventoryPage.ts
pages/CartPage.ts
pages/CheckoutPage.ts
test-data/postData.ts
test-data/sauceDemoData.ts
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

All projects share `./tests` as the root and select files using project-specific matching.

## Design decisions

### Page Object Model

UI page objects wrap Sauce Demo locators and a small set of actions.

- `LoginPage` opens `/` and submits username and password. It exposes the error locator.
- `InventoryPage` adds products by ID, reads names and prices, sorts by price or name, and handles cart and menu actions.
- `CartPage` finds a cart row by name, reads a row price, removes a product by ID, and navigates to inventory or checkout.
- `CheckoutPage` fills the customer form, continues, finishes, and reads the subtotal, tax, and total. Its first-name action preserves the WebKit click-before-fill workaround and is shared by the full form and required-field scenarios.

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

`fixtures/ui-fixtures.ts` creates page objects on demand using Playwright's test-scoped `page`. Cart, sorting, and checkout specs request `authenticatedInventory`, which signs in as the standard demo user and checks the inventory URL before providing the page object. Login specs request only `loginPage` and submit credentials or empty fields within the test. The local accessibility demo uses Playwright's built-in fixtures directly.

### Test data

`test-data/postData.ts` exports one `NewPostPayload` used by the POST spec. The PUT payload is declared in `tests/api/api-crud.spec.ts`. `test-data/sauceDemoData.ts` contains typed public demo accounts, product IDs and names, and checkout customers. The credential variations unique to individual negative tests stay in their specs.

### TypeScript types

`types/Post.ts` defines `Post` and `NewPostPayload` (`Post` without `id`). `types/User.ts` defines `id`, `name`, `username`, and `email`.

The `as Post` and `as User` casts describe types to TypeScript. The schema specs use `expect(responseBody).toMatchObject(...)` to check response shapes at runtime. The user schema spec also checks `address` and `company`. The `User` interface models a subset of the JSONPlaceholder user resource.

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

The SQLite fixture opens and seeds `:memory:` per test and closes it in `finally`. With `fullyParallel` enabled, access-control tests can run in separate workers. Each worker running that spec starts its own server on `127.0.0.1` with an OS-assigned port in `beforeAll` and closes it in `afterAll`. The checkout spec in `complete-checkout.spec.ts` resets Sauce Demo app state in `afterEach`.

The catalog recovery spec fulfills both the HTML fixture and its data through routes scoped to the test page.

The locator demo's second test expects `about:blank` and no email field, which shows that the previous test's `setContent` document is not reused.

### Playwright projects

| Project | Coverage |
|---|---|
| `chromium` | UI, page isolation, and browser network interception on Desktop Chrome |
| `firefox` | Same browser scenarios on Desktop Firefox |
| `webkit` | Same browser scenarios on Desktop Safari |
| `api` | HTTP request tests, including the loopback access-control demo |
| `database` | In-memory SQLite |
| `fixtures` | Browser-independent fixture-order demo |

The browser projects include the two network specs under `tests/api`. The `api` project excludes those two files.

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

  uiTests["UI, page isolation, and browser network specs"]
  api[api]
  database[database]
  fixtures[fixtures]
  pwConfig --> api & database & fixtures

  chromium --> uiTests
  firefox --> uiTests
  webkit --> uiTests
  api --> apiTests["HTTP request specs"]
  database --> dbTests["SQLite spec"]
  fixtures --> fixtureDemo["Fixture-order demo"]

  uiFixtures["fixtures/ui-fixtures.ts"]
  pages["pages/*"]
  sauce["Sauce Demo"]
  uiTests --> uiFixtures --> pages
  uiTests --> sauce

  apiFixtures["fixtures/api-fixtures.ts"]
  postsApi["api/PostsApi.ts"]
  apiTests --> apiFixtures
  apiFixtures --> postsApi
  postsApi --> jsonPlaceholder["JSONPlaceholder"]
  apiTests --> httpbin["httpbin"]
  apiTests --> rbac["Loopback access-control demo"]

  dbTests --> sqlite["node:sqlite :memory:"]
  uiTests --> localTarget["Browser routes and local HTML"]
```

`npm run test:performance` enables the `@performance` tag and runs it once on the `api` project.

## Limitations

- Type casts are not runtime validators.

## Related source files

- [playwright.config.ts](../playwright.config.ts)
- [.env.example](../.env.example)
- [fixtures/api-fixtures.ts](../fixtures/api-fixtures.ts)
- [fixtures/ui-fixtures.ts](../fixtures/ui-fixtures.ts)
- [api/PostsApi.ts](../api/PostsApi.ts)
- [pages/LoginPage.ts](../pages/LoginPage.ts)
- [pages/InventoryPage.ts](../pages/InventoryPage.ts)
- [pages/CartPage.ts](../pages/CartPage.ts)
- [pages/CheckoutPage.ts](../pages/CheckoutPage.ts)
- [test-data/postData.ts](../test-data/postData.ts)
- [test-data/sauceDemoData.ts](../test-data/sauceDemoData.ts)
- [types/Post.ts](../types/Post.ts)
- [types/User.ts](../types/User.ts)
- [utils/performance.ts](../utils/performance.ts)
