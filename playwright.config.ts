import { defineConfig, devices } from '@playwright/test'

export default defineConfig({
  testMatch: '**/*.spec.ts',
  testDir: './tests',
  projects: [
    { name: 'casablanca', use: { ...devices['Desktop Chrome'], timezoneId: 'Africa/Casablanca' } },
    { name: 'newyork', use: { ...devices['Desktop Chrome'], timezoneId: 'America/New_York' } }
  ],
  use: { baseURL: 'http://localhost:3000' },
  webServer: { command: 'pnpm preview', url: 'http://localhost:3000', reuseExistingServer: !process.env.CI, timeout: 120000 }
})
