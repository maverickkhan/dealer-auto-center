import type { SortKey } from '../lib/types'

type Props = {
  search: string
  onSearchChange: (v: string) => void
  sort: SortKey
  onSortChange: (v: SortKey) => void
  category: string
  onCategoryChange: (v: string) => void
  categories: string[]
  resultCount: number
}

const SORT_OPTIONS: { value: SortKey; label: string }[] = [
  { value: 'name-asc', label: 'Name A→Z' },
  { value: 'name-desc', label: 'Name Z→A' },
  { value: 'price-asc', label: 'Price Low→High' },
  { value: 'price-desc', label: 'Price High→Low' },
  { value: 'rating-desc', label: 'Top Rated' },
]

export function SearchSortBar({
  search,
  onSearchChange,
  sort,
  onSortChange,
  category,
  onCategoryChange,
  categories,
  resultCount,
}: Props) {
  return (
    <div className="glass-strong sticky top-20 z-10 flex flex-col gap-3 rounded-2xl p-4 md:flex-row md:items-center">
      <div className="relative flex-1">
        <svg
          className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-400"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <circle cx="11" cy="11" r="7" />
          <path d="m20 20-3.5-3.5" />
        </svg>
        <input
          type="search"
          placeholder="Search cars &amp; motorcycles by name or brand…"
          value={search}
          onChange={(e) => onSearchChange(e.target.value)}
          className="field pl-11"
          aria-label="Search inventory"
        />
        {search && (
          <button
            type="button"
            onClick={() => onSearchChange('')}
            className="absolute right-3 top-1/2 -translate-y-1/2 rounded-lg p-1 text-ink-400 hover:bg-white/10 hover:text-white"
            aria-label="Clear search"
          >
            <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
              <path d="M18 6 6 18M6 6l12 12" />
            </svg>
          </button>
        )}
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <label className="relative">
          <span className="sr-only">Filter by category</span>
          <select
            value={category}
            onChange={(e) => onCategoryChange(e.target.value)}
            className="field appearance-none pr-10"
          >
            <option value="">All categories</option>
            {categories.map((c) => (
              <option key={c} value={c} className="bg-ink-900">
                {c.replace(/-/g, ' ')}
              </option>
            ))}
          </select>
          <ChevronIcon />
        </label>

        <label className="relative">
          <span className="sr-only">Sort by</span>
          <select
            value={sort}
            onChange={(e) => onSortChange(e.target.value as SortKey)}
            className="field appearance-none pr-10"
          >
            {SORT_OPTIONS.map((o) => (
              <option key={o.value} value={o.value} className="bg-ink-900">
                {o.label}
              </option>
            ))}
          </select>
          <ChevronIcon />
        </label>

        <div className="chip whitespace-nowrap">
          <span className="h-1.5 w-1.5 rounded-full bg-brand-400" />
          {resultCount} result{resultCount === 1 ? '' : 's'}
        </div>
      </div>
    </div>
  )
}

function ChevronIcon() {
  return (
    <svg
      className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-400"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="m6 9 6 6 6-6" />
    </svg>
  )
}
