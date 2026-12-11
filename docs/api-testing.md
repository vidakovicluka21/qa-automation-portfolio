# API testing

## Objective

Check HTTP status, JSON media types, and runtime response fields for JSONPlaceholder posts and users, plus httpbin auth examples, using a typed client and a dedicated API request context.

## Scope

Specs in `tests/api` except:

- [security-rbac.spec.ts](../tests/api/security-rbac.spec.ts), documented in [Security testing](security-testing.md)
- [api-mocking.spec.ts](../tests/api/api-mocking.spec.ts) and [catalog-recovery.spec.ts](../tests/api/catalog-recovery.spec.ts), documented in [Network mocking](network-mocking.md)
- [api-performance.spec.ts](../tests/api/api-performance.spec.ts) and [api-users-performance.spec.ts](../tests/api/api-users-performance.spec.ts), documented in [Performance testing](performance-testing.md)

The POST, PUT, and DELETE specs assert the immediate simulated responses. The httpbin specs use public authentication and request echo endpoints. [JSONPlaceholder guide](https://jsonplaceholder.typicode.com/#guide)

## Test approach

API specs import `test` and `expect` from `fixtures/api-fixtures.ts`. That fixture creates a request context with `baseURL` set to `API_BASE_URL` and passes it to `PostsApi`.

httpbin calls use absolute URLs on the same `request` fixture, so they ignore `API_BASE_URL`.

Runtime checks are `response.status()`, `response.json()`, and Playwright `expect` matchers. A TypeScript cast such as `as Post` only satisfies the compiler.

## Test coverage

| Scenario | Expected behavior | Implementation |
|---|---|---|
| POST `/posts` with `newPostData` | 201, title, body, and `userId` echo the payload, positive numeric `id` | [api-crud.spec.ts](../tests/api/api-crud.spec.ts) |
| PUT `/posts/1` | 200, `id` 1, title, body, and `userId` echo the update payload | [api-crud.spec.ts](../tests/api/api-crud.spec.ts) |
| DELETE `/posts/1` | 200 and body `{}` | [api-crud.spec.ts](../tests/api/api-crud.spec.ts) |
| GET `/posts/1` through the `postsApi` fixture | 200, `id` 1, `userId` 1, title truthy, and body defined | [api-fixture.spec.ts](../tests/api/api-fixture.spec.ts) |
| GET `/posts/1` and read `API_BASE_URL` | Variable is defined, 200, `id` 1 | [api-env.spec.ts](../tests/api/api-env.spec.ts) |
| GET posts 3 and 10 | 200 and matching `id` | [api-data-driven.spec.ts](../tests/api/api-data-driven.spec.ts) |
| GET posts 1, 2, 99, and 100 | JSON 200, matching `id`, numeric `userId`, nonblank title and body | [api-data-driven.spec.ts](../tests/api/api-data-driven.spec.ts) |
| GET `/posts/1` shape | JSON 200 and object match for `id`, string title and body, numeric `userId` | [api-schema.spec.ts](../tests/api/api-schema.spec.ts) |
| GET users 1 and 10 | JSON 200, matching ID, nonblank identity, address and company fields, and email matching the sample format | [api-schema.spec.ts](../tests/api/api-schema.spec.ts) |
| GET missing posts 0, 101, and 999999 or users 0 and 11 | JSON 404 and body `{}` | [api-negative.spec.ts](../tests/api/api-negative.spec.ts) |
| PATCH `/invalid-endpoint` | JSON 404 and body `{}` | [api-negative.spec.ts](../tests/api/api-negative.spec.ts) |
| Basic auth with `admin` / `password123` | 200, `authenticated` true, `user` `admin` | [api-auth.spec.ts](../tests/api/api-auth.spec.ts) |
| Basic auth with the wrong password | 401 | [api-auth.spec.ts](../tests/api/api-auth.spec.ts) |
| Basic auth with no Authorization header | 401 | [api-auth.spec.ts](../tests/api/api-auth.spec.ts) |
| GET `https://httpbin.org/status/403` | 403 | [api-auth.spec.ts](../tests/api/api-auth.spec.ts) |
| GET `/headers` with `Bearer demo-token-123` | 200 and the echo of that Authorization value | [api-bearer.spec.ts](../tests/api/api-bearer.spec.ts) |
| GET `/bearer` with no token | 401 | [api-bearer.spec.ts](../tests/api/api-bearer.spec.ts) |
| GET `/bearer` with `Bearer demo-token-123` | 200, `authenticated` true, token echoed | [api-bearer.spec.ts](../tests/api/api-bearer.spec.ts) |

The custom fixture spec checks client wiring and response values for `/posts/1`. The environment spec checks a relative request against the configured base URL, the data-driven spec uses post 1 as a boundary sample, and the schema spec checks field types at runtime.

## Design decisions

- `NewPostPayload` is `Omit<Post, 'id'>`. `PostsApi.createPost` and `updatePost` accept that type. The PUT body adds `id` in the client.
- Schema tests use `toMatchObject` so a missing or wrong-typed field fails. The `as Post` and `as User` casts do not.
- `User` does not declare `address` or `company`. The user schema test still checks those JSONPlaceholder fields at runtime.
- httpbin basic-auth credentials are the username and password embedded in the demo URL. The bearer value `demo-token-123` is a sample token. The `/bearer` spec expects httpbin to echo that token. It is not an application login.
- The 403 test calls httpbin's status echo. The name in the spec describes the status under investigation. It is not evidence of a forbidden business operation.

## Implementation examples

The API fixture points `request` at `API_BASE_URL`:

```ts
const apiContext = await playwright.request.newContext({
  baseURL: process.env.API_BASE_URL,
});
await use(apiContext);
await apiContext.dispose();
```

A runtime shape check, separate from the TypeScript cast:

```ts
const responseBody = (await response.json()) as Post;

expect(responseBody).toMatchObject({
  id: 1,
  title: expect.any(String),
  body: expect.any(String),
  userId: expect.any(Number),
});
```

## Execution commands

```bash
npm run test:api
npx playwright test tests/api/api-crud.spec.ts tests/api/api-data-driven.spec.ts --project=chromium
```

`npm run test:api` uses Chromium and still excludes `@performance`. `npm test` runs the same API specs on all three browser projects.

## Limitations

- Persistence and invalid request-body handling are outside the write tests' scope.
- Media type assertions cover the selected GET samples and missing-resource responses. Other headers and write-response media types are outside scope.
- Public service outages or connectivity issues can cause these tests to fail.
- Running them on Firefox and WebKit does not add HTTP coverage. That scheduling is a current project-layout limitation.

## Related source files

- [api/PostsApi.ts](../api/PostsApi.ts)
- [fixtures/api-fixtures.ts](../fixtures/api-fixtures.ts)
- [test-data/postData.ts](../test-data/postData.ts)
- [types/Post.ts](../types/Post.ts)
- [types/User.ts](../types/User.ts)
- [Architecture](architecture.md)
