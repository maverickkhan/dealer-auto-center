import { test, expect } from '@playwright/test'
import type { Page } from '@playwright/test'
import { mockProducts } from './fixtures'

async function goto(page: Page, path: string) {
  await page.goto(path, { waitUntil: 'domcontentloaded' })
}

const cards = (page: Page) => page.locator('main article')

test.describe('Layout', () => {
  test.beforeEach(async ({ page }) => {
    await mockProducts(page)
  })

  test('root redirects to /inventory and renders header+hero', async ({ page }) => {
    await goto(page, '/')
    await expect(page).toHaveURL(/\/inventory$/)
    await expect(page.getByRole('link', { name: /DealersAuto/i })).toBeVisible()
    await expect(page.getByRole('heading', { level: 1 })).toContainText(/Find the car/i)
  })

  test('nav pill moves between Inventory and Sign Up', async ({ page }) => {
    await goto(page, '/inventory')
    await page.getByRole('link', { name: 'Sign Up', exact: true }).click()
    await expect(page).toHaveURL(/\/signup$/)
    await expect(page.getByRole('heading', { name: /Create your account/i })).toBeVisible()

    await page.getByRole('link', { name: 'Inventory', exact: true }).click()
    await expect(page).toHaveURL(/\/inventory$/)
  })

  test('unknown route redirects to /inventory', async ({ page }) => {
    await goto(page, '/does-not-exist')
    await expect(page).toHaveURL(/\/inventory$/)
  })
})

