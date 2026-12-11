# Network mocking

## Objective

Show Playwright `page.route` fulfilling an HTTP 500 and aborting a navigation.

## Scope

One spec, two scenarios. Both intercept `**/posts/1` and then navigate to `https://jsonplaceholder.typicode.com/posts/1`.

These tests use the `page` fixture from `@playwright/test`, not the API request fixture. They run on Chromium, Firefox, and WebKit with the rest of the default suite.

They do not exercise a frontend the portfolio owns. The browser shows the fulfilled body, or the navigation throws when the route is aborted.

## Test approach

`page.route` is registered before `page.goto`. The first test fulfills JSON `{ "error": "Internal Server Error" }` with status 500. The second test calls `route.abort()`.

No application loading state, retry button, or recovery path exists in this spec.

## Test coverage

| Scenario | Expected behavior | Implementation |
|---|---|---|
| Mocked HTTP 500 | `goto` response status is 500, and the text `Internal Server Error` is visible | [api-mocking.spec.ts](../tests/api/api-mocking.spec.ts) |
| Aborted request | `page.goto(...)` rejects | [api-mocking.spec.ts](../tests/api/api-mocking.spec.ts) |

The visible text comes from the JSON body rendered as the document. It is not an assertion against a Sauce Demo or other product error component.

## Design decisions

- The URL is absolute, so the mock does not depend on `UI_BASE_URL` or `API_BASE_URL`.
- The route pattern is `**/posts/1`, which matches that navigation.
- Abort is asserted with `rejects.toThrow()`. The spec does not assert a specific error message, because the browser error text is not the contract under test.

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
npx playwright test tests/api/api-mocking.spec.ts --project=chromium
npx playwright test tests/api/api-mocking.spec.ts
```

## Limitations

- There is no loading-state check.
- There is no retry or recovery scenario.
- A mocked response and an application handling that response are different tests. This file only does the first.
- The aborted-request assertion accepts any thrown error.

## Related source files

- [tests/api/api-mocking.spec.ts](../tests/api/api-mocking.spec.ts)
- [API testing](api-testing.md)
