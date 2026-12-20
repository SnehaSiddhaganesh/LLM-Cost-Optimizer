import type { RequestHandler } from 'express'
import { env } from '../config/env.js'
import { AppError } from '../utils/AppError.js'

interface WindowState {
  startedAt: number
  count: number
}

const windows = new Map<string, WindowState>()
const WINDOW_MS = 60_000
const MAX_TRACKED_IPS = 10_000

export const aiRateLimit: RequestHandler = (req, res, next) => {
  const key = req.ip || 'unknown'
  const now = Date.now()
  let state = windows.get(key)

  if (!state || now - state.startedAt >= WINDOW_MS) {
    if (windows.size >= MAX_TRACKED_IPS) {
      for (const [ip, window] of windows) {
        if (now - window.startedAt >= WINDOW_MS) windows.delete(ip)
      }
      if (windows.size >= MAX_TRACKED_IPS) {
        const oldestIp = windows.keys().next().value
        if (oldestIp) windows.delete(oldestIp)
      }
    }
    state = { startedAt: now, count: 0 }
    windows.set(key, state)
  }

  const resetSeconds = Math.max(1, Math.ceil((state.startedAt + WINDOW_MS - now) / 1000))
  res.setHeader('RateLimit-Limit', env.AI_REQUESTS_PER_MINUTE)
  res.setHeader('RateLimit-Reset', resetSeconds)

  if (state.count >= env.AI_REQUESTS_PER_MINUTE) {
    res.setHeader('RateLimit-Remaining', 0)
    res.setHeader('Retry-After', resetSeconds)
    next(new AppError('Too many AI extraction requests. Try again in a minute.', 429))
    return
  }
  state.count += 1
  res.setHeader('RateLimit-Remaining', Math.max(0, env.AI_REQUESTS_PER_MINUTE - state.count))
  next()
}