test.describe('Listing page', () => {
  test.beforeEach(async ({ page }) => {
    await mockProducts(page)
    await goto(page, '/inventory')
    await expect(cards(page).first()).toBeVisible({ timeout: 10_000 })
  })

  test('renders 6 product cards on first page (PAGE_SIZE)', async ({ page }) => {
    await expect(cards(page)).toHaveCount(6)
    const first = cards(page).first()
    await expect(first.locator('h3')).toBeVisible()
    await expect(first.locator('img')).toHaveAttribute('src', /https?:\/\//)
    await expect(first.getByText(/^\$\d/).first()).toBeVisible()
  })

  test('result count chip shows 18 total (10 cars + 8 motorcycles)', async ({ page }) => {
    await expect(page.getByText(/18 results/)).toBeVisible()
  })

  test('debounced search filters the grid', async ({ page }) => {
    await page.getByPlaceholder(/Search cars/i).fill('kawasaki')
    // Use exact-text match — "/8 results/" would also match "18 results".
    await expect(page.getByText('8 results', { exact: true })).toBeVisible()
    // PAGE_SIZE is 6, so page 1 shows 6 of the 8 matches.
    await expect(cards(page)).toHaveCount(6)
    const titles = await cards(page).locator('h3').allTextContents()
    titles.forEach((t) => expect(t.toLowerCase()).toContain('kawasaki'))
  })

  test('clearing search restores full list', async ({ page }) => {
    const search = page.getByPlaceholder(/Search cars/i)
    await search.fill('dodge')
    await expect(page.getByText(/10 results/)).toBeVisible()
    // 10 matches but PAGE_SIZE=6 → first page shows 6.
    await expect(cards(page)).toHaveCount(6)

    await page.getByRole('button', { name: /Clear search/i }).click()
    await expect(page.getByText(/18 results/)).toBeVisible()
    await expect(cards(page)).toHaveCount(6) // back to PAGE_SIZE
  })

  test('sort uses SALE price, not list price (regression for discount bug)', async ({ page }) => {
    // Custom fixture: varying discounts so list-price vs sale-price orderings differ.
    const cars = [
      { id: 101, title: 'Alpha', description: 'a', category: 'vehicle',
        price: 100, discountPercentage: 50, rating: 4, stock: 10, brand: 'B',
        thumbnail: 'https://dummyjson.com/image/i/products/1/thumbnail.jpg', images: [] },
      { id: 102, title: 'Beta', description: 'b', category: 'vehicle',
        price: 80, discountPercentage: 0, rating: 4, stock: 10, brand: 'B',
        thumbnail: 'https://dummyjson.com/image/i/products/1/thumbnail.jpg', images: [] },
      { id: 103, title: 'Gamma', description: 'c', category: 'vehicle',
        price: 120, discountPercentage: 20, rating: 4, stock: 10, brand: 'B',
        thumbnail: 'https://dummyjson.com/image/i/products/1/thumbnail.jpg', images: [] },
    ]
    // Override both category endpoints from the beforeEach mock. The app fetches
    // both; we give it 3 vehicles and 0 motorcycles.
    await page.unroute('**/dummyjson.com/products/category/vehicle**')
    await page.unroute('**/dummyjson.com/products/category/motorcycle**')
    await page.route('**/dummyjson.com/products/category/vehicle**', async (route) =>
      route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({ products: cars, total: cars.length, skip: 0, limit: cars.length }),
      }),
    )
    await page.route('**/dummyjson.com/products/category/motorcycle**', async (route) =>
      route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({ products: [], total: 0, skip: 0, limit: 0 }),
      }),
    )
    await page.reload({ waitUntil: 'domcontentloaded' })
    await expect(cards(page)).toHaveCount(3)

    // Sale prices: Alpha=$50, Beta=$80, Gamma=$96. List prices: Beta=$80, Alpha=$100, Gamma=$120.
    // Ascending by SALE should produce Alpha, Beta, Gamma (not Beta, Alpha, Gamma).
    await page.locator('select').nth(1).selectOption('price-asc')
    await expect(cards(page).nth(0).locator('h3')).toHaveText('Alpha')
    await expect(cards(page).nth(1).locator('h3')).toHaveText('Beta')
    await expect(cards(page).nth(2).locator('h3')).toHaveText('Gamma')

    // Descending by SALE should produce Gamma, Beta, Alpha.
    await page.locator('select').nth(1).selectOption('price-desc')
    await expect(cards(page).nth(0).locator('h3')).toHaveText('Gamma')
    await expect(cards(page).nth(1).locator('h3')).toHaveText('Beta')
    await expect(cards(page).nth(2).locator('h3')).toHaveText('Alpha')
  })

  test('sort by price ascending orders cards cheapest first', async ({ page }) => {
    await page.locator('select').nth(1).selectOption('price-asc')
    await expect(cards(page)).toHaveCount(6)
    // Cheapest item is Kawasaki 1 = $5500 (5500 * 0.95 = $5,225 sale)
    await expect(cards(page).first().locator('h3')).toHaveText('Kawasaki 1')

    const prices = await page.$$eval('main article .text-2xl', (nodes) =>
      nodes.map((n) => parseFloat((n.textContent || '').replace(/[^0-9.]/g, ''))),
    )
    for (let i = 1; i < prices.length; i++) {
      expect(prices[i]).toBeGreaterThanOrEqual(prices[i - 1])
    }
  })

  test('sort by price descending orders cards priciest first', async ({ page }) => {
    await page.locator('select').nth(1).selectOption('price-desc')
    await expect(cards(page)).toHaveCount(6)
    // Priciest is Dodge 10 = $30,000 ($28,500 sale)
    await expect(cards(page).first().locator('h3')).toHaveText('Dodge 10')

    const prices = await page.$$eval('main article .text-2xl', (nodes) =>
      nodes.map((n) => parseFloat((n.textContent || '').replace(/[^0-9.]/g, ''))),
    )
    for (let i = 1; i < prices.length; i++) {
      expect(prices[i]).toBeLessThanOrEqual(prices[i - 1])
    }
  })

  test('category filter narrows to vehicle only', async ({ page }) => {
    await page.locator('select').first().selectOption('vehicle')
    await expect(page.getByText(/10 results/)).toBeVisible()
    // 10 matches, PAGE_SIZE=6 → first page shows 6.
    await expect(cards(page)).toHaveCount(6)
    const categories = await cards(page).locator('.text-brand-300').allTextContents()
    categories.forEach((c) => expect(c.trim().toLowerCase()).toBe('vehicle'))
  })

  test('category filter narrows to motorcycle only', async ({ page }) => {
    await page.locator('select').first().selectOption('motorcycle')
    await expect(page.getByText('8 results', { exact: true })).toBeVisible()
    await expect(cards(page)).toHaveCount(6)
  })

  test('pagination: navigate to page 2 and back', async ({ page }) => {
    const nav = page.getByRole('navigation', { name: 'Pagination' })
    await expect(nav).toBeVisible()
    await expect(cards(page)).toHaveCount(6)
    const firstTitles = await cards(page).locator('h3').allTextContents()

    await nav.getByRole('button', { name: '2' }).click()
    await expect(cards(page).first().locator('h3')).not.toHaveText(firstTitles[0])
    await expect(cards(page)).toHaveCount(6)

    await nav.getByRole('button', { name: 'Previous' }).click()
    await expect(cards(page).first().locator('h3')).toHaveText(firstTitles[0])
    await expect(cards(page)).toHaveCount(6)
  })

  test('empty state when search has no matches', async ({ page }) => {
    await page.getByPlaceholder(/Search cars/i).fill('zzzzznomatchquery')
    await expect(page.getByRole('heading', { name: /No matches found/i })).toBeVisible()
  })
})

