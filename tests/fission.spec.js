import { test, expect } from '@playwright/test'
import { openLab, state } from './helpers.js'

const t = (page) => page.evaluate(() => window.__microworld.fission.t)

test('incubator: binary fission plays, pauses, jumps to stages and replays', { tag: '@phone' }, async ({ page }) => {
  const errors = await openLab(page)
  await page.locator('.nav-item:nth-child(4)').click()
  await expect(page.locator('.prompt')).toContainText('Watch binary fission')
  await page.locator('.prompt-button').click()
  await expect.poll(async () => (await state(page)).world).toBe('growth')
  await expect(page.locator('.fission-panel')).toBeVisible()

  // It starts playing.
  await expect.poll(() => t(page)).toBeGreaterThan(0.01)

  // Pause holds the position.
  await page.getByRole('button', { name: 'Pause' }).click()
  const paused = await t(page)
  await page.waitForTimeout(600)
  expect(await t(page)).toBeCloseTo(paused, 5)

  // Jump to septum formation.
  await page.locator('.fission-stages').getByRole('button', { name: /Septum formation/ }).click()
  await expect(page.locator('.structure-detail')).toContainText('FtsZ')
  expect(await t(page)).toBeGreaterThanOrEqual(0.62)

  // Speed control.
  await page.getByRole('radio', { name: '2×' }).click()
  expect(await page.evaluate(() => window.__microworld.store.getState().growth.speed)).toBe(2)

  // Replay starts from the beginning and plays.
  await page.getByRole('button', { name: 'Replay from the start' }).click()
  await expect(page.locator('.structure-detail')).toContainText('Cell growth')
  await expect(page.getByRole('button', { name: 'Pause' })).toBeVisible()

  // Back to the lab, in front of the incubator.
  await page.locator('.back-button').click()
  await expect.poll(async () => (await state(page)).near).toBe('incubator')
  expect(errors).toEqual([])
})
