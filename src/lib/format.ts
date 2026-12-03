// Prices come from the API as numbers in US dollars (the backend charges in USD).
const usd = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' })

/** 1299.5 → "$1,299.50" */
export function formatPrice(amount: number): string {
  return usd.format(amount)
}

const dateTime = new Intl.DateTimeFormat('en-US', { dateStyle: 'medium', timeStyle: 'short' })

/** "2026-12-03T10:15:00.000Z" → "Dec 3, 2026, 12:15 PM" (in the user's own time zone) */
export function formatDateTime(iso: string): string {
  return dateTime.format(new Date(iso))
}
