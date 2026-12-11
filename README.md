# QA Automation Portfolio

[![Playwright Tests](https://github.com/vidakovicluka21/qa-automation-portfolio/actions/workflows/playwright.yml/badge.svg)](https://github.com/vidakovicluka21/qa-automation-portfolio/actions/workflows/playwright.yml)

Playwright + TypeScript portfolio covering UI, API, database, accessibility, and basic security testing, with reusable test architecture and continuous integration.

## Start here

- [Capstone QA project](docs/capstone-requirements.md) — risk-based requirements, traceability, multi-item cart, price sorting, and checkout subtotal validation
- [Checkout test](tests/ui/checkout/pom-checkout.spec.ts) — POM checkout with order confirmation and cart badge cleared after success
- [API boundaries](tests/api/api-data-driven.spec.ts) — data-driven GET coverage using equivalence partitions and boundary IDs
- [Network mocking](tests/api/api-mocking.spec.ts) — route interception with a mocked 500 and an aborted request
- [SQLite validation](tests/database/sql-validation.spec.ts) — SQL checks against an isolated in-memory database
- [Keyboard accessibility](tests/ui/accessibility/keyboard-navigation.spec.ts) — focus order, Shift+Tab, and accessible names
- [RBAC security](tests/api/security-rbac.spec.ts) — role-based access checks against a local HTTP server
- [GitHub Actions](https://github.com/vidakovicluka21/qa-automation-portfolio/actions/workflows/playwright.yml) — CI workflow runs for this portfolio

## What this project shows

- **UI tests** against [Sauce Demo](https://www.saucedemo.com/) — login, cart, checkout (happy path + validation)
- **API tests** against JSONPlaceholder / httpbin — CRUD, auth, schema, data-driven, optional performance smoke
- **Boundary Value Analysis and Equivalence Partitioning** — valid/invalid post ID classes and edge IDs such as `0`, `1`, `100`, and `101`
- **Network interception** — mocked failure responses and aborted requests
- **Database validation** — SQLite queries on an isolated in-memory database
- **Accessibility** — keyboard navigation, focus management, and accessible names
- **Basic security / RBAC** — admin vs user vs unauthenticated access on a local HTTP server
- **Typed API requests and response checks** — [PostsApi](api/PostsApi.ts) uses `NewPostPayload`; [schema tests](tests/api/api-schema.spec.ts) validate runtime response shape
- **Page Object Model** for UI flows
- **Custom fixtures** for API clients and fixture dependencies
- **Test reliability practices** — role/label locators, Playwright auto-waiting assertions, and per-test browser context isolation (`fullyParallel`)
- **Separate UI and API base URLs** via environment config
- **CI** with GitHub Actions, including npm dependency caching

Educational demos (local HTML forms, fixture lifecycle examples, in-memory SQLite, and a tiny local RBAC server) illustrate technique. Sauce Demo UI flows and live JSONPlaceholder/httpbin checks are the closer-to-real application examples.

## Stack

- Playwright Test
- TypeScript
- Node.js
- SQLite (`node:sqlite`)
- GitHub Actions

## Project structure

```text
docs/                Capstone requirements and traceability
api/                 API client (PostsApi)
fixtures/            Custom Playwright fixtures
pages/               Page Object Model
test-data/           Reusable test data
types/               TypeScript interfaces
utils/               Shared helpers (performance metrics)
tests/
  ui/
    login|cart|checkout|inventory
    accessibility/   Keyboard navigation and accessible names
  api/               CRUD, auth, mocking, schema, RBAC, performance
  database/          In-memory SQLite validation
  fixtures-demos/    Fixture dependency example
  reliability-demos/ Stable locators and isolation example
.github/workflows/   CI pipeline (npm cache enabled)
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
- httpbin auth demos use absolute URLs and do not rely on `API_BASE_URL`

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

**qa-automation-learning** is retained as a historical sandbox for early practice.
This portfolio is the primary active repository: new work is developed here on feature branches and reviewed before merging to `main`.
