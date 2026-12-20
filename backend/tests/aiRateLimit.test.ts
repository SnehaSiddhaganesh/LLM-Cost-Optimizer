import request from 'supertest'
import { afterAll, describe, expect, it, vi } from 'vitest'
import { env } from '../src/config/env.js'

const extraction = vi.hoisted(() => ({
  extractWorkload: vi.fn().mockResolvedValue({
    workload: {
      provider: 'openai',
      modelId: 'gpt-6.3-astra',
      monthlyRequests: 40_000,
      inputTokens: 1_200,
      outputTokens: 300,
      taskType: 'chat',
      quality: 'good-enough',
      cachePct: 40,
      batchPct: 10,
    },
    inferredFields: [],
  }),
}))

vi.mock('../src/services/workloadExtraction.service.js', () => extraction)

import { createApp } from '../src/app.js'

const originalRequestLimit = env.AI_REQUESTS_PER_MINUTE
const app = createApp()

afterAll(() => {
  env.AI_REQUESTS_PER_MINUTE = originalRequestLimit
})

describe('AI extraction rate limiting', () => {
  it('returns 429 after the configured per-IP request limit', async () => {
    env.AI_REQUESTS_PER_MINUTE = 1
    const body = { description: 'Customer support chat workload with regular usage' }

    const allowed = await request(app).post('/api/workloads/extract').send(body)
    const limited = await request(app).post('/api/workloads/extract').send(body)

    expect(allowed.status).toBe(200)
    expect(allowed.headers['ratelimit-limit']).toBe('1')
    expect(allowed.headers['ratelimit-remaining']).toBe('0')
    expect(limited.status).toBe(429)
    expect(limited.headers['retry-after']).toBeDefined()
    expect(limited.body.error.message).toMatch(/too many ai extraction requests/i)
    expect(extraction.extractWorkload).toHaveBeenCalledOnce()
  })
})
