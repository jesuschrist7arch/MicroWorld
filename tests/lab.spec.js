import { test, expect } from '@playwright/test'
import { openLab, state } from './helpers.js'

test.describe('lab', () => {
  test('loads into the lab without errors', { tag: '@phone' }, async ({ page }) => {
    const errors = await openLab(page)
    expect((await state(page)).world).toBe('lab')
    await expect(page.locator('.nav-item')).toHaveCount(6)
    await expect(page.locator('.lab-hint')).toBeVisible()
    expect(errors).toEqual([])
  })

  test('quick travel reaches each station and shows its prompt', { tag: '@phone' }, async ({ page }) => {
    await openLab(page)
    for (const [index, id, text] of [
      [2, 'microscope', 'Use microscope'],
      [3, 'library', 'Open library'],
      [4, 'incubator', 'Watch binary fission'],
      [5, 'history', 'Explore history'],
      [6, 'quiz', 'Start quiz'],
      [1, 'specimen', 'View specimen'],
    ]) {
      await page.locator(`.nav-item:nth-child(${index})`).click()
      await expect.poll(async () => (await state(page)).near).toBe(id)
      await expect(page.locator('.prompt')).toContainText(text)
    }
    await expect(page.locator('.lab-hint')).toHaveCount(0)
  })

  test('after walking, the next journal goal is shown', async ({ page }) => {
    await openLab(page)
    await page.locator('.nav-item:nth-child(1)').click()
    await expect(page.locator('.goal-chip')).toContainText('Next goal')
    await page.locator('.goal-chip').click()
    await expect(page.getByRole('dialog', { name: 'Lab Journal' })).toBeVisible()
  })

  test('specimen station opens the E. coli view and returns to the lab', { tag: '@phone' }, async ({ page }) => {
    const errors = await openLab(page)
    await page.locator('.nav-item:nth-child(1)').click()
    await expect(page.locator('.prompt')).toBeVisible()
    await page.locator('.prompt-button').click()
    await expect.poll(async () => (await state(page)).world).toBe('specimen')
    await expect(page.locator('.back-button')).toBeVisible()
    await expect(page.locator('.scalebar')).toBeVisible()

    // Existing Stage 2 behaviour: select the cell, read the card, close it.
    await page.locator('.hint-button').click()
    await expect(page.locator('.sci-name')).toHaveText('Escherichia coli')
    await expect(page.locator('.notice')).toContainText('Educational representation')
    await page.keyboard.press('Escape')
    await expect(page.locator('.card')).toHaveCount(0)

    await page.locator('.back-button').click()
    await expect.poll(async () => (await state(page)).world).toBe('lab')
    await expect.poll(async () => (await state(page)).near).toBe('specimen')
    await expect(page.locator('.scalebar')).toHaveCount(0)
    expect(errors).toEqual([])
  })
})

test.describe('desktop controls', () => {
  test.skip(({ isMobile }) => isMobile, 'keyboard only')

  test('W walks to the specimen station and E uses it', async ({ page }) => {
    await openLab(page)
    const start = await state(page)
    await page.keyboard.down('KeyW')
    await expect.poll(async () => (await state(page)).near, { timeout: 15_000 }).toBe('specimen')
    await page.keyboard.up('KeyW')
    expect((await state(page)).z).toBeLessThan(start.z)
    await page.keyboard.press('KeyE')
    await expect.poll(async () => (await state(page)).world).toBe('specimen')
  })

  test('walls and furniture stop the scientist', async ({ page }) => {
    await openLab(page)
    await page.locator('.nav-item:nth-child(2)').click() // microscope bench, facing the east wall
    await expect.poll(async () => (await state(page)).near).toBe('microscope')
    await page.keyboard.down('KeyD') // camera looks at the bench at an angle; push into it
    await page.keyboard.down('KeyW')
    await page.waitForTimeout(2500)
    await page.keyboard.up('KeyW')
    await page.keyboard.up('KeyD')
    const { x, z } = await state(page)
    expect(x).toBeLessThan(5.95) // bench front edge
    expect(Math.abs(z)).toBeLessThan(6)
  })
})

test.describe('touch controls', () => {
  test.skip(({ isMobile }) => !isMobile, 'touch only')

  test('joystick walks the scientist; pinch zooms the camera', { tag: '@phone' }, async ({ page, context }) => {
    await openLab(page)
    await expect(page.locator('.joystick-zone')).toBeVisible()
    const cdp = await context.newCDPSession(page)
    const touch = (type, points) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: points.map(([x, y], id) => ({ x, y, id })) })
    const { width, height } = page.viewportSize()

    const before = await state(page)
    const jx = 90
    const jy = height - 150
    await touch('touchStart', [[jx, jy]])
    await touch('touchMove', [[jx, jy - 60]])
    await expect.poll(async () => (await state(page)).z, { timeout: 10_000 }).toBeLessThan(before.z - 0.5)
    await touch('touchEnd', [])

    const dist = () => page.evaluate(() => window.__microworld.player.cameraDistance)
    const zoomBefore = await dist()
    const y = height * 0.4
    await touch('touchStart', [[width / 2 - 30, y], [width / 2 + 30, y]])
    for (let i = 1; i <= 6; i++) await touch('touchMove', [[width / 2 - 30 - i * 10, y], [width / 2 + 30 + i * 10, y]])
    await touch('touchEnd', [])
    await expect.poll(dist).toBeLessThan(zoomBefore)
  })
})
