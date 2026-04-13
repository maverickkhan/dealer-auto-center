import { test, expect } from '@playwright/test'

test('live DummyJSON fetch renders real cars and bikes', async ({ page }) => {
  await page.goto('/inventory')

  const cards = page.locator('main article')
  await expect(cards.first()).toBeVisible({ timeout: 15_000 })

  const count = await cards.count()
  expect(count).toBeGreaterThanOrEqual(5)

  await expect(page.getByText(/\d+ vehicles in stock/)).toBeVisible()

  const categorySelect = page.locator('select').first()
  const options = await categorySelect.locator('option').allTextContents()
  const labels = options.map((o) => o.trim().toLowerCase())
  expect(labels).toContain('vehicle')
  expect(labels).toContain('motorcycle')

  const titles = await cards.locator('h3').allTextContents()
  const hit = titles.some((t) => /dodge|kawasaki/i.test(t))
  expect(hit).toBe(true)
})
