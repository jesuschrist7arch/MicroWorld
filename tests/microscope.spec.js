import { test, expect } from '@playwright/test'
import { openLab, state } from './helpers.js'

async function openMicroscope(page) {
  const errors = await openLab(page)
  await page.locator('.nav-item:nth-child(2)').click()
  await expect(page.locator('.prompt')).toContainText('Use microscope')
  await page.locator('.prompt-button').click()
  await expect.poll(async () => (await state(page)).world).toBe('microscope')
  await expect(page.locator('.scope-panel')).toBeVisible()
  return errors
}

test('microscope: slides, objectives, illumination and focus', { tag: '@phone' }, async ({ page }) => {
  const errors = await openMicroscope(page)

  // Objectives change the total magnification readout (objective × 10× eyepiece).
  await expect(page.locator('.eyepiece-readout')).toContainText('40×')
  await page.getByRole('radio', { name: /100×/ }).click()
  await expect(page.locator('.eyepiece-readout')).toContainText('1000×')
  await expect(page.locator('.eyepiece-readout')).toContainText('field 180 µm')

  // Switching slides updates the description.
  await page.getByRole('radio', { name: /Staphylococcus aureus/ }).click()
  await expect(page.locator('.scope-note')).toContainText('Gram-positive')

  // Dark-field toggle.
  await page.getByRole('radio', { name: 'Dark-field' }).click()
  await expect(page.getByRole('radio', { name: 'Dark-field' })).toHaveAttribute('aria-checked', 'true')

  // The slide starts out of focus; matching the focal plane makes it sharp.
  await expect(page.locator('.focus-status')).toContainText(/Out of focus|Nearly there/)
  await page.evaluate(() => {
    const s = window.__microworld.store.getState()
    s.setMicroscope({ focus: s.microscope.focalPlane })
  })
  await expect(page.locator('.focus-status')).toContainText('Sharp')

  // Fine focus nudges by 0.1 µm.
  const before = await page.evaluate(() => window.__microworld.store.getState().microscope.focus)
  await page.getByRole('button', { name: 'Fine focus up' }).click()
  const after = await page.evaluate(() => window.__microworld.store.getState().microscope.focus)
  expect(after - before).toBeCloseTo(0.1, 1)

  expect(errors).toEqual([])
})

test('microscope: open the 3D model and come back', async ({ page }) => {
  await openMicroscope(page)
  await page.getByRole('radio', { name: /Escherichia coli/ }).click()
  await page.getByRole('button', { name: 'Open 3D model' }).click()
  await expect.poll(async () => (await state(page)).world).toBe('specimen')
  await expect(page.locator('.back-button')).toHaveText(/Back to microscope/)
  await page.locator('.back-button').click()
  await expect.poll(async () => (await state(page)).world).toBe('microscope')
  await page.locator('.back-button').click()
  await expect.poll(async () => (await state(page)).near).toBe('microscope')
})

test('microscope: the virus slide explains why it looks empty', async ({ page }) => {
  await openMicroscope(page)
  await page.getByRole('radio', { name: /Bacteriophage T4/ }).click()
  await expect(page.locator('.scope-note')).toContainText('electron microscopes')
})
