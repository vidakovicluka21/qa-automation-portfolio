# Network mocking

## Objective

Use Playwright routing to check direct navigation failures and how a controlled catalog page recovers from failed data requests.

## Scope

Two browser-based specs run on Chromium, Firefox, and WebKit. The original navigation examples intercept a JSONPlaceholder document URL. The catalog exercise serves the fixture and its data through Playwright routes at `https://catalog.test`.

## Test approach

`page.route` is registered before `page.goto`. The first test fulfills JSON `{ "error": "Internal Server Error" }` with status 500. The second test calls `route.abort()`.

The catalog fetches `/api/products` on load. The test holds the first response until it observes the loading state and then fulfills a 500 or aborts the request. Clicking Retry sends a second request, which the route fulfills with a product.

## Test coverage

| Scenario | Expected behavior | Implementation |
|---|---|---|
| Mocked HTTP 500 | `goto` response status is 500, and the text `Internal Server Error` is visible | [api-mocking.spec.ts](../tests/api/api-mocking.spec.ts) |
| Aborted request | `page.goto(...)` rejects | [api-mocking.spec.ts](../tests/api/api-mocking.spec.ts) |
| Catalog data returns HTTP 500 | Loading appears before the server error. Retry renders the product and clears the error. | [catalog-recovery.spec.ts](../tests/api/catalog-recovery.spec.ts) |
| Catalog data request is aborted | Loading appears before the connection error. Retry renders the product and clears the error. | [catalog-recovery.spec.ts](../tests/api/catalog-recovery.spec.ts) |

## Design decisions

- The URL is absolute, so the mock does not depend on `UI_BASE_URL` or `API_BASE_URL`.
- The route pattern is `**/posts/1`, which matches that navigation.
- Abort is asserted with `rejects.toThrow()`. The spec does not assert a specific error message, because the browser error text is not the contract under test.
- The catalog route gate controls when loading ends. Both recovery cases count two requests and check that the list is empty until a successful response.

## Implementation examples

```ts
await page.route('**/posts/1', async (route) => {
  await route.fulfill({
    status: 500,
    contentType: 'application/json',
    body: JSON.stringify({ error: 'Internal Server Error' }),
  });
});

const response = await page.goto('https://jsonplaceholder.typicode.com/posts/1');
expect(response?.status()).toBe(500);
```

## Execution commands

```bash
npx playwright test tests/api/api-mocking.spec.ts tests/api/catalog-recovery.spec.ts
```

## Limitations

- The catalog exercise uses a self-contained HTML fixture. Sauce Demo's network error behavior is outside scope.
- The retry cases cover one failed request followed by a success. Automatic retries and repeated failures are outside scope.

## Related source files

- [tests/api/api-mocking.spec.ts](../tests/api/api-mocking.spec.ts)
- [tests/api/catalog-recovery.spec.ts](../tests/api/catalog-recovery.spec.ts)
- [tests/fixtures-demos/catalog.html](../tests/fixtures-demos/catalog.html)
- [API testing](api-testing.md)
