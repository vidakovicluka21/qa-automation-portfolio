# QA Automation Portfolio

[![Playwright Tests](https://github.com/vidakovicluka21/qa-automation-portfolio/actions/workflows/playwright.yml/badge.svg)](https://github.com/vidakovicluka21/qa-automation-portfolio/actions/workflows/playwright.yml)

A Playwright and TypeScript QA automation portfolio by Luka Vidaković. It demonstrates cross-browser testing, reusable page objects, test-scoped UI and API fixtures, and regression reporting in GitHub Actions.

## Capstone QA project

The Capstone follows a Sauce Demo shopper through cart management, price sorting, and checkout. It maps six risk-ranked requirements to automated scenarios, calculates the expected checkout subtotal from prices read during the test, and checks that the cart clears after purchase. [Capstone requirements and traceability matrix](docs/capstone-requirements.md)

## Project highlights

- **Cross-browser regression.** Playwright discovers 156 default executions in 26 spec files. The 52 scenarios run across Chromium, Firefox, and WebKit.
- **Coverage beyond the storefront.** The suite checks API responses and boundary cases, intercepts browser requests, and uses local examples to demonstrate SQLite queries, keyboard accessibility, and role-based access control.
- **Regression evidence.** The recorded GitHub Actions run on commit `ecb0683` passed 168/168 executions. [Workflow run 48771781724](https://github.com/vidakovicluka21/qa-automation-portfolio/actions/runs/48771781724)

## Explore the portfolio

Start with the category document, then follow its links into the implementation.

- [Architecture](docs/architecture.md)
- [Test strategy](docs/test-strategy.md)
- [UI testing](docs/ui-testing.md)
- [API testing](docs/api-testing.md)
- [Network mocking](docs/network-mocking.md)
- [Database testing](docs/database-testing.md)
- [Accessibility testing](docs/accessibility-testing.md)
- [Security testing](docs/security-testing.md)
- [Performance testing](docs/performance-testing.md)
- [Test reliability](docs/test-reliability.md)
- [CI/CD](docs/ci-cd.md)
- [Case study: WebKit checkout debugging](docs/case-studies/webkit-checkout-debugging.md)

Checks against Sauce Demo, JSONPlaceholder, and httpbin depend on public service availability. JSONPlaceholder simulates writes. The category pages describe what each test covers.

## Quick start

Use the verified Node.js version **26.13.1**, or a compatible Node.js release with built-in `node:sqlite` support. Install the locked dependencies and Playwright browsers:

```bash
npm ci
npx playwright install
```

Create the env file Playwright reads. `TEST_ENV` defaults to `dev`.

```powershell
Copy-Item .env.example .env.dev
```

```bash
cp .env.example .env.dev
```

`.env.example` contains:

```env
UI_BASE_URL=https://www.saucedemo.com
API_BASE_URL=https://jsonplaceholder.typicode.com
```

`npm run test:staging` reads `.env.staging`. Create it the same way before using that script.

## Test execution commands

| Command | What it runs |
|---|---|
| `npm test` | Default regression on Chromium, Firefox, and WebKit. Excludes `@performance`. |
| `npm run test:chromium` | Same regression, Chromium only. |
| `npm run test:dev` | Chromium regression with `TEST_ENV=dev`. |
| `npm run test:staging` | Chromium regression with `TEST_ENV=staging`. |
| `npm run test:ui` | `tests/ui` on Chromium. |
| `npm run test:api` | `tests/api` on Chromium, still excluding `@performance`. |
| `npm run test:performance` | `@performance` smokes on Chromium only. |
| `npm run report` | Opens the HTML report. |

## CI/CD

GitHub Actions runs the default regression on pushes and pull requests to `main` or `master`, caches npm downloads, and publishes the Playwright HTML report when available. Performance smoke tests are opt-in. [CI/CD workflow details](docs/ci-cd.md)
