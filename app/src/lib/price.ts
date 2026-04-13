import type { Product } from './types'

export function salePrice(p: Product): number {
  if (p.discountPercentage > 0) {
    return p.price * (1 - p.discountPercentage / 100)
  }
  return p.price
}
