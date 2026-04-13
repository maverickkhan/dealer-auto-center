import { test, expect } from '@playwright/test'
import { mockProducts } from './fixtures'

test('full user journey', async ({ page }) => {
  await mockProducts(page)

  await page.goto('/')
  await expect(page).toHaveURL(/\/inventory$/)
  await expect(page.getByRole('heading', { level: 1 })).toContainText(/Find the car/i)

  const cards = page.locator('main article')
  await expect(cards).toHaveCount(6)
  await expect(page.getByText(/18 results/)).toBeVisible()

  const search = page.getByPlaceholder(/Search cars/i)
  await search.fill('dodge')
  await expect(page.getByText(/10 results/)).toBeVisible()
  await expect(cards).toHaveCount(6)
  await page.getByRole('button', { name: /Clear search/i }).click()
  await expect(page.getByText(/18 results/)).toBeVisible()

  await page.locator('select').nth(1).selectOption('price-asc')
  await expect(cards.first().locator('h3')).toHaveText('Kawasaki 1')

  await cards.first().getByRole('button', { name: /View details for Kawasaki 1/i }).click()
  const dialog = page.getByRole('dialog')
  await expect(dialog).toBeVisible()
  await expect(dialog.getByRole('heading', { name: 'Kawasaki 1' })).toBeVisible()
  await expect(dialog).toContainText('Description for test item 101.')
  await expect(dialog).toContainText('$5,225')
  await expect(dialog).toContainText('$5,500')

  const favBtn = dialog.getByRole('button', { name: /Add to favourites/i })
  await expect(favBtn).toBeVisible()
  await favBtn.click()
  await expect(dialog.getByRole('button', { name: /Saved to favourites/i })).toBeVisible()

  await page.keyboard.press('Escape')
  await expect(dialog).toHaveCount(0)
  await expect(cards.first().getByRole('button', { name: /View details for Kawasaki 1/i })).toBeFocused()

  const nav = page.getByRole('navigation', { name: 'Pagination' })
  await nav.getByRole('button', { name: '2' }).click()
  await expect(cards).toHaveCount(6)
  await nav.getByRole('button', { name: 'Previous' }).click()
  await expect(cards.first().locator('h3')).toHaveText('Kawasaki 1')

  await page.locator('select').first().selectOption('vehicle')
  await expect(page.getByText(/10 results/)).toBeVisible()
  await expect(cards).toHaveCount(6)

  await page.getByRole('link', { name: 'Sign Up', exact: true }).click()
  await expect(page).toHaveURL(/\/signup$/)
  await expect(page.getByRole('heading', { name: /Create your account/i })).toBeVisible()

  await page.getByRole('button', { name: /Create account/i }).click()
  await expect(page.getByText('Full name is required')).toBeVisible()
  await expect(page.getByText('Email is required')).toBeVisible()
  await expect(page.getByText('Phone number is required')).toBeVisible()
  await expect(page.getByText('Password is required')).toBeVisible()

  await page.getByLabel('Full name').fill('Abdul Rahman')
  await page.getByLabel('Full name').blur()
  await expect(page.getByText('Full name is required')).toHaveCount(0)

  await page.getByLabel('Email address').fill('abdul@example.com')
  await page.getByLabel('Email address').blur()
  await expect(page.getByText('Email is required')).toHaveCount(0)

  await page.getByLabel('Phone number').fill('+1 (555) 123-4567')
  await page.getByLabel('Phone number').blur()
  await expect(page.getByText('Phone number is required')).toHaveCount(0)
  await expect(page.getByText('Enter a valid phone number')).toHaveCount(0)

  await page.getByLabel('Password', { exact: true }).fill('Str0ng!Pass')
  await page.getByLabel('Password', { exact: true }).blur()
  await expect(page.getByText('Password is required')).toHaveCount(0)

  await expect(page.getByText(/Excellent|Strong/)).toBeVisible()

  await page.getByRole('button', { name: 'Terms' }).click()
  const termsDialog = page.getByRole('dialog')
  await expect(termsDialog.getByRole('heading', { name: 'Terms of Service' })).toBeVisible()
  await termsDialog.getByRole('button', { name: /I understand/i }).click()
  await expect(page.getByRole('dialog')).toHaveCount(0)

  await page.getByRole('button', { name: 'Privacy Policy' }).click()
  const privacyDialog = page.getByRole('dialog')
  await expect(privacyDialog.getByRole('heading', { name: 'Privacy Policy' })).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(page.getByRole('dialog')).toHaveCount(0)

  await page.getByRole('button', { name: /Create account/i }).click()
  const status = page.getByRole('status')
  await expect(status).toBeVisible()
  await expect(status).toContainText('Welcome aboard, Abdul!')
  await expect(status).toContainText('abdul@example.com')

  await page.getByRole('link', { name: /Sign in instead/i }).click()
  await expect(page).toHaveURL(/\/signin$/)
  await expect(page.getByRole('heading', { name: /Welcome back/i })).toBeVisible()

  const signinEmail = page.getByLabel('Email address')
  await signinEmail.fill('abdul@example.com')
  await expect(signinEmail).toHaveValue('abdul@example.com')
  await signinEmail.blur()
  await page.getByRole('button', { name: /Forgot password/i }).click()
  const forgotDialog = page.getByRole('dialog')
  await expect(forgotDialog.getByRole('heading', { name: /Reset your password/i })).toBeVisible()
  await expect(forgotDialog.getByLabel('Email address')).toHaveValue('abdul@example.com')

  await forgotDialog.getByRole('button', { name: /Send reset link/i }).click()
  await expect(forgotDialog.getByRole('status')).toBeVisible()
  await expect(forgotDialog.getByRole('status')).toContainText('abdul@example.com')

  await forgotDialog.getByRole('button', { name: /Done/i }).click()
  await expect(page.getByRole('dialog')).toHaveCount(0)
  await page.getByLabel('Password', { exact: true }).fill('Secret123')
  await page.getByRole('button', { name: /^Sign in$/ }).click()
  const signinStatus = page.getByRole('status')
  await expect(signinStatus).toBeVisible()
  await expect(signinStatus).toContainText('Signed in')
  await expect(signinStatus).toContainText('abdul@example.com')

  await page.getByRole('link', { name: 'Inventory', exact: true }).click()
  await expect(page).toHaveURL(/\/inventory$/)
  await expect(page.getByRole('dialog')).toHaveCount(0)
  await expect(page.getByRole('heading', { level: 1 })).toContainText(/Find the car/i)
  await expect(page.locator('main article').first()).toBeVisible()
})
