import request from 'supertest'
import { createApp } from '../src/app.js'
import { extractionRequestSchema, workloadExtractionSchema } from '../src/types/workloadExtraction.js'

describe('workload extraction API', () => {
  const app = createApp()

  it('rejects descriptions shorter than the limit', async () => {
    const res = await request(app)
      .post('/api/workloads/extract')
      .send({ description: 'GPT' })

    expect(res.status).toBe(400)
    expect(res.body.error.message).toContain('workload description')
  })

  it('validates and accepts an extracted workload', () => {
    const result = workloadExtractionSchema.safeParse({
      workload: {
        provider: 'openai',
        modelId: 'gpt-5-mini',
        monthlyRequests: 40000,
        inputTokens: 3000,
        outputTokens: 500,
        taskType: 'chat',
        quality: 'good-enough',
        cachePct: 40,
        batchPct: 10,
      },
      inferredFields: ['inputTokens', 'outputTokens', 'cachePct', 'batchPct'],
    })
    expect(result.success).toBe(true)
  })

  it('requires a bounded description', () => {
    expect(extractionRequestSchema.safeParse({ description: 'x'.repeat(4001) }).success).toBe(false)
  })
})
