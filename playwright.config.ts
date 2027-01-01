import { defineConfig, devices } from '@playwright/test'

export default defineConfig({
  testDir: './tests',
  projects: [
    { name: 'casablanca', use: { ...devices['Desktop Chrome'], timezoneId: 'Africa/Casablanca' } },
    { name: 'newyork', use: { ...devices['Desktop Chrome'], timezoneId: 'America/New_York' } }
  ],
  use: { baseURL: 'http://localhost:3000' },
  webServer: { command: 'pnpm preview', url: 'http://localhost:3000', reuseExistingServer: true, timeout: 120000 }
})
