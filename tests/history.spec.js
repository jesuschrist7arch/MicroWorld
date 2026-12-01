import { test, expect } from '@playwright/test'
import { openLab, state } from './helpers.js'

test('Discovery Wall: timeline, entries and links to organisms', async ({ page }) => {
  const errors = await openLab(page)
  await page.locator('.nav-item:nth-child(5)').click()
  await expect(page.locator('.prompt')).toContainText('Explore history')
  await page.locator('.prompt-button').click()

  const dialog = page.getByRole('dialog', { name: 'Discovery Wall' })
  // On phones the timeline and the entry are separate screens; on desktop they're side by side.
  const openEntry = async (year) => {
    const back = dialog.locator('.library-back')
    if (await back.isVisible()) await back.click()
    await dialog.getByRole('button', { name: new RegExp(year) }).click()
  }
  await expect(dialog.locator('.timeline-item')).toHaveCount(10)
  await expect(dialog.locator('.timeline-item').first()).toContainText('1665')

  await openEntry('1928')
  await expect(dialog.locator('.history-title')).toHaveText('Penicillin')
  await expect(dialog.locator('.portrait figcaption')).toBeVisible()
  await expect(dialog.locator('.overlay-sub')).toContainText('1 of 10 read')

  // Hooke's entry explains why there is no portrait.
  await openEntry('1665')
  await expect(dialog.locator('.portrait figcaption')).toContainText('No authentic portrait')

  // Related organism link.
  await openEntry('1885')
  await dialog.getByRole('button', { name: 'View E. coli in 3D' }).click()
  await expect.poll(async () => (await state(page)).world).toBe('specimen')
  expect(errors).toEqual([])
})
