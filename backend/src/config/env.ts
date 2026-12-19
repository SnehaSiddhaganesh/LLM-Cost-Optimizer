import 'dotenv/config'
import { z } from 'zod'

const schema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  PORT: z.coerce.number().int().positive().default(4000),
  CORS_ORIGIN: z.string().default('http://localhost:5173'),
  // Optional during setup; enforced by the features that need them.
  SUPABASE_URL: z.string().optional(),
  SUPABASE_SERVICE_ROLE_KEY: z.string().optional(),
  GEMINI_API_KEY: z.string().optional(),
  GEMINI_MODEL: z.string().default('gemini-2.5-flash'),
  AI_DESCRIPTION_MAX_LENGTH: z.coerce.number().int().positive().default(4000),
  AI_REQUESTS_PER_MINUTE: z.coerce.number().int().positive().default(10),
  AI_DAILY_SPEND_CAP_USD: z.coerce.number().nonnegative().default(1),
  AI_INPUT_COST_PER_1K_USD: z.coerce.number().nonnegative().default(0),
  AI_OUTPUT_COST_PER_1K_USD: z.coerce.number().nonnegative().default(0),
  AI_REQUEST_TIMEOUT_MS: z.coerce.number().int().positive().default(20000),
})

const parsed = schema.safeParse(process.env)

if (!parsed.success) {
  console.error('Invalid environment variables:', z.prettifyError(parsed.error))
  process.exit(1)
}

export const env = parsed.data
