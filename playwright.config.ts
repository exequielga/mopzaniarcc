import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: './tests',
  testMatch: '**/*.spec.ts',
  fullyParallel: false,
  workers: 1,
  expect:{timeout:10000},
  reporter: [['list'], ['json', { outputFile: 'test-results/results.json' }]],
  use: {
    baseURL: 'http://127.0.0.1:4173/mopzania/',
    browserName: 'chromium',
    channel: 'chrome',
    viewport: { width: 1280, height: 720 },
    // Existing regression cases model a returning player. First-use tutorial
    // cases explicitly start with empty storage; no runtime QA bypass exists.
    storageState:{cookies:[],origins:[{origin:'http://127.0.0.1:4173',localStorage:[{name:'mopzania.tutorial.v2',value:'seen'}]}]},
    // Keep validation free of compressed trace archives; compact outcomes are recorded separately.
    trace: 'off',
  },
  webServer: {
    command: 'node tests/server.mjs',
    url: 'http://127.0.0.1:4173/mopzania/',
    reuseExistingServer: false,
  },
});
