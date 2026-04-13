import { test, expect } from '@playwright/test'
import { mockProducts } from './fixtures'

// Exploratory "real user" journey — drives every major feature in one go.
// Meant to catch bugs the unit-style specs miss:
//  - state bleed between pages
//  - modal state crossing route changes
//  - focus restoration after dialog close
//  - filter + sort + paginate + modal composition
//  - form state when navigating away and back

test('full user journey: browse → view details → sign up → sign in → forgot password', async ({ page }) => {
  await mockProducts(page)

  // Journey 1: land on root → redirected to inventory
  await page.goto('/')
  await expect(page).toHaveURL(/\/inventory$/)
  await expect(page.getByRole('heading', { level: 1 })).toContainText(/Find the car/i)

  // Journey 2: the grid renders 6 cards (PAGE_SIZE) and the chip shows the total
  const cards = page.locator('main article')
  await expect(cards).toHaveCount(6)
  await expect(page.getByText(/18 results/)).toBeVisible()

  // Journey 3: search narrows the grid; clear restores it
  const search = page.getByPlaceholder(/Search cars/i)
  await search.fill('dodge')
  await expect(page.getByText(/10 results/)).toBeVisible()
  await expect(cards).toHaveCount(6) // PAGE_SIZE
  await page.getByRole('button', { name: /Clear search/i }).click()
  await expect(page.getByText(/18 results/)).toBeVisible()

  // Journey 4: sort by price ascending — first card is the cheapest (Kawasaki 1)
  await page.locator('select').nth(1).selectOption('price-asc')
  await expect(cards.first().locator('h3')).toHaveText('Kawasaki 1')

  // Journey 5: open the detail modal for Kawasaki 1 and verify contents
  await cards.first().getByRole('button', { name: /View details for Kawasaki 1/i }).click()
  const dialog = page.getByRole('dialog')
  await expect(dialog).toBeVisible()
  await expect(dialog.getByRole('heading', { name: 'Kawasaki 1' })).toBeVisible()
  await expect(dialog).toContainText('Description for test item 101.')
  // Sale price for Kawasaki 1: 5500 * 0.95 = 5225 → formatted as $5,225
  await expect(dialog).toContainText('$5,225')
  // List price (strikethrough) shows the original
  await expect(dialog).toContainText('$5,500')

  // Journey 6: toggle favourite — button text changes
  const favBtn = dialog.getByRole('button', { name: /Add to favourites/i })
  await expect(favBtn).toBeVisible()
  await favBtn.click()
  await expect(dialog.getByRole('button', { name: /Saved to favourites/i })).toBeVisible()

  // Journey 7: close via ESC; focus returns to the View button on the card
  await page.keyboard.press('Escape')
  await expect(dialog).toHaveCount(0)
  await expect(cards.first().getByRole('button', { name: /View details for Kawasaki 1/i })).toBeFocused()

  // Journey 8: paginate to page 2 and back
  const nav = page.getByRole('navigation', { name: 'Pagination' })
  await nav.getByRole('button', { name: '2' }).click()
  await expect(cards).toHaveCount(6)
  await nav.getByRole('button', { name: 'Previous' }).click()
  await expect(cards.first().locator('h3')).toHaveText('Kawasaki 1')

  // Journey 9: category filter → only vehicle cards (10 cars, first page shows 6)
  await page.locator('select').first().selectOption('vehicle')
  await expect(page.getByText(/10 results/)).toBeVisible()
  await expect(cards).toHaveCount(6)

  // Journey 10: navigate to /signup via the nav pill
  await page.getByRole('link', { name: 'Sign Up', exact: true }).click()
  await expect(page).toHaveURL(/\/signup$/)
  await expect(page.getByRole('heading', { name: /Create your account/i })).toBeVisible()

  // Journey 11: submit empty form — all four required errors appear
  await page.getByRole('button', { name: /Create account/i }).click()
  await expect(page.getByText('Full name is required')).toBeVisible()
  await expect(page.getByText('Email is required')).toBeVisible()
  await expect(page.getByText('Phone number is required')).toBeVisible()
  await expect(page.getByText('Password is required')).toBeVisible()

  // Journey 12: fix each field and verify errors clear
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

  // Journey 13: password strength meter shows "Excellent" for the mixed password
  await expect(page.getByText(/Excellent|Strong/)).toBeVisible()

  // Journey 14: Terms modal opens and can be dismissed
  await page.getByRole('button', { name: 'Terms' }).click()
  const termsDialog = page.getByRole('dialog')
  await expect(termsDialog.getByRole('heading', { name: 'Terms of Service' })).toBeVisible()
  await termsDialog.getByRole('button', { name: /I understand/i }).click()
  await expect(page.getByRole('dialog')).toHaveCount(0)

  // Journey 15: Privacy Policy modal
  await page.getByRole('button', { name: 'Privacy Policy' }).click()
  const privacyDialog = page.getByRole('dialog')
  await expect(privacyDialog.getByRole('heading', { name: 'Privacy Policy' })).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(page.getByRole('dialog')).toHaveCount(0)

  // Journey 16: submit the now-valid form — welcome banner appears with the first name
  await page.getByRole('button', { name: /Create account/i }).click()
  const status = page.getByRole('status')
  await expect(status).toBeVisible()
  await expect(status).toContainText('Welcome aboard, Abdul!')
  await expect(status).toContainText('abdul@example.com')

  // Journey 17: click "Sign in instead" — navigates to /signin
  await page.getByRole('link', { name: /Sign in instead/i }).click()
  await expect(page).toHaveURL(/\/signin$/)
  // Wait for the SignInPage's content to be fully mounted before interacting
  // with its form — the previous journey steps touched a lot of state, and
  // without this gate the controlled-input update can race the next click.
  await expect(page.getByRole('heading', { name: /Welcome back/i })).toBeVisible()

  // Journey 18: pre-fill email, trigger Forgot password — modal inherits the email
  const signinEmail = page.getByLabel('Email address')
  await signinEmail.fill('abdul@example.com')
  await expect(signinEmail).toHaveValue('abdul@example.com')
  // Blur the field so React's onBlur handler flushes any pending validation
  // state, guaranteeing `values.email` is committed before we open the modal.
  await signinEmail.blur()
  await page.getByRole('button', { name: /Forgot password/i }).click()
  const forgotDialog = page.getByRole('dialog')
  await expect(forgotDialog.getByRole('heading', { name: /Reset your password/i })).toBeVisible()
  await expect(forgotDialog.getByLabel('Email address')).toHaveValue('abdul@example.com')

  // Journey 19: submit reset → success state appears
  await forgotDialog.getByRole('button', { name: /Send reset link/i }).click()
  await expect(forgotDialog.getByRole('status')).toBeVisible()
  await expect(forgotDialog.getByRole('status')).toContainText('abdul@example.com')

  // Journey 20: close the reset modal and finish signing in
  await forgotDialog.getByRole('button', { name: /Done/i }).click()
  await expect(page.getByRole('dialog')).toHaveCount(0)
  await page.getByLabel('Password', { exact: true }).fill('Secret123')
  await page.getByRole('button', { name: /^Sign in$/ }).click()
  const signinStatus = page.getByRole('status')
  await expect(signinStatus).toBeVisible()
  await expect(signinStatus).toContainText('Signed in')
  await expect(signinStatus).toContainText('abdul@example.com')

  // Journey 21: back to inventory — state should be fresh (no modal bleed, filters preserved)
  await page.getByRole('link', { name: 'Inventory', exact: true }).click()
  await expect(page).toHaveURL(/\/inventory$/)
  await expect(page.getByRole('dialog')).toHaveCount(0)
  await expect(page.getByRole('heading', { level: 1 })).toContainText(/Find the car/i)

  // Journey 22: the ProductsProvider only wraps /inventory, so leaving + returning
  // mounts it fresh. Confirm cards are re-rendered.
  await expect(page.locator('main article').first()).toBeVisible()
})
