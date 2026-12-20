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

let dailySpend = 0
let dailySpendDate = new Date().toISOString().slice(0, 10)

function resetDailySpend(): void {
  const today = new Date().toISOString().slice(0, 10)
  if (today !== dailySpendDate) {
    dailySpend = 0
    dailySpendDate = today
  }
}

export function getDailySpend(): number {
  resetDailySpend()
  return dailySpend
}

function recordEstimatedSpend(response: unknown): void {
  resetDailySpend()
  const usage = (
    response as { usageMetadata?: { promptTokenCount?: number; candidatesTokenCount?: number } }
  ).usageMetadata
  if (!usage) return
  const inputCost = ((usage.promptTokenCount ?? 0) / 1000) * env.AI_INPUT_COST_PER_1K_USD
  const outputCost = ((usage.candidatesTokenCount ?? 0) / 1000) * env.AI_OUTPUT_COST_PER_1K_USD
  dailySpend += inputCost + outputCost
}

export async function extractWorkload(description: string): Promise<WorkloadExtraction> {
  if (!env.GEMINI_API_KEY) {
    throw new AppError('AI extraction is unavailable. You can enter the workload manually.', 503)
  }

  resetDailySpend()
  if (dailySpend >= env.AI_DAILY_SPEND_CAP_USD) {
    throw new AppError('The daily AI extraction spending limit has been reached.', 429)
  }

  const ai = getGemini()
  let timer: ReturnType<typeof setTimeout> | undefined
  try {
    const generation = ai.models.generateContent({
      model: env.GEMINI_MODEL,
      contents: `${PROMPT}\n\nUser description:\n${description}`,
      config: {
        responseMimeType: 'application/json',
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
    recordEstimatedSpend(response)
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
