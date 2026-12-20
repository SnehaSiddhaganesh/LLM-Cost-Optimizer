import { describe, expect, it } from 'vitest'
import { envSchema } from '../src/config/env.js'

describe('backend environment validation', () => {
  it('rejects daily AI caps above the absolute five-dollar ceiling', () => {
    const parsed = envSchema.safeParse({
      NODE_ENV: 'test',
      CORS_ORIGIN: 'http://localhost:5173',
      AI_DAILY_SPEND_CAP_USD: '5.01',
    })

    expect(parsed.success).toBe(false)
  })

  it('rejects wildcard and path-based CORS origins', () => {
    for (const origin of ['*', 'https://app.example.com/dashboard']) {
      expect(envSchema.safeParse({ NODE_ENV: 'test', CORS_ORIGIN: origin }).success).toBe(false)
    }
  })

  it('accepts a comma-separated list of exact browser origins', () => {
    const parsed = envSchema.safeParse({
      NODE_ENV: 'test',
      CORS_ORIGIN: 'https://app.example.com, http://localhost:5173',
    })

    expect(parsed.success).toBe(true)
    if (parsed.success) {
      expect(parsed.data.CORS_ORIGIN).toEqual(['https://app.example.com', 'http://localhost:5173'])
    }
  })

  it('requires configured HTTPS services and trusted proxy hops in production', () => {
    const productionVariables = {
      NODE_ENV: 'production',
      CORS_ORIGIN: 'https://app.example.com',
      TRUST_PROXY_HOPS: '1',
      SUPABASE_URL: 'https://project.supabase.co',
      SUPABASE_SERVICE_ROLE_KEY: 'test-service-role-key',
      GEMINI_API_KEY: 'test-gemini-key',
      RESEND_API_KEY: 'test-resend-key',
      RESEND_FROM_EMAIL: 'Reports <reports@example.com>',
      FRONTEND_URL: 'https://app.example.com',
      API_PUBLIC_URL: 'https://api.example.com',
    } as const
    const previousValues = new Map(
      Object.keys(productionVariables).map((name) => [name, process.env[name]]),
    )

    try {
      Object.assign(process.env, productionVariables)
      expect(envSchema.safeParse(productionVariables).success).toBe(true)
      expect(
        envSchema.safeParse({
          ...productionVariables,
          CORS_ORIGIN: 'http://localhost:5173',
        }).success,
      ).toBe(false)
    } finally {
      for (const [name, value] of previousValues) {
        if (value === undefined) delete process.env[name]
        else process.env[name] = value
      }
    }
  })
})
