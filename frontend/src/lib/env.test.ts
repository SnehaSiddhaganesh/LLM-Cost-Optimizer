import { describe, expect, it } from 'vitest'
import { resolveApiUrl } from './env'

describe('production API URL configuration', () => {
  it('allows the Vite proxy when not running in production', () => {
    expect(resolveApiUrl(undefined, false)).toBe('')
  })

  it('requires an HTTPS backend origin in production', () => {
    expect(() => resolveApiUrl(undefined, true)).toThrow(/must be set/i)
    expect(() => resolveApiUrl('http://api.example.com', true)).toThrow(/https origin/i)
  })

  it('rejects URL paths and trailing slashes to avoid malformed API paths', () => {
    expect(() => resolveApiUrl('https://api.example.com/v1', true)).toThrow(/without a path/i)
    expect(() => resolveApiUrl('https://api.example.com/', true)).toThrow(/without a path/i)
  })

  it('accepts a configured public HTTPS API origin', () => {
    expect(resolveApiUrl('https://api.example.com', true)).toBe('https://api.example.com')
  })
})
