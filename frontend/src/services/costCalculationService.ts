import type { Provider, WorkloadInput } from '@/features/workloads/types'
import { apiRequest } from './apiClient'

export interface ModelOptionComparison {
  modelId: string
  label: string
  provider: Provider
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
  leverSavings: {
    modelDowngrade: number
    promptCaching: number
    batchPricing: number
    intelligentRouting: number
    meterlineCapacity: number
  }
  recommendedModel: {
    provider: Provider
    modelId: string
    label: string
    tier: 'flagship' | 'mid' | 'small'
    explanation: string
  } | null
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

export interface CostCalculationResponse {
  pricingVersion: string
  results: WorkloadCostResult[]
}

export function calculateWorkloads(workloads: WorkloadInput[]): Promise<CostCalculationResponse> {
  return apiRequest<CostCalculationResponse>('/api/workloads/calculate', {
    method: 'POST',
    body: JSON.stringify({ workloads }),
  })
}
