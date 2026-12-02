import { defineConfig } from '@playwright/test'

export default defineConfig({
  testDir: './tests',
  workers: 2,
  use: {
    baseURL: 'http://localhost:4173',
    trace: 'retain-on-failure',
    reducedMotion: 'reduce',
    launchOptions: {
      args: ['--use-mock-keychain'],
      executablePath: process.env.CHROMIUM_EXECUTABLE || undefined,
    },
  },
  webServer: {
    command: 'pnpm preview --host localhost --port 4173 --strictPort',
    url: 'http://localhost:4173',
    reuseExistingServer: !process.env.CI,
  },
})
