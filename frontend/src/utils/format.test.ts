import { formatCurrency, formatNumber } from './format'

describe('format utils', () => {
  it('formats regular currency with 2 decimals', () => {
    expect(formatCurrency(12.5)).toBe('$12.50')
  })

  it('uses extra precision for tiny LLM costs', () => {
    expect(formatCurrency(0.000125)).toBe('$0.000125')
  })

  it('formats numbers with separators', () => {
    expect(formatNumber(1234567)).toBe('1,234,567')
  })
})
