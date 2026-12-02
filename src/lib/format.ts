// Prices come from the API as numbers in US dollars (the backend charges in USD).
const usd = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' })

/** 1299.5 → "$1,299.50" */
export function formatPrice(amount: number): string {
  return usd.format(amount)
}
