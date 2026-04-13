import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import type { Product } from '../lib/types'
import { fetchProducts } from '../lib/api'

type Status = 'loading' | 'success' | 'error'

type ProductsContextValue = {
  products: Product[]
  status: Status
  error: string | null
  refetch: () => void
  categories: string[]
}

const ProductsContext = createContext<ProductsContextValue | null>(null)

export function ProductsProvider({ children }: { children: ReactNode }) {
  const [products, setProducts] = useState<Product[]>([])
  const [status, setStatus] = useState<Status>('loading')
  const [error, setError] = useState<string | null>(null)
  const [nonce, setNonce] = useState(0)

  useEffect(() => {
    const ctrl = new AbortController()
    fetchProducts(ctrl.signal)
      .then((items) => {
        setProducts(items)
        setStatus('success')
      })
      .catch((err: unknown) => {
        if (ctrl.signal.aborted) return
        setError(friendlyErrorMessage(err))
        setStatus('error')
      })
    return () => ctrl.abort()
  }, [nonce])

  const refetch = useCallback(() => {
    setStatus('loading')
    setError(null)
    setNonce((n) => n + 1)
  }, [])

  const categories = useMemo(() => {
    const s = new Set<string>()
    products.forEach((p) => s.add(p.category))
    return Array.from(s).sort()
  }, [products])

  const value = useMemo<ProductsContextValue>(
    () => ({ products, status, error, refetch, categories }),
    [products, status, error, refetch, categories],
  )

  return <ProductsContext.Provider value={value}>{children}</ProductsContext.Provider>
}

function friendlyErrorMessage(err: unknown): string {
  if (err instanceof TypeError) {
    return 'Network error — check your connection and try again.'
  }
  if (err instanceof Error) return err.message
  return 'Something went wrong.'
}

// eslint-disable-next-line react-refresh/only-export-components
export function useProducts() {
  const ctx = useContext(ProductsContext)
  if (!ctx) throw new Error('useProducts must be used inside ProductsProvider')
  return ctx
}
