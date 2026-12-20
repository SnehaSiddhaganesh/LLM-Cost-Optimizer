import type { ErrorRequestHandler, RequestHandler } from 'express'
import { env } from '../config/env.js'
import { AppError } from '../utils/AppError.js'

export const notFound: RequestHandler = (req, _res, next) => {
  next(new AppError(`Route not found: ${req.method} ${req.path}`, 404))
}

function isMalformedJsonError(error: unknown): boolean {
  return error instanceof SyntaxError && 'type' in error && error.type === 'entity.parse.failed'
}

// Express identifies error handlers by their 4-argument signature.
// eslint-disable-next-line @typescript-eslint/no-unused-vars
export const errorHandler: ErrorRequestHandler = (err, req, res, _next) => {
  const malformedJson = isMalformedJsonError(err)
  const statusCode = err instanceof AppError ? err.statusCode : malformedJson ? 400 : 500
  if (statusCode >= 500) {
    if (env.NODE_ENV === 'production') {
      console.error(
        JSON.stringify({
          level: 'error',
          event: 'http_request_error',
          requestId: res.getHeader('X-Request-Id'),
          method: req.method,
          path: req.path,
          statusCode,
          errorType: err instanceof Error ? err.name : 'UnknownError',
        }),
      )
    } else {
      console.error(err)
    }
  }

  res.status(statusCode).json({
    error: {
      message: malformedJson
        ? 'Malformed JSON request body.'
        : statusCode >= 500 && env.NODE_ENV === 'production'
          ? 'Internal server error'
          : err instanceof Error
            ? err.message
            : 'Internal server error',
    },
  })
}
