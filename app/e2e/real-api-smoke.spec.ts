import { test, expect } from '@playwright/test'

// Smoke test against the live DummyJSON API (no mocks). Confirms the new
// vehicle + motorcycle fetch works end-to-end and renders real car data.
test('real DummyJSON fetch renders real cars + bikes', async ({ page }) => {
  await page.goto('/inventory')

  // Wait for at least one card (API roundtrip + render)
  const cards = page.locator('main article')
  await expect(cards.first()).toBeVisible({ timeout: 15_000 })

  // Real DummyJSON has 5 vehicles + 5 motorcycles = 10 items as of 2026-04.
  // Don't hard-code the exact number in case the API changes — just assert ≥5.
  const count = await cards.count()
  expect(count).toBeGreaterThanOrEqual(5)

  // The Hero chip should show the total vehicles in stock
  await expect(page.getByText(/\d+ vehicles in stock/)).toBeVisible()

  // Category filter should offer vehicle + motorcycle
  const categorySelect = page.locator('select').first()
  const options = await categorySelect.locator('option').allTextContents()
  const labels = options.map((o) => o.trim().toLowerCase())
  expect(labels).toContain('vehicle')
  expect(labels).toContain('motorcycle')

  // Pick a known real title substring — "Dodge" is in the DummyJSON vehicle set
  const titles = await cards.locator('h3').allTextContents()
  const anyDodge = titles.some((t) => t.toLowerCase().includes('dodge'))
  const anyKawasaki = titles.some((t) => t.toLowerCase().includes('kawasaki'))
  expect(anyDodge || anyKawasaki).toBe(true)
})
