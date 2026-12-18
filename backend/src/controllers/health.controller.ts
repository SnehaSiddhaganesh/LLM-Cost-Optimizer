import type { RequestHandler } from 'express'

const SERVICE_NAME = 'llm-cost-optimizer-api'
const VERSION = process.env.npm_package_version ?? '1.0.0'

export const getHealth: RequestHandler = (_req, res) => {
  res.json({
    status: 'ok',
    service: SERVICE_NAME,
    version: VERSION,
    uptime: Math.round(process.uptime()),
    timestamp: new Date().toISOString(),
  })
}
