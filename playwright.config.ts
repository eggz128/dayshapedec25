import { defineConfig, devices } from '@playwright/test';
import { TestOptions } from './tests/my-test'
export const STORAGE_STATE_STEVE = 'user.json';

/**
 * Read environment variables from file.
 * https://github.com/motdotla/dotenv
 */
// import dotenv from 'dotenv';
// import path from 'path';
// dotenv.config({ path: path.resolve(__dirname, '.env') });

/**
 * See https://playwright.dev/docs/test-configuration.
 */
export default defineConfig<TestOptions>({

  globalTimeout: (1000 * 60 * 60) * 3, //3 hours total for all tests to complete execution
  testDir: './tests',
  timeout: 1000 * 30, //Default test timeout is 30 seconds
  expect: { timeout: 15000 }, //Default timeout for assertions is 5s
  /* Run tests in files in parallel */
  fullyParallel: true,
  /* Fail the build on CI if you accidentally left test.only in the source code. */
  forbidOnly: !!process.env.CI,
  /* Retry on CI only */
  retries: process.env.CI ? 2 : 0,
  /* Opt out of parallel tests on CI. */
  workers: process.env.CI ? 1 : undefined,
  /* Reporter to use. See https://playwright.dev/docs/test-reporters */
  reporter: [
    ['html', { title: "Steve's report" }],
    ['json', { outputFile: 'json-results/testresults.json' }],
    ['allure-playwright']
  ],


  /* Shared settings for all the projects below. See https://playwright.dev/docs/api/class-testoptions. */
  use: {
    /* Base URL to use in actions like `await page.goto('')`. */
    // baseURL: 'http://localhost:3000',

    /* Collect trace when retrying the failed test. See https://playwright.dev/docs/trace-viewer */
    trace: 'on',
    screenshot: 'only-on-failure',
    video: 'on',
    //actionTimeout: 1000, //Sets very low default action timeout
    //launchOptions: {slowMo: 1000} //Pause between each step of a test

  },

  /* Configure projects for major browsers */
  projects: [

    {
      name: 'setup', //Can be run manually e.g. --project=setup , or another project can 'depend' on this
      testMatch: /global-setup\.ts/, //writes STORAGE_STATE_STEVE user.json after logging in
      timeout: 2 * 60 * 1000, //Can have its own timeout if login takes a long time
      teardown: 'teardown' //If run via a dependency, run the tear down project finally.
    },
    {
      name: 'teardown',
      testMatch: /global-teardown\.ts/,
      use: {
        storageState: STORAGE_STATE_STEVE //To log out we must be logged in - get the login cookie
      }
    },
    {
      name: 'chromium', //Running this will run 'setup' first (see dependencies)
      use: {
        ...devices['Desktop Chrome'],
        person: 'Sarah', //see 'Login Project Parameters' in test-4.spec.ts
        storageState: STORAGE_STATE_STEVE //restore user.json stored cookies etc
      },
      dependencies: ['setup']
    },

    {
      name: 'firefox',
      use: {
        ...devices['Desktop Firefox'],
        person: 'Mike', //see 'Login Project Parameters' in test-4.spec.ts
        storageState: STORAGE_STATE_STEVE //Firefox can restore cookies from chromium
      },
      //dependencies: ['setup']
    },

    {
      name: 'webkit',
      use: { ...devices['Desktop Safari'] },
    },

    /* Test against mobile viewports. */
    // {
    //   name: 'Mobile Chrome',
    //   use: { ...devices['Pixel 5'] },
    // },
    // {
    //   name: 'Mobile Safari',
    //   use: { ...devices['iPhone 12'] },
    // },

    /* Test against branded browsers. */
    // {
    //   name: 'Microsoft Edge',
    //   use: { ...devices['Desktop Edge'], channel: 'msedge' },
    // },
    // {
    //   name: 'Google Chrome',
    //   use: { ...devices['Desktop Chrome'], channel: 'chrome' },
    // },
  ],

  /* Run your local dev server before starting the tests */
  // webServer: {
  //   command: 'npm run start',
  //   url: 'http://localhost:3000',
  //   reuseExistingServer: !process.env.CI,
  // },
});
