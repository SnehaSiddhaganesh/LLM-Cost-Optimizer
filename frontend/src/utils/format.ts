/** Format a USD amount, using extra precision for very small LLM costs. */
export function formatCurrency(value: number): string {
  const digits = Math.abs(value) > 0 && Math.abs(value) < 0.01 ? 6 : 2
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  }).format(value)
}

export function formatNumber(value: number): string {
  return new Intl.NumberFormat('en-US').format(value)
}
