import { test, expect } from '@playwright/test'
import { mockProducts } from './fixtures'

// Screenshots wait on real UI state (cards visible, form rendered, status role
// present) instead of fixed sleeps — each shot is captured the instant the
// page is meaningfully "done".

test.describe('Screenshots', () => {
  test('desktop listing', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 })
    await mockProducts(page)
    await page.goto('/inventory')
    await expect(page.locator('main article').first()).toBeVisible()
    await expect(page.locator('main article')).toHaveCount(6)
    await page.screenshot({
      path: 'test-results/screenshots/listing-desktop.png',
      fullPage: true,
    })
  })

  test('desktop signup', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 })
    await page.goto('/signup')
    await expect(page.getByRole('heading', { name: /Create your account/i })).toBeVisible()
    await page.screenshot({
      path: 'test-results/screenshots/signup-desktop.png',
      fullPage: true,
    })
  })

  test('desktop signin', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 })
    await page.goto('/signin')
    await expect(page.getByRole('heading', { name: /Welcome back/i })).toBeVisible()
    await page.screenshot({
      path: 'test-results/screenshots/signin-desktop.png',
      fullPage: true,
    })
  })

  test('signup with errors', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 })
    await page.goto('/signup')
    await expect(page.getByRole('heading', { name: /Create your account/i })).toBeVisible()
    await page.getByLabel('Email address').fill('bad-email')
    await page.getByLabel('Password', { exact: true }).fill('abc')
    await page.getByRole('button', { name: /Create account/i }).click()
    await expect(page.getByText('Enter a valid email address')).toBeVisible()
    await page.screenshot({
      path: 'test-results/screenshots/signup-errors.png',
      fullPage: true,
    })
  })

  test('signup success', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 })
    await page.goto('/signup')
    await expect(page.getByRole('heading', { name: /Create your account/i })).toBeVisible()
    await page.getByLabel('Full name').fill('Abdul Tester')
    await page.getByLabel('Email address').fill('abdul@example.com')
    await page.getByLabel('Phone number').fill('+1 555 123 4567')
    await page.getByLabel('Password', { exact: true }).fill('Str0ng!Pass')
    await page.getByRole('button', { name: /Create account/i }).click()
    await expect(page.getByRole('status')).toBeVisible()
    await page.screenshot({
      path: 'test-results/screenshots/signup-success.png',
      fullPage: true,
    })
  })

  test('product detail modal', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 })
    await mockProducts(page)
    await page.goto('/inventory')
    await expect(page.locator('main article').first()).toBeVisible()
    await page
      .locator('main article')
      .first()
      .getByRole('button', { name: /View details/i })
      .click()
    const dialog = page.getByRole('dialog')
    await expect(dialog).toBeVisible()
    // Wait until a known child inside the dialog is painted — guarantees the
    // framer-motion entry animation has started AND content is attached.
    await expect(dialog.getByRole('heading', { name: 'Dodge 1' })).toBeVisible()
    await page.screenshot({
      path: 'test-results/screenshots/product-detail-modal.png',
      fullPage: true,
      animations: 'disabled',
    })
  })

  test('mobile listing', async ({ browser }) => {
    const ctx = await browser.newContext({
      viewport: { width: 390, height: 844 },
      baseURL: 'http://localhost:5173',
    })
    const page = await ctx.newPage()
    await mockProducts(page)
    await page.goto('/inventory')
    await expect(page.locator('main article').first()).toBeVisible()
    await expect(page.locator('main article')).toHaveCount(6)
    await page.screenshot({
      path: 'test-results/screenshots/listing-mobile.png',
      fullPage: true,
    })
    await ctx.close()
  })

  test('mobile signup', async ({ browser }) => {
    const ctx = await browser.newContext({
      viewport: { width: 390, height: 844 },
      baseURL: 'http://localhost:5173',
    })
    const page = await ctx.newPage()
    await page.goto('/signup')
    await expect(page.getByRole('heading', { name: /Create your account/i })).toBeVisible()
    await page.screenshot({
      path: 'test-results/screenshots/signup-mobile.png',
      fullPage: true,
    })
    await ctx.close()
  })
})
