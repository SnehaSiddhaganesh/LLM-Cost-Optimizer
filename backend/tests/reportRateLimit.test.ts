import request from 'supertest'
import type { Express } from 'express'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

const originalLeadLimit = process.env.LEAD_REQUESTS_PER_HOUR
const originalReportLimit = process.env.REPORT_CREATIONS_PER_HOUR

describe('report endpoint rate limits', () => {
  let app: Express

  beforeEach(async () => {
    process.env.LEAD_REQUESTS_PER_HOUR = '1'
    process.env.REPORT_CREATIONS_PER_HOUR = '1'
    vi.resetModules()
    const { createApp } = await import('../src/app.js')
    app = createApp()
  })

  afterEach(() => {
    if (originalLeadLimit === undefined) delete process.env.LEAD_REQUESTS_PER_HOUR
    else process.env.LEAD_REQUESTS_PER_HOUR = originalLeadLimit
    if (originalReportLimit === undefined) delete process.env.REPORT_CREATIONS_PER_HOUR
    else process.env.REPORT_CREATIONS_PER_HOUR = originalReportLimit
    vi.resetModules()
  })

  it('limits lead capture requests per client IP', async () => {
    const first = await request(app).post('/api/reports').send({})
    const second = await request(app).post('/api/reports').send({})

    expect(first.status).toBe(400)
    expect(second.status).toBe(429)
    expect(second.headers['ratelimit-limit']).toBe('1')
    expect(second.headers['retry-after']).toBeDefined()
  })

  it('limits report creation requests per client IP', async () => {
    const first = await request(app).post('/api/workloads/calculate').send({})
    const second = await request(app).post('/api/workloads/calculate').send({})

    expect(first.status).toBe(400)
    expect(second.status).toBe(429)
    expect(second.headers['ratelimit-limit']).toBe('1')
    expect(second.headers['retry-after']).toBeDefined()
  })
})
