import cors from 'cors'
import { randomUUID } from 'node:crypto'
import express from 'express'
import helmet from 'helmet'
import morgan from 'morgan'
import { env } from './config/env.js'
import { errorHandler, notFound } from './middleware/errorHandler.js'
import { apiRouter } from './routes/index.js'

morgan.token('request-path', (req) => new URL(req.url ?? '/', 'http://localhost').pathname)

export function createApp() {
  const app = express()

  app.set('trust proxy', env.TRUST_PROXY_HOPS)
  app.use(helmet())
  app.use(
    cors({
      origin: env.CORS_ORIGIN,
      methods: ['GET', 'POST', 'OPTIONS'],
      allowedHeaders: ['Content-Type'],
      maxAge: 600,
    }),
  )
  app.use((_req, res, next) => {
    const requestId = randomUUID()
    res.setHeader('X-Request-Id', requestId)
    next()
  })
  if (env.NODE_ENV !== 'test') {
    app.use(
      morgan(
        env.NODE_ENV === 'production'
          ? ':remote-addr :method :request-path :status :response-time ms :res[x-request-id]'
          : 'dev',
      ),
    )
  }
  app.use(express.json({ limit: '1mb' }))

  app.use('/api', apiRouter)

  app.use(notFound)
  app.use(errorHandler)

  return app
}
