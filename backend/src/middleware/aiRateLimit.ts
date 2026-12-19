import type { RequestHandler } from 'express'
import { env } from '../config/env.js'
import { AppError } from '../utils/AppError.js'

interface WindowState {
  startedAt: number
  count: number
}

const windows = new Map<string, WindowState>()

export const aiRateLimit: RequestHandler = (req, _res, next) => {
  const key = req.ip || 'unknown'
  const now = Date.now()
  const state = windows.get(key)
  if (!state || now - state.startedAt >= 60_000) {
    windows.set(key, { startedAt: now, count: 1 })
    next()
    return
  }
  if (state.count >= env.AI_REQUESTS_PER_MINUTE) {
    next(new AppError('Too many AI extraction requests. Try again in a minute.', 429))
    return
  }
  state.count += 1
  next()
}
