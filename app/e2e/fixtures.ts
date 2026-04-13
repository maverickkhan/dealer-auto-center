import type { Page } from '@playwright/test'

type Product = {
  id: number
  title: string
  description: string
  category: string
  price: number
  discountPercentage: number
  rating: number
  stock: number
  brand?: string
  thumbnail: string
  images: string[]
}

function makeProduct(i: number, overrides: Partial<Product> = {}): Product {
  return {
    id: i,
    title: `Test Item ${i}`,
    description: `Description for test item ${i}.`,
    category: 'vehicle',
    price: 20_000 + i * 1000,
    discountPercentage: 5,
    rating: 3 + (i % 3),
    stock: 10,
    brand: 'TestBrand',
    thumbnail: 'https://dummyjson.com/image/i/products/1/thumbnail.jpg',
    images: ['https://dummyjson.com/image/i/products/1/1.jpg'],
    ...overrides,
  }
}

export function buildFixtureProducts(): Product[] {
  const cars: Product[] = []
  for (let i = 1; i <= 10; i++) {
    cars.push(
      makeProduct(i, {
        title: `Dodge ${i}`,
        category: 'vehicle',
        price: 20_000 + i * 1000,
        brand: 'Dodge',
      }),
    )
  }
  const bikes: Product[] = []
  for (let i = 1; i <= 8; i++) {
    bikes.push(
      makeProduct(i + 100, {
        title: `Kawasaki ${i}`,
        category: 'motorcycle',
        price: 5_000 + i * 500,
        brand: 'Kawasaki',
      }),
    )
  }
  return [...cars, ...bikes]
}

export async function mockProducts(page: Page, items = buildFixtureProducts()) {
  const handler = (categorySlug: string) => async (route: import('@playwright/test').Route) => {
    const products = items.filter((p) => p.category === categorySlug)
    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify({
        products,
        total: products.length,
        skip: 0,
        limit: products.length,
      }),
    })
  }
  await page.route('**/dummyjson.com/products/category/vehicle**', handler('vehicle'))
  await page.route('**/dummyjson.com/products/category/motorcycle**', handler('motorcycle'))
}
