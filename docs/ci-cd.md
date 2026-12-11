# CI/CD

## Objective

Document the GitHub Actions workflow that runs the default Playwright regression and stores the HTML report.

## Scope

One workflow: `.github/workflows/playwright.yml`, named Playwright Tests.

It runs on push and pull request to `main` and `master`. The job permission is `contents: read`. The runner is `ubuntu-latest`. The job timeout is 60 minutes.

## Test approach

The workflow does not define test logic. It runs `npx playwright test`, which uses `playwright.config.ts`.

In CI that config turns on `forbidOnly`, sets 2 retries, sets 1 worker, and keeps `grepInvert` on `@performance`. `TEST_ENV`, `UI_BASE_URL`, and `API_BASE_URL` are job environment variables, so the run does not need a committed `.env.dev`.

## Test coverage

The default regression selects 70 scenarios and 132 executions across six projects. Performance smokes stay opt-in. The snapshot below records the earlier suite on `ecb0683`.

| Step | What it does |
|---|---|
| `actions/checkout@v5` | Checks out the commit |
| `actions/setup-node@v5` | Installs Node.js `26.13.1` and caches npm downloads |
| Install dependencies | `npm ci` |
| Type-check tests | `npm run typecheck` |
| Install Playwright Browsers | `npx playwright install --with-deps` |
| Run Playwright tests | `npx playwright test` |
| `actions/upload-artifact@v6` | Attempts to upload `playwright-report/` and `test-results/` if the job was not cancelled, with 30-day retention |

## Design decisions

- `npm ci` installs from `package-lock.json`.
- `cache: npm` on `actions/setup-node` is the dependency cache. It is already in the workflow file.
- A failed type check stops test execution. Test failures remain visible in the list reporter and fail the workflow, including failures caused by unavailable public demo services.
- Playwright retains traces on failure and takes screenshots for failed browser tests. The upload step can run after a failure and includes available diagnostics along with the HTML report.
- Performance stays out of CI because the thresholds depend on public response time. Run them locally with `npm run test:performance` when you want that signal.

## Execution snapshot — 11 December 2026

Recorded result for the default regression. Later commits need their own run.

| Field | Record |
|---|---|
| Run | [48771781724](https://github.com/vidakovicluka21/qa-automation-portfolio/actions/runs/48771781724) |
| Workflow | Playwright Tests, on push to `main` |
| Commit | `ecb0683` (`ecb0683d2580f20d0c98cc65356c550b6002460a`) |
| Job `test` conclusion | success |
| Playwright result | 168 passed, 0 failed |
| Playwright duration | 50.5 seconds |
| "Run Playwright tests" step | 11:23:11Z–11:24:02Z |
| Artifact | `playwright-report` |

The Actions API confirms the job conclusion, the commit SHA, and the test-step timestamps. The pass count and the 50.5 second duration are the recorded Playwright result for this run. `npx playwright test --list` on this commit also reports 168 tests.

## Execution commands

Phase 4 local validation on Node.js 26.13.1 passed type checking, 4 smoke checks, 132 default regression executions, and 3 optional performance checks.

Run the same type check and regression locally after installation.

```bash
npm run typecheck
npm test
```

CI installs dependencies with `npm ci` and installs the browsers and their operating system dependencies with `npx playwright install --with-deps`.

## Limitations

- Outages or connectivity issues involving Sauce Demo, JSONPlaceholder, or httpbin can fail the workflow.
- Failure diagnostics are available when Playwright reaches test execution and produces artifacts.

## Related source files

- [.github/workflows/playwright.yml](../.github/workflows/playwright.yml)
- [playwright.config.ts](../playwright.config.ts)
- [Performance testing](performance-testing.md)
- [Capstone requirements](capstone-requirements.md)