test.describe('Listing page error state', () => {
  test('shows error UI and recovers on retry', async ({ page }) => {
    const VEHICLE = '**/dummyjson.com/products/category/vehicle**'
    const MOTORCYCLE = '**/dummyjson.com/products/category/motorcycle**'

    // Phase 1: abort both category fetches. React StrictMode double-mounts the
    // effect in dev, so we must reject every request until we explicitly swap.
    await page.route(VEHICLE, (route) => route.abort('failed'))
    await page.route(MOTORCYCLE, (route) => route.abort('failed'))

    await goto(page, '/inventory')
    await expect(page.getByRole('heading', { name: /Something broke/i })).toBeVisible({
      timeout: 10_000,
    })

    // Phase 2: swap the handlers to serve success payloads, then retry.
    await page.unroute(VEHICLE)
    await page.unroute(MOTORCYCLE)
    await page.route(VEHICLE, async (route) =>
      route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          products: [
            {
              id: 1,
              title: 'Recovered Vehicle',
              description: 'After retry.',
              category: 'vehicle',
              price: 19999,
              discountPercentage: 0,
              rating: 4.5,
              stock: 10,
              brand: 'TestBrand',
              thumbnail: 'https://dummyjson.com/image/i/products/1/thumbnail.jpg',
              images: [],
            },
          ],
          total: 1,
          skip: 0,
          limit: 1,
        }),
      }),
    )
    await page.route(MOTORCYCLE, async (route) =>
      route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({ products: [], total: 0, skip: 0, limit: 0 }),
      }),
    )

    await page.getByRole('button', { name: /Try again/i }).click()
    await expect(page.getByText('Recovered Vehicle')).toBeVisible({ timeout: 10_000 })
  })
})

test.describe('Form page', () => {
  test.beforeEach(async ({ page }) => {
    await goto(page, '/signup')
  })

  test('empty submit reveals all four errors', async ({ page }) => {
    await page.getByRole('button', { name: /Create account/i }).click()
    await expect(page.getByText('Full name is required')).toBeVisible()
    await expect(page.getByText('Email is required')).toBeVisible()
    await expect(page.getByText('Phone number is required')).toBeVisible()
    await expect(page.getByText('Password is required')).toBeVisible()
  })

  test('invalid email shows inline error, valid email clears it', async ({ page }) => {
    const email = page.getByLabel('Email address')
    await email.fill('not-an-email')
    await email.blur()
    await expect(page.getByText('Enter a valid email address')).toBeVisible()

    await email.fill('someone@example.com')
    await expect(page.getByText('Enter a valid email address')).toHaveCount(0)
  })

  test('short password shows minimum-length error', async ({ page }) => {
    const pw = page.getByLabel('Password', { exact: true })
    await pw.fill('abc')
    await pw.blur()
    await expect(page.getByText('Password must be at least 6 characters')).toBeVisible()
  })

  test('invalid phone number shows error', async ({ page }) => {
    const phone = page.getByLabel('Phone number')
    await phone.fill('abc')
    await phone.blur()
    await expect(page.getByText('Enter a valid phone number')).toBeVisible()
  })

  test('phone regex rejects +()---- (no real digits)', async ({ page }) => {
    const phone = page.getByLabel('Phone number')
    await phone.fill('+()----')
    await phone.blur()
    await expect(page.getByText('Enter a valid phone number')).toBeVisible()
  })

  test('phone regex rejects too few digits', async ({ page }) => {
    const phone = page.getByLabel('Phone number')
    await phone.fill('+123')
    await phone.blur()
    await expect(page.getByText('Enter a valid phone number')).toBeVisible()
  })

  test('phone regex accepts formatted real number', async ({ page }) => {
    const phone = page.getByLabel('Phone number')
    await phone.fill('+1 (555) 123-4567')
    await phone.blur()
    await expect(page.getByText('Enter a valid phone number')).toHaveCount(0)
  })

  test('password visibility toggle swaps input type', async ({ page }) => {
    const pw = page.getByLabel('Password', { exact: true })
    await pw.fill('Secret123')
    await expect(pw).toHaveAttribute('type', 'password')
    await page.getByRole('button', { name: /Show password/i }).click()
    await expect(pw).toHaveAttribute('type', 'text')
    await page.getByRole('button', { name: /Hide password/i }).click()
    await expect(pw).toHaveAttribute('type', 'password')
  })

  test('valid form submission shows success banner', async ({ page }) => {
    await page.getByLabel('Full name').fill('Abdul Tester')
    await page.getByLabel('Email address').fill('abdul@example.com')
    await page.getByLabel('Phone number').fill('+1 555 123 4567')
    await page.getByLabel('Password', { exact: true }).fill('Secret123')
    await page.getByRole('button', { name: /Create account/i }).click()

    await expect(page.getByRole('status')).toBeVisible()
    await expect(page.getByRole('status')).toContainText(/Welcome aboard, Abdul/i)
    await expect(page.getByRole('status')).toContainText('abdul@example.com')
  })

  test('editing after success dismisses the banner', async ({ page }) => {
    await page.getByLabel('Full name').fill('Abdul Tester')
    await page.getByLabel('Email address').fill('abdul@example.com')
    await page.getByLabel('Phone number').fill('+1 555 123 4567')
    await page.getByLabel('Password', { exact: true }).fill('Secret123')
    await page.getByRole('button', { name: /Create account/i }).click()
    await expect(page.getByRole('status')).toBeVisible()

    await page.getByLabel('Full name').fill('Abdul Edited')
    await expect(page.getByRole('status')).toHaveCount(0)
  })
})

