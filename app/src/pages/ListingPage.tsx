import { useMemo, useState } from 'react'
import { AnimatePresence } from 'framer-motion'
import { useProducts } from '../context/ProductsContext'
import { useDebounce } from '../hooks/useDebounce'
import { ProductCard } from '../components/ProductCard'
import { ProductDetailModal } from '../components/ProductDetailModal'
import { SearchSortBar } from '../components/SearchSortBar'
import { Pagination } from '../components/Pagination'
import { LoadingGrid, ErrorState, EmptyState } from '../components/States'
import type { Product, SortKey } from '../lib/types'
import { salePrice } from '../lib/price'

const PAGE_SIZE = 6

export function ListingPage() {
  const { products, status, error, refetch, categories } = useProducts()

  const [search, setSearch] = useState('')
  const [sort, setSort] = useState<SortKey>('name-asc')
  const [category, setCategory] = useState('')
  const [page, setPage] = useState(1)
  const [viewed, setViewed] = useState<Product | null>(null)

  const debouncedSearch = useDebounce(search, 280)

  const filtered = useMemo(() => {
    const q = debouncedSearch.trim().toLowerCase()
    let list = products
    if (category) list = list.filter((p) => p.category === category)
    if (q) {
      list = list.filter(
        (p) =>
          p.title.toLowerCase().includes(q) ||
          p.brand?.toLowerCase().includes(q) ||
          p.category.toLowerCase().includes(q),
      )
    }
    return [...list].sort(bySort(sort))
  }, [products, debouncedSearch, sort, category])

  const filterKey = `${debouncedSearch}|${sort}|${category}`
  const [lastKey, setLastKey] = useState(filterKey)
  if (filterKey !== lastKey) {
    setLastKey(filterKey)
    setPage(1)
  }

  const pageCount = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE))
  const safePage = Math.min(page, pageCount)
  const current = filtered.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE)

  return (
    <div className="flex flex-col gap-8">
      <Hero total={products.length} />

      <SearchSortBar
        search={search}
        onSearchChange={setSearch}
        sort={sort}
        onSortChange={setSort}
        category={category}
        onCategoryChange={setCategory}
        categories={categories}
        resultCount={filtered.length}
      />

      {status === 'loading' && <LoadingGrid />}

      {status === 'error' && (
        <ErrorState message={error ?? 'Unable to load inventory'} onRetry={refetch} />
      )}

      {status === 'success' && filtered.length === 0 && <EmptyState query={debouncedSearch} />}

      {status === 'success' && filtered.length > 0 && (
        <>
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            <AnimatePresence mode="popLayout">
              {current.map((p) => (
                <ProductCard key={p.id} product={p} onView={setViewed} />
              ))}
            </AnimatePresence>
          </div>
          <Pagination page={safePage} pageCount={pageCount} onPageChange={setPage} />
        </>
      )}

      <ProductDetailModal product={viewed} onClose={() => setViewed(null)} />
    </div>
  )
}

function Hero({ total }: { total: number }) {
  return (
    <section className="glass-strong relative overflow-hidden rounded-3xl p-8 sm:p-12">
      <div className="pointer-events-none absolute -right-20 -top-20 h-80 w-80 rounded-full bg-gradient-to-br from-brand-500/40 to-accent-500/30 blur-3xl" />
      <div className="relative flex flex-col gap-5 md:max-w-2xl">
        <div className="flex items-center gap-2">
          <span className="chip">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
            Live inventory
          </span>
          {total > 0 && <span className="chip">{total} vehicles in stock</span>}
        </div>
        <h1 className="text-4xl font-semibold leading-tight sm:text-5xl lg:text-6xl">
          <span className="gradient-text">Find the car</span>
          <br />
          <span className="text-white">that moves you.</span>
        </h1>
        <p className="max-w-xl text-base text-ink-300 sm:text-lg">
          Browse our lineup of cars and motorcycles — filter by category, sort by price or rating, and jump straight to the one that fits.
        </p>
      </div>
    </section>
  )
}

function bySort(key: SortKey): (a: Product, b: Product) => number {
  switch (key) {
    case 'name-asc':
      return (a, b) => a.title.localeCompare(b.title)
    case 'name-desc':
      return (a, b) => b.title.localeCompare(a.title)
    case 'price-asc':
      return (a, b) => salePrice(a) - salePrice(b)
    case 'price-desc':
      return (a, b) => salePrice(b) - salePrice(a)
    case 'rating-desc':
      return (a, b) => b.rating - a.rating
  }
}
