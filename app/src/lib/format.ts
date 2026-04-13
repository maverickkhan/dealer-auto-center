const usd = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  maximumFractionDigits: 0,
})

export const fmtPrice = (n: number) => usd.format(n)

export const fmtRating = (n: number) => n.toFixed(1)