test.describe('Sign in page', () => {
  test.beforeEach(async ({ page }) => {
    await goto(page, '/signin')
  })

  test('renders heading and fields', async ({ page }) => {
    await expect(page.getByRole('heading', { name: /Welcome back/i })).toBeVisible()
    await expect(page.getByLabel('Email address')).toBeVisible()
    await expect(page.getByLabel('Password', { exact: true })).toBeVisible()
  })

  test('empty submit reveals email + password errors', async ({ page }) => {
    await page.getByRole('button', { name: /^Sign in$/ }).click()
    await expect(page.getByText('Email is required')).toBeVisible()
    await expect(page.getByText('Password is required')).toBeVisible()
  })

  test('invalid email shows error', async ({ page }) => {
    const email = page.getByLabel('Email address')
    await email.fill('bad-email')
    await email.blur()
    await expect(page.getByText('Enter a valid email address')).toBeVisible()
  })

  test('short password shows error', async ({ page }) => {
    const pw = page.getByLabel('Password', { exact: true })
    await pw.fill('abc')
    await pw.blur()
    await expect(page.getByText('Password must be at least 6 characters')).toBeVisible()
  })

  test('valid sign-in shows success banner', async ({ page }) => {
    await page.getByLabel('Email address').fill('demo@dealersauto.com')
    await page.getByLabel('Password', { exact: true }).fill('password123')
    await page.getByRole('button', { name: /^Sign in$/ }).click()
    await expect(page.getByRole('status')).toBeVisible()
    await expect(page.getByRole('status')).toContainText('Signed in')
    await expect(page.getByRole('status')).toContainText('demo@dealersauto.com')
  })

  test('"Create an account" link navigates to /signup', async ({ page }) => {
    await page.getByRole('link', { name: /Create an account/i }).click()
    await expect(page).toHaveURL(/\/signup$/)
  })
})

test.describe('Signup ↔ Signin cross-link', () => {
  test('"Sign in instead" link on signup goes to /signin', async ({ page }) => {
    await goto(page, '/signup')
    await page.getByRole('link', { name: /Sign in instead/i }).click()
    await expect(page).toHaveURL(/\/signin$/)
    await expect(page.getByRole('heading', { name: /Welcome back/i })).toBeVisible()
  })

  test('Terms and Privacy are real buttons (no dead href="#" anchors)', async ({ page }) => {
    await goto(page, '/signup')
    // These should be buttons, not anchors — clicking an anchor with href="#" would
    // append a # to the URL.
    await expect(page.getByRole('button', { name: 'Terms' })).toBeVisible()
    await expect(page.getByRole('button', { name: 'Privacy Policy' })).toBeVisible()
    // The anchor selector should find zero matches for these labels.
    await expect(page.getByRole('link', { name: 'Terms' })).toHaveCount(0)
  })

  test('Forgot password? is a real button on /signin', async ({ page }) => {
    await goto(page, '/signin')
    await expect(page.getByRole('button', { name: /Forgot password/i })).toBeVisible()
    await expect(page.getByRole('link', { name: /Forgot password/i })).toHaveCount(0)
  })
})

