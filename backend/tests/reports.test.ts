import request from 'supertest'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { inflateSync } from 'node:zlib'
import { renderSavingsPng } from '../src/services/reportImage.service.js'

const supabase = vi.hoisted(() => ({
  rpc: vi.fn(),
  from: vi.fn(),
  select: vi.fn(),
  eq: vi.fn(),
  maybeSingle: vi.fn(),
  reportById: new Map<string, unknown>(),
}))

vi.mock('../src/lib/supabase.js', () => ({
  getSupabase: () => ({ rpc: supabase.rpc, from: supabase.from }),
}))

import { createApp } from '../src/app.js'

const app = createApp()
const publicId = '123e4567-e89b-42d3-a456-426614174000'
const workload = {
  id: 'support',
  provider: 'openai',
  modelId: 'gpt-6.3-astra',
  taskType: 'chat',
  quality: 'good-enough',
  monthlyRequests: 100_000,
  inputTokens: 1_000,
  outputTokens: 300,
  cachePct: 40,
  batchPct: 20,
}

const storedReport = {
  workloads: [workload],
  calculation: {
    pricingVersion: '2026-12-19',
    reportId: publicId,
    shareUrl: `http://localhost:4000/api/reports/${publicId}/share`,
    results: [{ workloadId: 'support', monthlySavings: 1600 }],
  },
}

describe('report endpoints', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    supabase.reportById.clear()
    supabase.rpc.mockImplementation(async (name, args) => {
      if (name === 'create_public_report') {
        supabase.reportById.set(args.p_public_id, args.p_report)
      }
      return { error: null }
    })
    supabase.maybeSingle.mockResolvedValue({
      data: { report: storedReport, created_at: '2026-12-20T00:00:00.000Z' },
      error: null,
    })
    supabase.eq.mockImplementation((_column, id) => ({
      maybeSingle: vi.fn().mockResolvedValue({
        data: {
          report: supabase.reportById.get(id) ?? storedReport,
          created_at: '2026-12-20T00:00:00.000Z',
        },
        error: null,
      }),
    }))
    supabase.select.mockReturnValue({ eq: supabase.eq })
    supabase.from.mockReturnValue({ select: supabase.select })
  })

  it('rejects invalid email addresses before attempting to save a report', async () => {
    const response = await request(app)
      .post('/api/reports')
      .send({ publicId, email: 'not-an-email' })

    expect(response.status).toBe(400)
    expect(response.body.error.message).toMatch(/valid email/i)
    expect(supabase.rpc).not.toHaveBeenCalled()
  })

  it('rejects invalid workloads and zero requests before writing to the database', async () => {
    const response = await request(app)
      .post('/api/workloads/calculate')
      .send({ workloads: [{ ...workload, monthlyRequests: 0 }] })

    expect(response.status).toBe(400)
    expect(response.body.error.message).toMatch(/invalid workload calculation data/i)
    expect(supabase.rpc).not.toHaveBeenCalled()
  })

  it('creates a unique persisted public report for every analysis', async () => {
    const privateIdWorkload = { ...workload, id: 'private@example.com' }
    const first = await request(app)
      .post('/api/workloads/calculate')
      .send({ workloads: [privateIdWorkload] })
    const second = await request(app)
      .post('/api/workloads/calculate')
      .send({ workloads: [workload] })

    expect(first.status).toBe(201)
    expect(second.status).toBe(201)
    expect(first.body.reportId).not.toBe(second.body.reportId)
    expect(first.body.shareUrl).toContain(first.body.reportId)
    expect(first.body.workloads[0].id).toBe('workload-1')
    expect(JSON.stringify(first.body)).not.toContain('private@example.com')
    expect(supabase.rpc).toHaveBeenNthCalledWith(
      1,
      'create_public_report',
      expect.objectContaining({ p_public_id: first.body.reportId }),
    )
    expect(supabase.rpc).toHaveBeenNthCalledWith(
      2,
      'create_public_report',
      expect.objectContaining({ p_public_id: second.body.reportId }),
    )
  })

  it('rejects email addresses used as public model identifiers', async () => {
    const response = await request(app)
      .post('/api/workloads/calculate')
      .send({ workloads: [{ ...workload, modelId: 'private@example.com' }] })

    expect(response.status).toBe(400)
    expect(supabase.rpc).not.toHaveBeenCalled()
  })

  it('surfaces database errors when persisting a generated report', async () => {
    const logError = vi.spyOn(console, 'error').mockImplementation(() => undefined)
    supabase.rpc.mockResolvedValueOnce({ error: { message: 'database unavailable' } })

    try {
      const response = await request(app)
        .post('/api/workloads/calculate')
        .send({ workloads: [workload] })

      expect(response.status).toBe(500)
      expect(response.body.error.message).toBeTruthy()
      expect(logError).toHaveBeenCalled()
    } finally {
      logError.mockRestore()
    }
  })

  it('opens each generated report independently without login', async () => {
    const first = await request(app)
      .post('/api/workloads/calculate')
      .send({ workloads: [workload] })
    const second = await request(app)
      .post('/api/workloads/calculate')
      .send({ workloads: [workload] })

    for (const id of [first.body.reportId, second.body.reportId]) {
      const response = await request(app).get(`/api/reports/${id}`)
      expect(response.status).toBe(200)
      expect(response.body.report.calculation.reportId).toBe(id)
      expect(response.body.report.workloads[0].monthlyRequests).toBe(100_000)
      expect(JSON.stringify(response.body)).not.toMatch(/email|company_name|job_role/i)
    }
    expect(supabase.select).toHaveBeenCalledWith('report, created_at')
  })

  it('returns social metadata and a savings image for a share URL', async () => {
    const response = await request(app).get(`/api/reports/${publicId}/share`)
    const image = await request(app).get(`/api/reports/${publicId}/og-image.png`)

    expect(response.status).toBe(200)
    expect(response.headers['content-type']).toContain('text/html')
    expect(response.text).toContain('property="og:image"')
    expect(response.text).toContain('name="twitter:card"')
    expect(response.text).toContain('$1,600.00')
    expect(response.text).not.toMatch(/email|company_name|job_role/i)
    expect(image.status).toBe(200)
    expect(image.headers['content-type']).toContain('image/png')
  })

  it('renders a valid 1200 by 630 PNG image', () => {
    const png = renderSavingsPng(1600)
    expect(png.subarray(0, 8).toString('hex')).toBe('89504e470d0a1a0a')

    const width = png.readUInt32BE(16)
    const height = png.readUInt32BE(20)
    expect({ width, height }).toEqual({ width: 1200, height: 630 })

    let offset = 8
    const idat: Buffer[] = []
    while (offset < png.length) {
      const length = png.readUInt32BE(offset)
      const chunkType = png.toString('ascii', offset + 4, offset + 8)
      if (chunkType === 'IDAT') idat.push(png.subarray(offset + 8, offset + 8 + length))
      offset += length + 12
    }

    const pixels = inflateSync(Buffer.concat(idat))
    expect(pixels.length).toBe((1200 * 4 + 1) * 630)
  })

  it('rejects malformed public report identifiers', async () => {
    const response = await request(app).get('/api/reports/not-a-uuid')

    expect(response.status).toBe(404)
    expect(response.body.error.message).toBe('Report not found.')
  })
})
