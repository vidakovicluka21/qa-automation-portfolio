# QA Automation Portfolio

[![Playwright Tests](https://github.com/vidakovicluka21/qa-automation-portfolio/actions/workflows/playwright.yml/badge.svg)](https://github.com/vidakovicluka21/qa-automation-portfolio/actions/workflows/playwright.yml)

A Playwright and TypeScript QA automation portfolio by Luka Vidaković. It demonstrates cross-browser testing, reusable page objects, test-scoped UI and API fixtures, and regression reporting in GitHub Actions.

## Capstone QA project

The Capstone follows a Sauce Demo shopper through sign-in, product sorting, cart management, and checkout. It maps observed demo behavior to risk-ranked requirements, verifies that sorting preserves the product list, and checks the checkout total against cart prices and displayed tax. [Capstone requirements and traceability matrix](docs/capstone-requirements.md)

## Project highlights

- **Regression suite.** The 70 scenarios produce 132 default executions. Browser checks run on Chromium, Firefox, and WebKit. API, SQLite, and the fixture-order demo each run in a dedicated project.
- **Coverage beyond checkout.** The suite checks keyboard access on the demo login and uses controlled examples to exercise browser recovery from network errors, SQLite constraints, and role and ownership rules.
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
| `npm test` | Default regression across all six projects. Excludes `@performance`. |
| `npm run test:chromium` | One pass through the regression, using Chromium for browser checks. |
| `npm run test:dev` | One-pass regression with `TEST_ENV=dev`. |
| `npm run test:staging` | One-pass regression with `TEST_ENV=staging`. |
| `npm run test:ui` | `tests/ui` on Chromium. |
| `npm run test:api` | Browser-independent HTTP regression. |
| `npm run test:smoke` | Four quick checks for login, checkout, API fixture wiring, and SQLite aggregation. |
| `npm run test:performance` | Three opt-in HTTP timing checks on the `api` project. |
| `npm run typecheck` | TypeScript checking without emitting files. |
| `npm run report` | Opens the HTML report. |

## CI/CD

GitHub Actions uses pinned Node.js, checks TypeScript before running the regression, and uploads the HTML report and available failure artifacts. [CI/CD workflow details](docs/ci-cd.md)
