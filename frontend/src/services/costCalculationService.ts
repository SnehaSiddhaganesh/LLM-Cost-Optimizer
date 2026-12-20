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
  reportId: string
  shareUrl: string
}

export interface GeneratedReportResponse extends CostCalculationResponse {
  workloads: WorkloadInput[]
}

export interface SaveReportInput {
  publicId: string
  email: string
  companyName?: string
  jobRole?: string
  spendingBand?: string
  website?: string
}

export interface SaveReportResponse {
  reportUrl: string
  emailSent: boolean
}

export interface SavedReportResponse {
  report: {
    workloads: WorkloadInput[]
    calculation: CostCalculationResponse
  }
  createdAt: string
  shareUrl: string
}

export function calculateWorkloads(workloads: WorkloadInput[]): Promise<GeneratedReportResponse> {
  return apiRequest<GeneratedReportResponse>('/api/workloads/calculate', {
    method: 'POST',
    body: JSON.stringify({ workloads }),
  })
}

export function saveReport(input: SaveReportInput): Promise<SaveReportResponse> {
  return apiRequest<SaveReportResponse>('/api/reports', {
    method: 'POST',
    body: JSON.stringify(input),
  })
}

export function getSavedReport(publicId: string): Promise<SavedReportResponse> {
  return apiRequest<SavedReportResponse>(`/api/reports/${encodeURIComponent(publicId)}`)
}
