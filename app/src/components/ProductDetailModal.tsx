import { useState } from 'react'
import type { Product } from '../lib/types'
import { fmtPrice, fmtRating } from '../lib/format'
import { salePrice } from '../lib/price'
import { Modal } from './Modal'

export function ProductDetailModal({
  product,
  onClose,
}: {
  product: Product | null
  onClose: () => void
}) {
  const [favourited, setFavourited] = useState(false)
  const sale = product ? salePrice(product) : 0
  const hasDiscount = product ? product.discountPercentage > 0 : false

  // Reset the favourite state whenever the modal transitions between products
  // so the state doesn't leak across different cards. Derived-state pattern.
  const [lastProductId, setLastProductId] = useState<number | null>(product?.id ?? null)
  if (product && product.id !== lastProductId) {
    setLastProductId(product.id)
    setFavourited(false)
  }
  if (!product && lastProductId !== null) {
    setLastProductId(null)
  }

  return (
    <Modal
      open={Boolean(product)}
      onClose={onClose}
      size="lg"
      title={product?.title ?? ''}
      description={product?.category.replace(/-/g, ' ')}
      footer={
        <>
          <button
            type="button"
            onClick={onClose}
            className="inline-flex items-center rounded-xl border border-white/10 bg-white/5 px-4 py-2 text-sm font-medium text-ink-200 hover:border-white/20 hover:bg-white/10 hover:text-white"
          >
            Close
          </button>
          <button
            type="button"
            onClick={() => setFavourited((v) => !v)}
            aria-pressed={favourited}
            className={`btn-primary ${favourited ? 'saturate-75' : ''}`}
          >
            {favourited ? (
              <>
                <svg
                  className="h-4 w-4"
                  viewBox="0 0 24 24"
                  fill="currentColor"
                  aria-hidden="true"
                >
                  <path d="M12 21s-8-5.5-8-11a5 5 0 0 1 9-3 5 5 0 0 1 9 3c0 5.5-8 11-8 11h-2Z" />
                </svg>
                Saved to favourites
              </>
            ) : (
              <>
                <svg
                  className="h-4 w-4"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M12 21s-8-5.5-8-11a5 5 0 0 1 9-3 5 5 0 0 1 9 3c0 5.5-8 11-8 11h-2Z" />
                </svg>
                Add to favourites
              </>
            )}
          </button>
        </>
      }
    >
      {product && (
        <div className="flex flex-col gap-6">
          <div className="relative aspect-[16/9] overflow-hidden rounded-2xl bg-gradient-to-br from-ink-800 to-ink-900">
            <img
              src={product.thumbnail}
              alt={product.title}
              className="h-full w-full object-cover"
            />
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-ink-950/60 via-transparent to-transparent" />
            <div className="absolute right-3 top-3 flex items-center gap-1 rounded-full bg-black/60 px-2.5 py-1 text-xs font-semibold text-white backdrop-blur">
              ★ {fmtRating(product.rating)}
            </div>
          </div>

          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <div className="text-xs uppercase tracking-[0.18em] text-ink-400">Price</div>
              <div className="mt-1 flex items-baseline gap-3">
                <span className="text-3xl font-bold text-white">{fmtPrice(sale)}</span>
                {hasDiscount && (
                  <span className="text-sm text-ink-400 line-through">{fmtPrice(product.price)}</span>
                )}
                {hasDiscount && (
                  <span className="rounded-full bg-gradient-to-r from-accent-500 to-accent-400 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-white">
                    −{Math.round(product.discountPercentage)}%
                  </span>
                )}
              </div>
            </div>
            <div className="flex flex-wrap gap-2">
              {product.brand && <span className="chip">{product.brand}</span>}
              <span className="chip">{product.stock} in stock</span>
            </div>
          </div>

          <div>
            <div className="text-xs uppercase tracking-[0.18em] text-ink-400">Description</div>
            <p className="mt-2 text-sm leading-relaxed text-ink-200">{product.description}</p>
          </div>
        </div>
      )}
    </Modal>
  )
}
