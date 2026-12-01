import { test, expect } from '@playwright/test'
import { openLab, state } from './helpers.js'

test('quiz: a full round, scoring and the journal', { tag: '@phone' }, async ({ page }) => {
  const errors = await openLab(page)
  await page.locator('.nav-item:nth-child(6)').click()
  await expect(page.locator('.prompt')).toContainText('Start quiz')
  await page.locator('.prompt-button').click()
  await expect.poll(async () => (await state(page)).world).toBe('microscope')
  await expect(page.locator('.quiz')).toBeVisible()
  // The slide's identity is hidden during the quiz.
  await expect(page.locator('.slide-tray')).toHaveCount(0)

  // Answer the first question wrongly, the rest correctly.
  for (let i = 0; i < 6; i++) {
    await expect(page.locator('.quiz-head')).toContainText(`Question ${i + 1} of 6`)
    const correct = await page.evaluate(() => {
      const q = window.__microworld.store.getState().quiz
      return q.questions[q.index].correct
    })
    const choice = i === 0 ? (correct + 1) % 4 : correct
    await page.locator('.quiz-option').nth(choice).click()
    await expect(page.locator('.quiz-verdict')).toHaveText(i === 0 ? /Not quite/ : 'Correct!')
    await page.locator('.quiz-reveal .button').click()
  }
  await expect(page.locator('.quiz-done h2')).toHaveText('5 / 6')

  // Back in the lab, the journal shows the result.
  await page.getByRole('button', { name: 'Back to lab' }).first().click()
  await expect.poll(async () => (await state(page)).world).toBe('lab')
  await page.getByRole('button', { name: 'Open Lab Journal' }).click()
  const journal = page.getByRole('dialog', { name: 'Lab Journal' })
  await expect(journal.locator('.journal-stats')).toContainText('5 / 6')
  await expect(journal.locator('.goals li[data-done="true"]')).toContainText(['Score 5 or more'])
  // The quiz pre-focuses slides, so it must not tick the focusing goal.
  await expect(journal.locator('.goals li', { hasText: 'sharp focus' })).toHaveAttribute('data-done', 'false')

  // Reset clears progress.
  await journal.getByRole('button', { name: 'Reset progress' }).click()
  await journal.getByRole('button', { name: 'Yes, erase' }).click()
  await expect(journal.locator('.journal-stats')).toContainText('0 / 6')
  expect(errors).toEqual([])
})
