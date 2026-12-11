# Security testing

## Objective

Demonstrate role checks and same-role resource ownership against a local HTTP server.

## Scope

`tests/api/security-rbac.spec.ts` starts `node:http` on `127.0.0.1` with port 0. The local handler serves an admin route and two fixed user profiles. The tests call `GET /admin/users` and `GET /users/1`.

The server implements the demo authorization rules locally.

httpbin basic-auth and bearer examples are request-header checks against a public echo service. They are documented in [API testing](api-testing.md), not as application RBAC.

The spec defines three demonstration credentials for this server: one administrator and two regular users.

## Test approach

Playwright enables `fullyParallel`, so tests in this file can run in separate worker processes. Each worker running the spec starts its own server in `beforeAll`, stores the base URL with its OS-assigned port, and closes the server in `afterAll`. Each test sends one GET to its worker's absolute local URL with Playwright's `request` fixture.

The server checks whether the `Authorization` header identifies a known identity. It then checks the admin token for the admin route or the matching owner token for a profile.

## Test coverage

| Scenario | Expected behavior | Implementation |
|---|---|---|
| Admin token | 200 and body `Access granted` | [security-rbac.spec.ts](../tests/api/security-rbac.spec.ts) |
| Regular user token | 403 and body `Forbidden` | [security-rbac.spec.ts](../tests/api/security-rbac.spec.ts) |
| No Authorization header | 401 and body `Unauthorized` | [security-rbac.spec.ts](../tests/api/security-rbac.spec.ts) |
| `Bearer invalid-token` | 401 and body `Unauthorized` | [security-rbac.spec.ts](../tests/api/security-rbac.spec.ts) |
| First user reads their profile | 200 and JSON `{ "id": 1 }` | [security-rbac.spec.ts](../tests/api/security-rbac.spec.ts) |
| Second user requests the same profile | 403 and body `Forbidden` | [security-rbac.spec.ts](../tests/api/security-rbac.spec.ts) |

## Design decisions

- The local handler defines the expected status codes and bodies without relying on a public service.
- The admin route demonstrates vertical authorization. The profile checks demonstrate horizontal authorization by requesting the same resource as two users with the same role.
- Header comparison is exact. A different scheme or extra whitespace does not match, and the tests do not explore those variants.
- The handler has no mutable application data.

## Implementation examples

```ts
if (!token || !knownTokens.has(token)) {
  res.writeHead(401);
  res.end('Unauthorized');
  return;
}

if (token !== (profile?.ownerToken ?? adminToken)) {
  res.writeHead(403);
  res.end('Forbidden');
  return;
}
```

## Execution commands

```bash
npx playwright test tests/api/security-rbac.spec.ts --project=chromium
```

`npm test` runs the same six loopback scenarios on all three projects.

## Limitations

- The authorization rules were written for the demo. Passing them shows that the test and the server agree.
- The demo uses static bearer strings and fixed profiles. Session management and password handling are outside scope.
- 404 handling is implemented and not asserted.
- httpbin's forced 403 is not part of this control.

## Related source files

- [tests/api/security-rbac.spec.ts](../tests/api/security-rbac.spec.ts)
- [API testing](api-testing.md)
- [Test strategy](test-strategy.md)
