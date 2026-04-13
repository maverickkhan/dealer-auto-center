import type { Product, ProductsResponse } from './types'

const BASE = 'https://dummyjson.com'

// DealersAutoCenter is a vehicle dealership, so we only fetch categories that
// match the brand: cars ("vehicle") + motorcycles. DummyJSON returns ~5 items
// per category, so the combined set is ~10 items — enough to exercise search,
// sort, category filter, and pagination (with PAGE_SIZE tuned accordingly).
const CATEGORIES = ['vehicle', 'motorcycle'] as const

export async function fetchProducts(signal?: AbortSignal): Promise<Product[]> {
  const responses = await Promise.all(
    CATEGORIES.map(async (c) => {
      const res = await fetch(`${BASE}/products/category/${c}?limit=50`, { signal })
      if (!res.ok) {
        throw new Error(`Failed to load ${c} (${res.status})`)
      }
      return (await res.json()) as ProductsResponse
    }),
  )
  return responses.flatMap((r) => r.products)
}
