export function LoadingGrid({ count = 8 }: { count?: number }) {
  return (
    <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="glass flex flex-col overflow-hidden rounded-3xl">
          <div className="skeleton aspect-[4/3]" />
          <div className="flex flex-col gap-3 p-5">
            <div className="skeleton h-3 w-20 rounded-full" />
            <div className="skeleton h-5 w-4/5 rounded-full" />
            <div className="skeleton h-3 w-full rounded-full" />
            <div className="skeleton h-3 w-3/5 rounded-full" />
            <div className="mt-3 flex items-end justify-between">
              <div className="skeleton h-8 w-24 rounded-lg" />
              <div className="skeleton h-8 w-16 rounded-lg" />
            </div>
          </div>
        </div>
      ))}
    </div>
  )
}

export function ErrorState({
  message,
  onRetry,
}: {
  message: string
  onRetry: () => void
}) {
  return (
    <div className="glass-strong flex flex-col items-center gap-4 rounded-3xl p-10 text-center">
      <div className="grid h-16 w-16 place-items-center rounded-2xl bg-gradient-to-br from-accent-500/80 to-accent-600/80 shadow-lg shadow-accent-500/40">
        <svg className="h-8 w-8 text-white" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M12 9v4M12 17h.01" />
          <path d="M10.29 3.86 1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0Z" />
        </svg>
      </div>
      <div>
        <h2 className="font-display text-xl font-semibold text-white">Something broke</h2>
        <p className="mt-1 text-sm text-ink-300">{message}</p>
      </div>
      <button type="button" onClick={onRetry} className="btn-primary">
        Try again
      </button>
    </div>
  )
}

export function EmptyState({ query }: { query: string }) {
  return (
    <div className="glass flex flex-col items-center gap-3 rounded-3xl p-12 text-center">
      <div className="grid h-14 w-14 place-items-center rounded-2xl bg-white/5">
        <svg className="h-7 w-7 text-ink-300" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="11" cy="11" r="8" />
          <path d="m21 21-4.3-4.3" />
        </svg>
      </div>
      <h2 className="font-display text-lg font-semibold text-white">No matches found</h2>
      <p className="max-w-sm text-sm text-ink-300">
        {query ? (
          <>
            Nothing matches <span className="text-white">"{query}"</span>. Try a different search term or adjust filters.
          </>
        ) : (
          <>No vehicles match these filters. Widen the search to see more.</>
        )}
      </p>
    </div>
  )
}
