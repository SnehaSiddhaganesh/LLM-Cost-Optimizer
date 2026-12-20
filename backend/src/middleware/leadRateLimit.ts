import type { RequestHandler } from 'express'
import { env } from '../config/env.js'
import { AppError } from '../utils/AppError.js'

interface WindowState {
  startedAt: number
  count: number
}

const WINDOW_MS = 60 * 60 * 1000
const MAX_TRACKED_IPS = 10_000

function fixedWindowRateLimit(limit: number, message: string): RequestHandler {
  const windows = new Map<string, WindowState>()

  return (req, res, next) => {
    const now = Date.now()
    const key = req.ip || 'unknown'
    let state = windows.get(key)

    if (!state || now - state.startedAt >= WINDOW_MS) {
      if (windows.size >= MAX_TRACKED_IPS) {
        for (const [ip, window] of windows) {
          if (now - window.startedAt >= WINDOW_MS) windows.delete(ip)
        }
        if (windows.size >= MAX_TRACKED_IPS) windows.delete(windows.keys().next().value!)
      }
      state = { startedAt: now, count: 0 }
      windows.set(key, state)
    }

    const resetSeconds = Math.max(1, Math.ceil((state.startedAt + WINDOW_MS - now) / 1000))
    res.setHeader('RateLimit-Limit', limit)
    res.setHeader('RateLimit-Reset', resetSeconds)

    if (state.count >= limit) {
      res.setHeader('RateLimit-Remaining', 0)
      res.setHeader('Retry-After', resetSeconds)
      next(new AppError(message, 429))
      return
    }

    state.count += 1
    res.setHeader('RateLimit-Remaining', Math.max(0, limit - state.count))
    next()
  }
}

export const leadRateLimit = fixedWindowRateLimit(
  env.LEAD_REQUESTS_PER_HOUR,
  'Too many report requests. Please try again later.',
)
export const reportCreationRateLimit = fixedWindowRateLimit(
  env.REPORT_CREATIONS_PER_HOUR,
  'Too many analyses. Please try again later.',
)
