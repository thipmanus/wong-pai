import { defineConfig } from '@playwright/test'
import { randomInt } from 'node:crypto'

// Generate in the parent process so Playwright workers and the build share one disposable fixture.
process.env.WONGPAI_E2E_INPUT ??= '0' + randomInt(100000, 999999)
const baseURL = 'http://127.0.0.1:4174/wong-pai/'
export default defineConfig({
  testDir: './tests/e2e',
  use: {
    launchOptions: {
      args: process.env.WONGPAI_CHROMIUM_SINGLE_PROCESS === '1' ? ['--single-process'] : [],
    },
    baseURL,
    locale: 'th-TH',
    viewport: { width: 390, height: 844 },
    reducedMotion: 'reduce',
  },
  webServer: {
    command: 'node tests/e2e/serve.ts',
    url: baseURL,
    timeout: 60000,
  },
})
