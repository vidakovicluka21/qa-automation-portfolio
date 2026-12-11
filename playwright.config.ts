import { defineConfig, devices } from '@playwright/test';
import dotenv from 'dotenv';

const environment = process.env.TEST_ENV ?? 'dev';

if (!['dev', 'staging'].includes(environment)) {
  throw new Error(`Unsupported environment: ${environment}`);
}

dotenv.config({
  path: `.env.${environment}`,
  override: true,
});

const uiBaseURL = process.env.UI_BASE_URL;
const apiBaseURL = process.env.API_BASE_URL;

if (!uiBaseURL) {
  throw new Error(`Missing UI_BASE_URL for "${environment}". Set it in .env.${environment} or in the process environment.`);
}

if (!apiBaseURL) {
  throw new Error(`Missing API_BASE_URL for "${environment}". Set it in .env.${environment} or in the process environment.`);
}

const includePerformance = process.env.PLAYWRIGHT_INCLUDE_PERFORMANCE === '1';
const browserNetworkSpecs = '**/{api-mocking,catalog-recovery}.spec.ts';
const browserSpecs = ['**/ui/**/*.spec.ts', '**/reliability-demos/**/*.spec.ts', browserNetworkSpecs];

export default defineConfig({
  testDir: './tests',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  workers: process.env.CI ? 1 : undefined,
  reporter: [['list'], ['html', { open: 'never' }]],
  // Keep network-sensitive performance smokes out of the default regression suite.
  grepInvert: includePerformance ? undefined : /@performance/,
  use: {
    baseURL: uiBaseURL,
    trace: 'retain-on-failure',
  },
  projects: [
    {
      name: 'chromium',
      testMatch: browserSpecs,
      use: { ...devices['Desktop Chrome'], screenshot: 'only-on-failure' },
    },
    {
      name: 'firefox',
      testMatch: browserSpecs,
      use: { ...devices['Desktop Firefox'], screenshot: 'only-on-failure' },
    },
    {
      name: 'webkit',
      testMatch: browserSpecs,
      use: { ...devices['Desktop Safari'], screenshot: 'only-on-failure' },
    },
    {
      name: 'api',
      testMatch: '**/api/**/*.spec.ts',
      testIgnore: browserNetworkSpecs,
    },
    {
      name: 'database',
      testMatch: '**/database/**/*.spec.ts',
    },
    {
      name: 'fixtures',
      testMatch: '**/fixtures-demos/**/*.spec.ts',
    },
  ],
});
