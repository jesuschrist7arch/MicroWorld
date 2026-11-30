import { expect } from '@playwright/test'

/** Opens the app, waits for the loading screen to clear, and collects page errors. */
export async function openLab(page) {
  const errors = []
  page.on('pageerror', (e) => errors.push(e.message))
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()))
  await page.goto('/')
  await expect(page.locator('.loading')).toHaveCount(0, { timeout: 30_000 })
  return errors
}

/** Reads the shared store and the player's position. */
export function state(page) {
  return page.evaluate(() => {
    const s = window.__microworld.store.getState()
    const p = window.__microworld.player.position
    return { world: s.world, near: s.nearStationId, x: p.x, z: p.z }
  })
}
