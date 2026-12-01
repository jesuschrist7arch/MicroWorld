import { test, expect } from '@playwright/test'

// Simulate a browser without WebGL: the app must explain instead of showing a blank page.
test.use({ launchOptions: { args: ['--disable-webgl', '--disable-webgl2', '--disable-3d-apis'] } })

test('shows a readable message when 3D is unavailable', { tag: '@phone' }, async ({ page }) => {
  await page.goto('/')
  await expect(page.locator('.fallback h1')).toHaveText('Your browser can’t show the 3D lab')
})
