# Performance testing

## Objective

Provide optional smoke checks for JSONPlaceholder response time, with a small sample, a warm-up on one scenario, and a simple P95.

## Scope

Three tests tagged `@performance`:

- `tests/api/api-performance.spec.ts` calls `/posts/1`
- `tests/api/api-users-performance.spec.ts` calls `/users`

They use the API `request` fixture, so the host is `API_BASE_URL`. They do not start a browser flow.

These checks are not load tests. The thresholds are not a production service-level agreement. Public latency moves, so the tag is excluded from `npm test` and from GitHub Actions.

## Test approach

`playwright.config.ts` sets `grepInvert` to `/@performance/` unless `PLAYWRIGHT_INCLUDE_PERFORMANCE=1`.

`npm run test:performance` sets that variable and passes `--project=chromium`. The npm script does not run Firefox or WebKit.

`measureResponseTimes` can send one warm-up GET, then `requestCount` measured GETs. Every response, including the warm-up, must be HTTP 200. Timings use `performance.now()` around `request.get`. They include client and network time, not a server-side metric.

`calculatePerformanceMetrics` returns the average, the minimum, the maximum, and P95. The P95 index is `Math.ceil(0.95 * length) - 1` on the sorted sample. For 20 samples that index is 18 (the 19th sorted value, zero-based). For 10 samples it is 9, which is the maximum. The users spec does not assert P95.

## Test coverage

| Scenario | Expected behavior | Implementation |
|---|---|---|
| One GET `/posts/1` | HTTP 200 and elapsed time under 2000 ms | [api-performance.spec.ts](../tests/api/api-performance.spec.ts) |
| 20 measured GETs `/posts/1` after one warm-up | Each status 200. Average under 250 ms, max under 1000 ms, P95 under 300 ms | [api-performance.spec.ts](../tests/api/api-performance.spec.ts) |
| 10 measured GETs `/users`, no warm-up | Each status 200. Average under 500 ms, max under 1000 ms | [api-users-performance.spec.ts](../tests/api/api-users-performance.spec.ts) |

The specs also `console.log` the timings. Those lines are diagnostic output, not assertions.

## Design decisions

- Excluding the tag keeps latency thresholds out of the default regression and CI.
- The single-request ceiling in the spec is 2000 ms. The averaged `/posts/1` ceilings in the spec are 250 ms average, 1000 ms max, and 300 ms P95. The `/users` ceilings are 500 ms average and 1000 ms max.
- Warm-up is enabled only for the averaged `/posts/1` test. The users test measures all 10 calls.
- An empty sample throws in `calculatePerformanceMetrics`. The callers always pass 20 or 10 timings.

## Implementation examples

P95 index used by the helper:

```ts
const p95Index = Math.ceil(0.95 * sortedTimes.length) - 1;
const p95Time = sortedTimes[p95Index];
```

How the default run excludes the tag:

```ts
grepInvert: includePerformance ? undefined : /@performance/,
```

## Execution commands

```bash
npm run test:performance
```

That is Chromium only. To include the tag on every project, set `PLAYWRIGHT_INCLUDE_PERFORMANCE=1` and run `npx playwright test --grep @performance`. That is not the npm script, and it is not what CI runs.

## Limitations

- Sample sizes are 1, 10, and 20 sequential calls. There is no concurrency and no ramp-up.
- Service or network delays can push timings above the thresholds even when responses are HTTP 200.
- Results from a laptop or a GitHub-hosted runner do not describe production capacity.
- P95 on 10 samples is the maximum, and the users spec does not assert it.

## Related source files

- [utils/performance.ts](../utils/performance.ts)
- [playwright.config.ts](../playwright.config.ts)
- [API testing](api-testing.md)
- [CI/CD](ci-cd.md)
