import { defineConfig } from '@playwright/test'

const url = 'http://127.0.0.1:5173'

export default defineConfig({
  testDir: './e2e',
  use: { baseURL: url, channel: 'chrome' },
  webServer: {
    command: 'npm run dev -- --host 127.0.0.1 --port 5173 --strictPort',
    url,
    reuseExistingServer: !process.env.CI,
  },
})
