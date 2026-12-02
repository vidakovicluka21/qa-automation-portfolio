# QA Automation Portfolio

[![Playwright Tests](https://github.com/vidakovicluka21/qa-automation-portfolio/actions/workflows/playwright.yml/badge.svg)](https://github.com/vidakovicluka21/qa-automation-portfolio/actions/workflows/playwright.yml)

Playwright + TypeScript automation portfolio showcasing practical UI and API testing, reusable test architecture, and continuous integration.

## Start here

- [Checkout test](tests/ui/checkout/pom-checkout.spec.ts) — end-to-end POM checkout that checks order confirmation and verifies the cart badge clears before teardown
- [API fixture test](tests/api/api-fixture.spec.ts) — uses the custom `postsApi` fixture to GET a post and assert status plus typed response fields
- [GitHub Actions](https://github.com/vidakovicluka21/qa-automation-portfolio/actions/workflows/playwright.yml) — CI workflow runs for this portfolio

## What this project shows

- **UI tests** against [Sauce Demo](https://www.saucedemo.com/) — login, cart, checkout (happy path + validation)
- **API tests** against JSONPlaceholder / httpbin — CRUD, auth, schema, data-driven, optional performance smoke
- **Typed API requests and response checks** — [PostsApi](api/PostsApi.ts) uses `NewPostPayload` for create and update requests. The [API schema tests](tests/api/api-schema.spec.ts) check response fields and value types at runtime.
- **Page Object Model** for UI flows
- **Custom fixtures** for API clients and fixture dependencies
- **Test reliability practices** — role/label locators, Playwright auto-waiting assertions, and per-test browser context isolation (`fullyParallel`)
- **Separate UI and API base URLs** via environment config
- **CI** with GitHub Actions

## Stack

- Playwright Test
- TypeScript
- Node.js
- GitHub Actions

## Project structure

```text
api/                 API client (PostsApi)
fixtures/            Custom Playwright fixtures
pages/               Page Object Model
test-data/           Reusable test data
types/               TypeScript interfaces
tests/
  ui/login|cart|checkout
  api/
  fixtures-demos/    Fixture dependency example
  reliability-demos/ Stable locators and isolation example
.github/workflows/   CI pipeline
```

## Setup

```bash
npm install
npx playwright install
```

Create environment files from the example (dev and/or staging):

```bash
# Unix / macOS
cp .env.example .env.dev
cp .env.example .env.staging
```

```powershell
# Windows PowerShell
Copy-Item .env.example .env.dev
Copy-Item .env.example .env.staging
```

Each `.env.dev` / `.env.staging` file should define:

```env
UI_BASE_URL=https://www.saucedemo.com
API_BASE_URL=https://jsonplaceholder.typicode.com
```

- `UI_BASE_URL` — browser `baseURL` for Sauce Demo UI tests
- `API_BASE_URL` — API request context host for JSONPlaceholder tests
  httpbin auth demos use absolute URLs and do not rely on `API_BASE_URL`

## Run tests

```bash
npm run test:dev          # chromium, env=dev
npm run test:ui           # UI only
npm run test:api          # API only (excludes @performance)
npm run test:performance  # optional @performance smokes (chromium)
npm test                  # all projects (chromium, firefox, webkit)
npm run report            # open HTML report
```

`@performance` tests are optional smoke checks against a public API. They are excluded from the default regression suite and CI because public latency varies. They are not load tests and do not validate production SLAs.

## Learning vs portfolio

Day-to-day practice lives in a separate **qa-automation-learning** repository.  
This portfolio repo is the curated set of examples suitable for job applications. Selected improvements from learning are periodically promoted here.
