import { z } from 'zod'

export const workloadCalculationSchema = z.object({
  id: z.string().optional(),
  provider: z.enum(['openai', 'anthropic', 'google', 'mistral', 'deepseek', 'open-weight']),
  modelId: z
    .string()
    .trim()
    .min(1)
    .max(120)
    .refine(
      (modelId) => !modelId.includes('@'),
      'Model identifiers cannot contain email addresses.',
    ),
  monthlyRequests: z.number().int().positive().max(100_000_000),
  inputTokens: z.number().int().positive().max(1_000_000),
  outputTokens: z.number().int().positive().max(1_000_000),
  taskType: z.enum(['chat', 'extraction', 'summarisation', 'code', 'rag', 'agentic']),
  quality: z.enum(['frontier', 'good-enough', 'cheapest']),
  cachePct: z.number().min(0).max(100),
  batchPct: z.number().min(0).max(100),
})

export type WorkloadCalculationInput = z.infer<typeof workloadCalculationSchema>

export interface LeverSavings {
  modelDowngrade: number
  promptCaching: number
  batchPricing: number
  intelligentRouting: number
  meterlineCapacity: number
}

export interface ModelRecommendation {
  provider: WorkloadCalculationInput['provider']
  modelId: string
  label: string
  tier: 'flagship' | 'mid' | 'small'
  explanation: string
}

export interface ModelOptionComparison {
  modelId: string
  label: string
  provider: WorkloadCalculationInput['provider']
  monthlyCost: number
  inputPerMillion: number
  outputPerMillion: number
  tier: 'flagship' | 'mid' | 'small'
  meetsQualityFloor: boolean
  tradeoff: string
}

export interface WorkloadCostResult {
  workloadId: string
  currentMonthlyCost: number | null
  recommendedModelMonthlyCost: number | null
  optimizedMonthlyCost: number | null
  monthlySavings: number | null
  annualSavings: number | null
  leverSavings: LeverSavings
  recommendedModel: ModelRecommendation | null
  comparisonModels: ModelOptionComparison[]
  routing: {
    enabled: boolean
    recommendedModelSharePct: number
    smallestModelSharePct: number
    explanation: string
  }
  meterline: {
    enabled: boolean
    discountPct: number
    explanation: string
  }
  warnings: string[]
}
