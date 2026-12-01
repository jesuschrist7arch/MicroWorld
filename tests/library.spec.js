import { test, expect } from '@playwright/test'
import { openLab, state } from './helpers.js'

const ORGANISMS = [
  ['ecoli', 'Escherichia coli'],
  ['saureus', 'Staphylococcus aureus'],
  ['t4', 'Tequatrovirus T4'],
  ['yeast', 'Saccharomyces cerevisiae'],
  ['paramecium', 'Paramecium caudatum'],
  ['chlamydomonas', 'Chlamydomonas reinhardtii'],
]

test('library: browse profiles and open a 3D model', { tag: '@phone' }, async ({ page }) => {
  const errors = await openLab(page)
  await page.locator('.nav-item:nth-child(3)').click()
  await expect(page.locator('.prompt')).toContainText('Open library')
  await page.locator('.prompt-button').click()

  const dialog = page.getByRole('dialog', { name: 'Microbe Library' })
  await expect(dialog).toBeVisible()
  await expect(dialog.locator('.library-card')).toHaveCount(6)
  await expect(dialog.locator('.overlay-sub')).toHaveText('0 of 6 organisms observed')

  await dialog.getByRole('button', { name: /Staphylococcus aureus/ }).click()
  await expect(dialog.locator('.sci-name')).toHaveText('Staphylococcus aureus')
  await dialog.getByRole('tab', { name: 'Classification' }).click()
  await expect(dialog.locator('.taxonomy')).toContainText('Caryophanales')
  await dialog.getByRole('tab', { name: 'Sources' }).click()
  await expect(dialog.locator('.references a').first()).toHaveAttribute('href', /^https:\/\//)

  await dialog.getByRole('button', { name: 'View 3D model' }).click()
  await expect.poll(async () => (await state(page)).world).toBe('specimen')
  expect(await page.evaluate(() => window.__microworld.store.getState().specimenId)).toBe('saureus')
  expect(await page.evaluate(() => window.__microworld.store.getState().progress.observed.saureus)).toBe(true)
  expect(errors).toEqual([])
})

test('every organism has a working 3D model and profile', async ({ page }) => {
  test.setTimeout(150_000)
  const errors = await openLab(page)
  for (const [id, name] of ORGANISMS) {
    await page.evaluate((id) => window.__microworld.store.getState().enterSpecimen(id), id)
    await expect.poll(async () => page.evaluate(() => window.__microworld.store.getState().specimenId)).toBe(id)
    await expect.poll(async () => (await state(page)).world).toBe('specimen')
    await page.evaluate((id) => window.__microworld.store.getState().select(id), id)
    await expect(page.locator('.card .sci-name')).toHaveText(name)
    await expect(page.locator('.scalebar')).toBeVisible()
    for (const tab of ['Structure', 'Reproduction', 'Facts', 'Classification', 'Sources']) {
      await page.locator('.card').getByRole('tab', { name: tab }).click()
      await expect(page.locator('.card .tab-body')).not.toBeEmpty()
    }
  }
  expect(errors).toEqual([])
})

test('sound can be switched off and on', async ({ page }) => {
  await openLab(page)
  const toggle = page.locator('.sound-toggle')
  const before = await toggle.getAttribute('aria-pressed')
  await toggle.click()
  await expect(toggle).not.toHaveAttribute('aria-pressed', before)
  await toggle.click()
  await expect(toggle).toHaveAttribute('aria-pressed', before)
})
