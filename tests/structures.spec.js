import { test, expect } from '@playwright/test'
import { openLab } from './helpers.js'

test('structure labels: show, select, explain and hide', { tag: '@phone' }, async ({ page }) => {
  const errors = await openLab(page)
  await page.evaluate(() => window.__microworld.store.getState().enterSpecimen('ecoli'))
  await expect(page.locator('.toolbar-button')).toBeVisible()
  await page.locator('.toolbar-button').click()

  // E. coli has its own eight structures, including the ones a bacterial cell diagram shows.
  await expect(page.locator('.structure-label')).toHaveCount(8)
  for (const name of ['Cell wall', 'Cell membrane', 'Cytoplasm', 'Ribosomes', 'Nucleoid', 'Flagella']) {
    await expect(page.locator('.structure-chips')).toContainText(name)
  }

  await page.locator('.structure-chips').getByRole('radio', { name: 'Nucleoid' }).click()
  await expect(page.locator('.structure-detail')).toContainText('circular chromosome')
  await expect(page.locator('.structure-label', { hasText: 'Nucleoid' })).toHaveAttribute('aria-pressed', 'true')

  await page.getByRole('button', { name: 'Close structures' }).click()
  await expect(page.locator('.structure-label')).toHaveCount(0)
  expect(errors).toEqual([])
})

test('each organism has its own structures', async ({ page }) => {
  await openLab(page)
  const expected = { saureus: 'Division septum', t4: 'Contractile sheath', yeast: 'Bud scars', paramecium: 'Micronucleus', chlamydomonas: 'Pyrenoid' }
  for (const [id, name] of Object.entries(expected)) {
    await page.evaluate((id) => window.__microworld.store.getState().enterSpecimen(id), id)
    await expect.poll(() => page.evaluate(() => window.__microworld.store.getState().specimenId)).toBe(id)
    await page.evaluate(() => window.__microworld.store.getState().setStructureMode(true))
    await expect(page.locator('.structure-chips')).toContainText(name)
    await expect(page.locator('.structure-chips')).not.toContainText('Fimbriae')
  }
})
