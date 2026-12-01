import { test, expect, devices } from '@playwright/test'
import { openLab, state } from './helpers.js'

test.describe('phone held sideways', () => {
  const { viewport, deviceScaleFactor, isMobile, hasTouch, userAgent } = devices['iPhone 14 landscape']
  test.use({ viewport, deviceScaleFactor, isMobile, hasTouch, userAgent })

  test('panels move to the side so the view stays visible', { tag: '@phone' }, async ({ page }) => {
    const errors = await openLab(page)
    await page.evaluate(() => window.__microworld.store.getState().enterMicroscope())
    await expect.poll(async () => (await state(page)).world).toBe('microscope')
    const panel = await page.locator('.scope-panel').boundingBox()
    const eyepiece = await page.locator('.eyepiece').boundingBox()
    expect(panel.x).toBeGreaterThan(viewport.width * 0.45)
    expect(eyepiece.x + eyepiece.width).toBeLessThanOrEqual(panel.x)

    await page.evaluate(() => window.__microworld.store.getState().enterSpecimen('yeast'))
    await expect.poll(async () => (await state(page)).world).toBe('specimen')
    await expect.poll(() => page.evaluate(() => window.__microworld.store.getState().fading)).toBe(false)
    await page.evaluate(() => window.__microworld.store.getState().select('yeast'))
    const card = await page.locator('.card').boundingBox()
    expect(card.x).toBeGreaterThan(viewport.width * 0.45)
    expect(errors).toEqual([])
  })
})

test('GPU memory stays flat when moving between worlds', async ({ page, isMobile }) => {
  test.skip(isMobile, 'measured once, on desktop')
  test.setTimeout(120_000)
  await openLab(page)
  const memory = () => page.evaluate(() => ({ ...window.__microworld.gl.info.memory }))
  const go = async (action, world) => {
    await expect.poll(() => page.evaluate(() => window.__microworld.store.getState().fading)).toBe(false)
    await page.evaluate(action)
    await expect.poll(async () => (await state(page)).world).toBe(world)
    await page.waitForTimeout(1200) // let the new world draw
  }
  const trip = async () => {
    await go(() => window.__microworld.store.getState().enterSpecimen('ecoli'), 'specimen')
    await go(() => window.__microworld.store.getState().enterGrowth(), 'growth')
    await go(() => window.__microworld.store.getState().goToStation('specimen'), 'lab')
  }
  await trip() // first visit creates cached textures
  const before = await memory()
  await trip()
  await trip()
  const after = await memory()
  expect(after.geometries).toBeLessThanOrEqual(before.geometries + 1)
  expect(after.textures).toBeLessThanOrEqual(before.textures)
})