test.describe('Modals', () => {
  test('View button opens product-detail modal with the right product', async ({ page }) => {
    await mockProducts(page)
    await goto(page, '/inventory')
    await expect(cards(page).first()).toBeVisible({ timeout: 10_000 })

    // First card after name-asc is "Dodge 1" from the fixture
    await cards(page)
      .first()
      .getByRole('button', { name: /View details for Dodge 1/i })
      .click()

    const dialog = page.getByRole('dialog')
    await expect(dialog).toBeVisible()
    await expect(dialog.getByRole('heading', { name: 'Dodge 1' })).toBeVisible()
    // Description copy from the fixture
    await expect(dialog.getByText('Description for test item 1.')).toBeVisible()
  })

  test('product modal closes with ESC', async ({ page }) => {
    await mockProducts(page)
    await goto(page, '/inventory')
    await expect(cards(page).first()).toBeVisible({ timeout: 10_000 })
    await cards(page).first().getByRole('button', { name: /View details/i }).click()
    await expect(page.getByRole('dialog')).toBeVisible()

    await page.keyboard.press('Escape')
    await expect(page.getByRole('dialog')).toHaveCount(0)
  })

  test('product modal closes via the header Close icon button', async ({ page }) => {
    await mockProducts(page)
    await goto(page, '/inventory')
    await expect(cards(page).first()).toBeVisible({ timeout: 10_000 })
    await cards(page).first().getByRole('button', { name: /View details/i }).click()
    const dialog = page.getByRole('dialog')
    await expect(dialog).toBeVisible()

    await dialog.getByRole('button', { name: 'Close dialog' }).click()
    await expect(dialog).toHaveCount(0)
  })

  test('product modal closes via the footer Close button', async ({ page }) => {
    await mockProducts(page)
    await goto(page, '/inventory')
    await expect(cards(page).first()).toBeVisible({ timeout: 10_000 })
    await cards(page).first().getByRole('button', { name: /View details/i }).click()
    const dialog = page.getByRole('dialog')
    await expect(dialog).toBeVisible()

    await dialog.getByRole('button', { name: 'Close', exact: true }).click()
    await expect(dialog).toHaveCount(0)
  })

  test('Terms button opens a Terms of Service modal', async ({ page }) => {
    await goto(page, '/signup')
    await page.getByRole('button', { name: 'Terms' }).click()
    const dialog = page.getByRole('dialog')
    await expect(dialog).toBeVisible()
    await expect(dialog.getByRole('heading', { name: 'Terms of Service' })).toBeVisible()
  })

  test('Privacy Policy button opens a Privacy modal', async ({ page }) => {
    await goto(page, '/signup')
    await page.getByRole('button', { name: 'Privacy Policy' }).click()
    const dialog = page.getByRole('dialog')
    await expect(dialog).toBeVisible()
    await expect(dialog.getByRole('heading', { name: 'Privacy Policy' })).toBeVisible()
  })

  test('Forgot password opens a reset modal with email validation', async ({ page }) => {
    await goto(page, '/signin')
    await page.getByRole('button', { name: /Forgot password/i }).click()
    const dialog = page.getByRole('dialog')
    await expect(dialog).toBeVisible()
    await expect(dialog.getByRole('heading', { name: /Reset your password/i })).toBeVisible()

    // Invalid email → inline error inside the modal
    await dialog.getByLabel('Email address').fill('not-an-email')
    await dialog.getByRole('button', { name: /Send reset link/i }).click()
    await expect(dialog.getByText('Enter a valid email address')).toBeVisible()

    // Valid email → confirmation state
    await dialog.getByLabel('Email address').fill('abdul@example.com')
    await dialog.getByRole('button', { name: /Send reset link/i }).click()
    await expect(dialog.getByRole('status')).toBeVisible()
    await expect(dialog.getByRole('status')).toContainText('abdul@example.com')
  })

  test('Forgot password inherits the email already typed on /signin', async ({ page }) => {
    await goto(page, '/signin')
    await page.getByLabel('Email address').fill('already-typed@example.com')
    await page.getByRole('button', { name: /Forgot password/i }).click()
    const dialog = page.getByRole('dialog')
    await expect(dialog.getByLabel('Email address')).toHaveValue('already-typed@example.com')
  })
})

test.describe('Responsive', () => {
  test('mobile viewport renders single column grid', async ({ browser }) => {
    const ctx = await browser.newContext({ viewport: { width: 390, height: 844 } })
    const page = await ctx.newPage()
    await mockProducts(page)
    await goto(page, '/inventory')
    await expect(cards(page).first()).toBeVisible({ timeout: 10_000 })

    const first = cards(page).nth(0)
    const second = cards(page).nth(1)
    const boxA = await first.boundingBox()
    const boxB = await second.boundingBox()
    expect(boxA && boxB).toBeTruthy()
    // On mobile, second card should be BELOW the first (single column)
    expect(boxB!.y).toBeGreaterThan(boxA!.y + 100)

    await ctx.close()
  })
})
