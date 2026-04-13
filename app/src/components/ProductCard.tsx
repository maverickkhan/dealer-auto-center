import { motion } from 'framer-motion'
import { useCallback, useState } from 'react'
import type { Product } from '../lib/types'
import { fmtPrice, fmtRating } from '../lib/format'
import { salePrice } from '../lib/price'

export function ProductCard({
  product,
  onView,
}: {
  product: Product
  onView: (product: Product) => void
}) {
  const [loaded, setLoaded] = useState(false)
  const hasDiscount = product.discountPercentage > 0
  const sale = salePrice(product)

  // Callback ref runs synchronously when the <img> is attached. Cached images can
  // fire `load` before React wires up onLoad, so check `complete` here too.
  const imgRef = useCallback((node: HTMLImageElement | null) => {
    if (node?.complete && node.naturalWidth > 0) {
      setLoaded(true)
    }
  }, [])

  return (
    <motion.article
      layout
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -8 }}
      transition={{ duration: 0.35, ease: 'easeOut' }}
      whileHover={{ y: -4 }}
      className="group relative flex flex-col overflow-hidden rounded-3xl glass transition-all duration-300 hover:border-brand-400/40 hover:shadow-[0_30px_80px_-30px_rgba(58,102,255,0.6)]"
    >
      <div className="relative aspect-[4/3] overflow-hidden bg-gradient-to-br from-ink-800 to-ink-900">
        {!loaded && <div className="absolute inset-0 skeleton" />}
        <img
          ref={imgRef}
          src={product.thumbnail}
          alt={product.title}
          loading="lazy"
          onLoad={() => setLoaded(true)}
          onError={() => setLoaded(true)}
          className={`h-full w-full object-cover transition-all duration-700 group-hover:scale-110 ${
            loaded ? 'opacity-100 blur-0' : 'opacity-0 blur-md'
          }`}
        />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-ink-950/80 via-ink-950/10 to-transparent" />

        {product.discountPercentage > 0 && (
          <div className="absolute left-3 top-3 rounded-full bg-gradient-to-r from-accent-500 to-accent-400 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-white shadow-lg shadow-accent-500/40">
            −{Math.round(product.discountPercentage)}%
          </div>
        )}

        <div className="absolute right-3 top-3 flex items-center gap-1 rounded-full bg-black/60 px-2.5 py-1 text-xs font-semibold text-white backdrop-blur">
          <StarIcon />
          {fmtRating(product.rating)}
        </div>
      </div>

      <div className="flex flex-1 flex-col gap-3 p-5">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <div className="mb-1 text-[10px] font-semibold uppercase tracking-[0.18em] text-brand-300">
              {product.category.replace(/-/g, ' ')}
            </div>
            <h3 className="line-clamp-2 font-display text-lg font-semibold leading-tight text-white">
              {product.title}
            </h3>
          </div>
        </div>

        <p className="line-clamp-2 text-sm text-ink-300">{product.description}</p>

        <div className="mt-auto flex items-end justify-between pt-2">
          <div>
            <div className="text-2xl font-bold text-white">{fmtPrice(sale)}</div>
            {hasDiscount && (
              <div className="text-xs text-ink-400 line-through">{fmtPrice(product.price)}</div>
            )}
          </div>
          <button
            type="button"
            onClick={() => onView(product)}
            aria-label={`View details for ${product.title}`}
            className="inline-flex items-center gap-1.5 rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-xs font-semibold text-ink-100 transition-all hover:border-brand-400/60 hover:bg-brand-500/20 hover:text-white"
          >
            View
            <svg className="h-3 w-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
              <path d="M5 12h14M13 5l7 7-7 7" />
            </svg>
          </button>
        </div>
      </div>
    </motion.article>
  )
}

function StarIcon() {
  return (
    <svg className="h-3 w-3 text-yellow-400" viewBox="0 0 24 24" fill="currentColor">
      <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77 5.82 21l1.18-6.88-5-4.87 6.91-1.01L12 2z" />
    </svg>
  )
}
