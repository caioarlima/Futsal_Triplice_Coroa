import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: './testes',
  fullyParallel: false,
  workers: 1,
  timeout: 30_000,
  reporter: [['list'], ['json', { outputFile: 'test-results/resultado.json' }]],
  use: { baseURL: 'http://127.0.0.1:4173', channel: 'chrome', headless: true, viewport: { width: 1440, height: 1000 }, screenshot: 'only-on-failure' },
  webServer: { command: 'npm.cmd run preview', url: 'http://127.0.0.1:4173', reuseExistingServer: true },
});
