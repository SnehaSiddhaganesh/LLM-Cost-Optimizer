import type { ErrorRequestHandler, RequestHandler } from 'express'
import { env } from '../config/env.js'
import { AppError } from '../utils/AppError.js'

export const notFound: RequestHandler = (req, _res, next) => {
  next(new AppError(`Route not found: ${req.method} ${req.originalUrl}`, 404))
}

// Express identifies error handlers by their 4-argument signature.
// eslint-disable-next-line @typescript-eslint/no-unused-vars
export const errorHandler: ErrorRequestHandler = (err, _req, res, _next) => {
  const statusCode = err instanceof AppError ? err.statusCode : 500
  if (statusCode >= 500) console.error(err)

  res.status(statusCode).json({
    error: {
      message:
        statusCode >= 500 && env.NODE_ENV === 'production' ? 'Internal server error' : err.message,
    },
  })
}
