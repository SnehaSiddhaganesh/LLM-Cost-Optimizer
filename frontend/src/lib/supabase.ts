import { createClient, type SupabaseClient } from '@supabase/supabase-js'
import { env } from './env'

/**
 * Supabase browser client. Returns null when credentials are not configured
 * so the app still boots during early development.
 */
export const supabase: SupabaseClient | null =
  env.supabaseUrl && env.supabaseAnonKey ? createClient(env.supabaseUrl, env.supabaseAnonKey) : null
