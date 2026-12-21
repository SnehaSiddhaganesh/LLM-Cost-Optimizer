import 'dotenv/config'
import { z } from 'zod'

function isPublicHttpsUrl(value: string): boolean {
  try {
    const url = new URL(value)
    return url.protocol === 'https:' && !['localhost', '127.0.0.1', '[::1]'].includes(url.hostname)
  } catch {
    return false
  }
}

const publicBaseUrlSchema = z
  .string()
  .url()
  .refine((value) => {
    try {
      const url = new URL(value)
      return (
        ['http:', 'https:'].includes(url.protocol) &&
        !url.username &&
        !url.password &&
        !url.search &&
        !url.hash &&
        url.pathname === '/'
      )
    } catch {
      return false
    }
  }, 'Expected an HTTP(S) origin without credentials, path, query or fragment.')

export const envSchema = z
  .object({
    NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
    PORT: z.coerce.number().int().positive().default(4000),
    CORS_ORIGIN: z
      .string()
      .default('http://localhost:5173')
      .transform((value) =>
        value
          .split(',')
          .map((origin) => origin.trim())
          .filter(Boolean),
      ),
    TRUST_PROXY_HOPS: z.coerce.number().int().min(0).max(5).default(0),
    // Optional during setup; enforced by the features that need them.
    SUPABASE_URL: z.string().url().optional(),
    SUPABASE_SERVICE_ROLE_KEY: z.string().trim().min(1).optional(),
    RESEND_API_KEY: z.string().trim().min(1).optional(),
    RESEND_FROM_EMAIL: z.string().trim().min(1).optional(),
    FRONTEND_URL: publicBaseUrlSchema.default('http://localhost:5173'),
    API_PUBLIC_URL: publicBaseUrlSchema.default('http://localhost:4000'),
    LEAD_REQUESTS_PER_HOUR: z.coerce.number().int().positive().default(5),
    REPORT_CREATIONS_PER_HOUR: z.coerce.number().int().positive().default(20),
    GEMINI_API_KEY: z.string().trim().min(1).optional(),
    GEMINI_MODEL: z.string().default('gemini-3.5-flash-lite'),
    AI_DESCRIPTION_MAX_LENGTH: z.coerce.number().int().min(10).max(4000).default(4000),
    AI_REQUESTS_PER_MINUTE: z.coerce.number().int().positive().default(10),
    AI_DAILY_SPEND_CAP_USD: z.coerce.number().positive().max(5).default(5),
    AI_INPUT_COST_PER_1K_USD: z.coerce.number().positive().default(0.0003),
    AI_OUTPUT_COST_PER_1K_USD: z.coerce.number().positive().default(0.0025),
    AI_REQUEST_TIMEOUT_MS: z.coerce.number().int().positive().default(20000),
  })
  .superRefine((value, context) => {
    if (value.CORS_ORIGIN.length === 0) {
      context.addIssue({
        code: 'custom',
        path: ['CORS_ORIGIN'],
        message: 'Configure at least one allowed browser origin.',
      })
    }

    for (const origin of value.CORS_ORIGIN) {
      let parsedOrigin: URL
      try {
        parsedOrigin = new URL(origin)
      } catch {
        context.addIssue({
          code: 'custom',
          path: ['CORS_ORIGIN'],
          message: 'CORS_ORIGIN must contain comma-separated HTTP(S) origins.',
        })
        continue
      }

      if (
        origin === '*' ||
        parsedOrigin.origin !== origin ||
        !['http:', 'https:'].includes(parsedOrigin.protocol)
      ) {
        context.addIssue({
          code: 'custom',
          path: ['CORS_ORIGIN'],
          message:
            'CORS_ORIGIN entries must be exact HTTP(S) origins, not wildcards or URLs with paths.',
        })
      }

      if (
        value.NODE_ENV === 'production' &&
        (parsedOrigin.protocol !== 'https:' ||
          parsedOrigin.hostname === 'localhost' ||
          parsedOrigin.hostname === '127.0.0.1' ||
          parsedOrigin.hostname === '[::1]')
      ) {
        context.addIssue({
          code: 'custom',
          path: ['CORS_ORIGIN'],
          message: 'Production CORS origins must use public HTTPS hosts.',
        })
      }
    }

    if (value.NODE_ENV === 'production') {
      const requiredVariables = [
        'CORS_ORIGIN',
        'TRUST_PROXY_HOPS',
        'SUPABASE_URL',
        'SUPABASE_SERVICE_ROLE_KEY',
        'GEMINI_API_KEY',
        'RESEND_API_KEY',
        'RESEND_FROM_EMAIL',
        'FRONTEND_URL',
        'API_PUBLIC_URL',
      ]
      for (const name of requiredVariables) {
        if (!process.env[name]?.trim()) {
          context.addIssue({
            code: 'custom',
            path: [name],
            message: `${name} must be explicitly configured in production.`,
          })
        }
      }
      if (value.TRUST_PROXY_HOPS < 1) {
        context.addIssue({
          code: 'custom',
          path: ['TRUST_PROXY_HOPS'],
          message: 'Set TRUST_PROXY_HOPS to the known proxy hop count in production.',
        })
      }
      if (
        !isPublicHttpsUrl(value.FRONTEND_URL) ||
        !isPublicHttpsUrl(value.API_PUBLIC_URL) ||
        !value.SUPABASE_URL ||
        !isPublicHttpsUrl(value.SUPABASE_URL)
      ) {
        context.addIssue({
          code: 'custom',
          path: ['FRONTEND_URL'],
          message: 'Production frontend, API, and Supabase origins must use public HTTPS hosts.',
        })
      }
    }
  })

const parsed = envSchema.safeParse(process.env)

if (!parsed.success) {
  console.error('Invalid environment variables:', z.prettifyError(parsed.error))
  process.exit(1)
}

export const env = parsed.data
