import request from 'supertest'
import { createApp } from '../src/app.js'

describe('GET /api/health', () => {
  const app = createApp()

  it('returns service status', async () => {
    const res = await request(app).get('/api/health')
    expect(res.status).toBe(200)
    expect(res.body).toMatchObject({ status: 'ok', service: 'llm-cost-optimizer-api' })
    expect(typeof res.body.uptime).toBe('number')
  })

  it('returns a JSON 404 for unknown routes', async () => {
    const res = await request(app).get('/api/nope')
    expect(res.status).toBe(404)
    expect(res.body.error.message).toContain('Route not found')
  })
})
