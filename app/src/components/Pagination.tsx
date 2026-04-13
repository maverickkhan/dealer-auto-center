type Props = {
  page: number
  pageCount: number
  onPageChange: (p: number) => void
}

export function Pagination({ page, pageCount, onPageChange }: Props) {
  if (pageCount <= 1) return null
  const pages = buildPageRange(page, pageCount)
  return (
    <nav className="mt-10 flex items-center justify-center gap-2" aria-label="Pagination">
      <PageBtn
        disabled={page === 1}
        onClick={() => onPageChange(page - 1)}
        label="Previous"
        arrow="left"
      />
      {pages.map((p, i) =>
        p === '…' ? (
          <span key={`dots-${i}`} className="px-2 text-ink-400">
            …
          </span>
        ) : (
          <button
            key={p}
            type="button"
            onClick={() => onPageChange(p)}
            aria-current={p === page ? 'page' : undefined}
            className={`h-10 min-w-10 rounded-xl px-3 text-sm font-semibold transition-all ${
              p === page
                ? 'bg-gradient-to-r from-brand-500 to-accent-500 text-white shadow-lg shadow-brand-500/40'
                : 'border border-white/10 bg-white/5 text-ink-200 hover:border-brand-400/40 hover:bg-white/10 hover:text-white'
            }`}
          >
            {p}
          </button>
        ),
      )}
      <PageBtn
        disabled={page === pageCount}
        onClick={() => onPageChange(page + 1)}
        label="Next"
        arrow="right"
      />
    </nav>
  )
}

function PageBtn({
  disabled,
  onClick,
  label,
  arrow,
}: {
  disabled: boolean
  onClick: () => void
  label: string
  arrow: 'left' | 'right'
}) {
  return (
    <button
      type="button"
      disabled={disabled}
      onClick={onClick}
      aria-label={label}
      className="grid h-10 w-10 place-items-center rounded-xl border border-white/10 bg-white/5 text-ink-200 transition-all hover:border-brand-400/40 hover:text-white disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:border-white/10"
    >
      <svg
        className={`h-4 w-4 ${arrow === 'right' ? 'rotate-180' : ''}`}
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="m15 18-6-6 6-6" />
      </svg>
    </button>
  )
}

function buildPageRange(current: number, total: number): (number | '…')[] {
  const out: (number | '…')[] = []
  const push = (n: number | '…') => out.push(n)
  const start = Math.max(2, current - 1)
  const end = Math.min(total - 1, current + 1)
  push(1)
  if (start > 2) push('…')
  for (let i = start; i <= end; i++) push(i)
  if (end < total - 1) push('…')
  if (total > 1) push(total)
  return out
}
