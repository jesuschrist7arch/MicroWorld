import { defineConfig, devices } from '@playwright/test'

// End-to-end smoke tests: build the site, serve it, and drive it in a real browser.
// Run with: npm run build && npm run test:e2e
const webgl = ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist']

export default defineConfig({
  testDir: 'tests',
  timeout: 90_000,
  expect: { timeout: process.env.CI ? 15_000 : 5_000 }, // slower software rendering on GitHub
  fullyParallel: false,
  workers: 1, // two at once overloads GitHub's machines and makes transitions time out
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? 'github' : 'list',
  use: {
    baseURL: 'http://localhost:4173',
    trace: 'off',
    launchOptions: { args: webgl },
  },
  webServer: {
    command: 'npm run preview -- --port 4173 --strictPort',
    url: 'http://localhost:4173',
    reuseExistingServer: !process.env.CI,
  },
  projects: [
    { name: 'desktop', use: { ...devices['Desktop Chrome'], viewport: { width: 1280, height: 800 } } },
    // iPhone screen size and touch input, run in Chromium. Only tests tagged @phone run
    // here (layouts, touch and the main flows), which keeps the deploy check quick.
    { name: 'iphone', grep: /@phone/, use: { ...devices['iPhone 14'], browserName: 'chromium' } },
  ],
})
