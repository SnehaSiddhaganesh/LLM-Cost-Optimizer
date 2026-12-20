import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

const gemini = vi.hoisted(() => ({ generateContent: vi.fn() }))
const spendLedger = vi.hoisted(() => ({ rpc: vi.fn() }))

vi.mock('../src/lib/gemini.js', () => ({
  getGemini: () => ({ models: { generateContent: gemini.generateContent } }),
}))
vi.mock('../src/lib/supabase.js', () => ({
  getSupabase: () => ({ rpc: spendLedger.rpc }),
}))

import { env } from '../src/config/env.js'
import { extractWorkload } from '../src/services/workloadExtraction.service.js'

const originalApiKey = env.GEMINI_API_KEY
const originalSpendCap = env.AI_DAILY_SPEND_CAP_USD

const validStructuredResponse = {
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
  inferredFields: ['inputTokens', 'outputTokens', 'cachePct', 'batchPct'],
}

describe('extractWorkload service', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    env.GEMINI_API_KEY = 'test-gemini-key'
    env.AI_DAILY_SPEND_CAP_USD = 5
    spendLedger.rpc.mockResolvedValue({ data: true, error: null })
    gemini.generateContent.mockResolvedValue({
      text: JSON.stringify(validStructuredResponse),
      usageMetadata: { promptTokenCount: 200, candidatesTokenCount: 50 },
    })
  })

  afterEach(() => {
    env.GEMINI_API_KEY = originalApiKey
    env.AI_DAILY_SPEND_CAP_USD = originalSpendCap
    vi.restoreAllMocks()
  })

  it('accepts a valid structured response from the mocked Gemini API', async () => {
    await expect(
      extractWorkload('Forty thousand monthly customer support requests'),
    ).resolves.toEqual(validStructuredResponse)
    expect(gemini.generateContent).toHaveBeenCalledOnce()
    expect(spendLedger.rpc).toHaveBeenCalledTimes(2)
    expect(spendLedger.rpc).toHaveBeenNthCalledWith(
      1,
      'reserve_ai_spend',
      expect.objectContaining({ p_daily_limit_usd: 5 }),
    )
    expect(gemini.generateContent).toHaveBeenCalledWith(
      expect.objectContaining({
        config: expect.objectContaining({ maxOutputTokens: 1024 }),
      }),
    )
  })

  it('does not call Gemini when the shared daily spend ledger denies a reservation', async () => {
    spendLedger.rpc.mockResolvedValueOnce({ data: false, error: null })

    await expect(
      extractWorkload('Forty thousand monthly customer support requests'),
    ).rejects.toMatchObject({ statusCode: 429, message: expect.stringMatching(/daily.*limit/i) })
    expect(gemini.generateContent).not.toHaveBeenCalled()
    expect(spendLedger.rpc).toHaveBeenCalledOnce()
  })

  it('fails closed when the shared daily spend ledger cannot be reached', async () => {
    spendLedger.rpc.mockResolvedValueOnce({ data: null, error: { code: 'PGRST000' } })
    const logError = vi.spyOn(console, 'error').mockImplementation(() => undefined)

    await expect(
      extractWorkload('Forty thousand monthly customer support requests'),
    ).rejects.toMatchObject({
      statusCode: 503,
      message: expect.stringMatching(/could not be verified/i),
    })
    expect(gemini.generateContent).not.toHaveBeenCalled()
    expect(logError).toHaveBeenCalledOnce()
  })

  it('rejects invalid structured AI output with a manual-entry fallback message', async () => {
    gemini.generateContent.mockResolvedValue({
      text: JSON.stringify({ workload: {}, inferredFields: ['unknownField'] }),
    })

    await expect(
      extractWorkload('Forty thousand monthly customer support requests'),
    ).rejects.toMatchObject({
      statusCode: 502,
      message: expect.stringMatching(/enter manually/i),
    })
  })

  it('rejects malformed JSON from the AI provider', async () => {
    gemini.generateContent.mockResolvedValue({ text: '{not valid json' })

    await expect(
      extractWorkload('Forty thousand monthly customer support requests'),
    ).rejects.toMatchObject({ statusCode: 502, message: expect.stringMatching(/invalid json/i) })
  })

  it('returns a manual-entry error without calling Gemini when credentials are missing', async () => {
    env.GEMINI_API_KEY = undefined

    await expect(
      extractWorkload('Forty thousand monthly customer support requests'),
    ).rejects.toMatchObject({
      statusCode: 503,
      message: expect.stringMatching(/enter the workload manually/i),
    })
    expect(gemini.generateContent).not.toHaveBeenCalled()
    expect(spendLedger.rpc).not.toHaveBeenCalled()
  })
})
