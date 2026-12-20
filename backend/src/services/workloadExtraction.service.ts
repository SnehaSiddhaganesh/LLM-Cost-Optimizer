import { getSupabase } from '../lib/supabase.js'
import { getGemini } from '../lib/gemini.js'
import { env } from '../config/env.js'
import { AppError } from '../utils/AppError.js'
import { workloadExtractionSchema, type WorkloadExtraction } from '../types/workloadExtraction.js'

const PROMPT = `Extract one LLM workload from the user's description.
Return only JSON matching this shape:
{
  "workload": {
    "provider": "openai" | "anthropic" | "google" | "mistral" | "deepseek" | "open-weight" | null,
    "modelId": string | null,
    "monthlyRequests": integer >= 0 | null,
    "inputTokens": integer >= 0 | null,
    "outputTokens": integer >= 0 | null,
    "taskType": "chat" | "extraction" | "summarisation" | "code" | "rag" | "agentic" | null,
    "quality": "frontier" | "good-enough" | "cheapest" | null,
    "cachePct": number 0-100 | null,
    "batchPct": number 0-100 | null
  },
  "inferredFields": ["provider", "modelId", ...]
}
Rules:
- Use null for values that cannot be established.
- Mark every value you estimate or infer in inferredFields.
- Do not mark explicitly stated values as inferred.
- Convert monthly usage to total monthly requests.
- Estimate input and output tokens only when necessary; otherwise use null.
- Use model IDs familiar from the provider, for example gpt-6.2-sol, claude-sonnet-5-5, gemini-3.8-flash, mistral-5-nano, deepseek-flash, or a hosted open-weight model name.
- Return no markdown or extra text.`

const MAX_DAILY_SPEND_USD = 5
const MAX_OUTPUT_TOKENS = 1024

interface SpendReservation {
  spendDate: string
  amountUsd: number
}

function reservationFor(contents: string): SpendReservation {
  const spendDate = new Date().toISOString().slice(0, 10)
  const maxInputTokens = Buffer.byteLength(contents, 'utf8')
  const inputCost = (maxInputTokens / 1000) * env.AI_INPUT_COST_PER_1K_USD
  const outputCost = (MAX_OUTPUT_TOKENS / 1000) * env.AI_OUTPUT_COST_PER_1K_USD
  return {
    spendDate,
    amountUsd: Number((inputCost + outputCost).toFixed(9)),
  }
}

function logSpendGuardFailure(event: string, error: unknown): void {
  console.error(
    JSON.stringify({
      level: 'error',
      event,
      errorType: error instanceof Error ? error.name : 'DatabaseError',
    }),
  )
}

async function reserveAiSpend(contents: string): Promise<SpendReservation> {
  const reservation = reservationFor(contents)
  const dailyLimit = Math.min(env.AI_DAILY_SPEND_CAP_USD, MAX_DAILY_SPEND_USD)
  if (reservation.amountUsd > dailyLimit) {
    throw new AppError('This extraction exceeds the daily AI spending limit.', 429)
  }

  try {
    const { data, error } = await getSupabase().rpc('reserve_ai_spend', {
      p_spend_date: reservation.spendDate,
      p_reserved_usd: reservation.amountUsd,
      p_daily_limit_usd: dailyLimit,
    })
    if (error) throw new Error('AI daily spend reservation failed.')
    if (data !== true) {
      throw new AppError('The daily AI extraction spending limit has been reached.', 429)
    }
    return reservation
  } catch (error) {
    if (error instanceof AppError) throw error
    logSpendGuardFailure('ai_spend_reservation_failed', error)
    throw new AppError(
      'AI extraction is unavailable because the daily spending limit could not be verified.',
      503,
    )
  }
}

async function settleAiSpend(
  reservation: SpendReservation,
  response: { usageMetadata?: { promptTokenCount?: number; candidatesTokenCount?: number } },
): Promise<void> {
  const usage = response.usageMetadata
  if (
    !usage ||
    typeof usage.promptTokenCount !== 'number' ||
    typeof usage.candidatesTokenCount !== 'number' ||
    !Number.isInteger(usage.promptTokenCount) ||
    !Number.isInteger(usage.candidatesTokenCount) ||
    usage.promptTokenCount < 0 ||
    usage.candidatesTokenCount < 0
  ) {
    return
  }

  const actualUsd = Number(
    (
      (usage.promptTokenCount / 1000) * env.AI_INPUT_COST_PER_1K_USD +
      (usage.candidatesTokenCount / 1000) * env.AI_OUTPUT_COST_PER_1K_USD
    ).toFixed(9),
  )

  try {
    const { error } = await getSupabase().rpc('settle_ai_spend', {
      p_spend_date: reservation.spendDate,
      p_reserved_usd: reservation.amountUsd,
      p_actual_usd: actualUsd,
    })
    if (error) throw new Error('AI daily spend settlement failed.')
  } catch (error) {
    logSpendGuardFailure('ai_spend_settlement_failed', error)
  }
}

export async function extractWorkload(description: string): Promise<WorkloadExtraction> {
  if (!env.GEMINI_API_KEY) {
    throw new AppError('AI extraction is unavailable. You can enter the workload manually.', 503)
  }

  const ai = getGemini()
  const contents = `${PROMPT}\n\nUser description:\n${description}`
  const reservation = await reserveAiSpend(contents)
  let timer: ReturnType<typeof setTimeout> | undefined
  try {
    const generation = ai.models.generateContent({
      model: env.GEMINI_MODEL,
      contents,
      config: {
        responseMimeType: 'application/json',
        maxOutputTokens: MAX_OUTPUT_TOKENS,
      },
    })
    const response = await Promise.race([
      generation,
      new Promise<never>((_, reject) => {
        timer = setTimeout(
          () =>
            reject(
              new AppError('AI extraction timed out. Please try again or enter manually.', 504),
            ),
          env.AI_REQUEST_TIMEOUT_MS,
        )
      }),
    ])
    await settleAiSpend(reservation, response)
    const text = response.text
    if (!text) throw new AppError('Gemini returned an empty response.', 502)

    let parsed: unknown
    try {
      parsed = JSON.parse(text)
    } catch {
      throw new AppError('Gemini returned invalid JSON. Please try again or enter manually.', 502)
    }
    const validated = workloadExtractionSchema.safeParse(parsed)
    if (!validated.success) {
      throw new AppError(
        'Gemini returned an invalid workload structure. Please try again or enter manually.',
        502,
      )
    }
    return validated.data
  } catch (error) {
    if (error instanceof AppError) throw error
    throw new AppError(
      'AI extraction failed. Please try again or enter the workload manually.',
      502,
    )
  } finally {
    if (timer) clearTimeout(timer)
  }
}
