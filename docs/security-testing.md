# Security testing

## Objective

Demonstrate role checks against a local HTTP server: an admin token is allowed, a normal user token is forbidden, and missing or unknown tokens are unauthorized.

## Scope

`tests/api/security-rbac.spec.ts` starts `node:http` on `127.0.0.1` with port 0. The only successful route is `GET /admin/users`. Any other method or path returns 404. The tests in this file only call `GET /admin/users`.

The server implements the demo authorization rules locally.

httpbin basic-auth and bearer examples are request-header checks against a public echo service. They are documented in [API testing](api-testing.md), not as application RBAC.

Tokens `admin-token` and `user-token` are literals in the spec. They are demo values for this local server.

## Test approach

Playwright enables `fullyParallel`, so tests in this file can run in separate worker processes. Each worker running the spec starts its own server in `beforeAll`, stores the base URL with its OS-assigned port, and closes the server in `afterAll`. Each test sends one GET to its worker's absolute local URL with Playwright's `request` fixture.

The server compares the raw `Authorization` header:

- `Bearer admin-token` returns 200 and `Access granted`
- `Bearer user-token` returns 403 and `Forbidden`
- any other value, including a missing header, returns 401 and `Unauthorized`

## Test coverage

| Scenario | Expected behavior | Implementation |
|---|---|---|
| Admin token | 200 and body `Access granted` | [security-rbac.spec.ts](../tests/api/security-rbac.spec.ts) |
| Regular user token | 403 and body `Forbidden` | [security-rbac.spec.ts](../tests/api/security-rbac.spec.ts) |
| No Authorization header | 401 and body `Unauthorized` | [security-rbac.spec.ts](../tests/api/security-rbac.spec.ts) |
| `Bearer invalid-token` | 401 and body `Unauthorized` | [security-rbac.spec.ts](../tests/api/security-rbac.spec.ts) |

## Design decisions

- The local handler defines the expected status codes and bodies without relying on a public service.
- User versus admin is vertical authorization: a role that is not admin cannot open the admin path. The spec does not create two users and try to read the other user's resource.
- Header comparison is exact. A different scheme or extra whitespace does not match, and the tests do not explore those variants.
- The handler has no mutable application data.

## Implementation examples

```ts
if (token !== 'Bearer admin-token' && token !== 'Bearer user-token') {
  res.writeHead(401);
  res.end('Unauthorized');
  return;
}

if (token !== 'Bearer admin-token') {
  res.writeHead(403);
  res.end('Forbidden');
  return;
}
```

## Execution commands

```bash
npx playwright test tests/api/security-rbac.spec.ts --project=chromium
```

`npm test` runs the same four scenarios on Firefox and WebKit. They still call `127.0.0.1`.

## Limitations

- The authorization rules were written for the demo. Passing them shows that the test and the server agree.
- No horizontal resource-ownership case.
- No cookie session, no password storage, and no Sauce Demo session attack.
- 404 handling is implemented and not asserted.
- httpbin's forced 403 is not part of this control.

## Related source files

- [tests/api/security-rbac.spec.ts](../tests/api/security-rbac.spec.ts)
- [API testing](api-testing.md)
- [Test strategy](test-strategy.md)
