import { apiRequest } from './apiClient'
import type {
  Provider,
  QualityRequirement,
  TaskType,
  WorkloadField,
} from '@/features/workloads/types'

export interface ExtractedWorkload {
  provider: Provider | null
  modelId: string | null
  monthlyRequests: number | null
  inputTokens: number | null
  outputTokens: number | null
  taskType: TaskType | null
  quality: QualityRequirement | null
  cachePct: number | null
  batchPct: number | null
}

export interface WorkloadExtractionResponse {
  workload: ExtractedWorkload
  inferredFields: WorkloadField[]
}

export function extractWorkload(description: string): Promise<WorkloadExtractionResponse> {
  return apiRequest<WorkloadExtractionResponse>('/api/workloads/extract', {
    method: 'POST',
    body: JSON.stringify({ description }),
  })
}
