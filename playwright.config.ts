import { defineConfig } from '@playwright/test';
import {TEST_BASE_URL,TEST_ORIGIN} from './tests/helpers/test-server.mjs';

export default defineConfig({
  testDir: './tests',
  testMatch: '**/*.spec.ts',
  fullyParallel: false,
  workers: 1,
  expect:{timeout:10000},
  reporter: [['list'], ['json', { outputFile: 'test-results/results.json' }]],
  use: {
    baseURL: TEST_BASE_URL,
    browserName: 'chromium',
    channel: 'chrome',
    viewport: { width: 1280, height: 720 },
    // Existing regression cases model a returning player. First-use tutorial
    // cases explicitly start with empty storage; no runtime QA bypass exists.
    storageState:{cookies:[],origins:[{origin:TEST_ORIGIN,localStorage:[{name:'mopzania.tutorial.v2',value:'seen'}]}]},
    // Keep validation free of compressed trace archives; compact outcomes are recorded separately.
    trace: 'off',
  },
  webServer: {
    command: 'node tests/server.mjs',
    url: TEST_BASE_URL,
    reuseExistingServer: false,
  },
});
