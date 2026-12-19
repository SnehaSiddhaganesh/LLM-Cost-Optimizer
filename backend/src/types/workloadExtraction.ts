import { z } from 'zod'

export const extractionRequestSchema = z.object({
  description: z.string().trim().min(10).max(4000),
})

export const extractionFieldSchema = z.enum([
  'provider',
  'modelId',
  'monthlyRequests',
  'inputTokens',
  'outputTokens',
  'taskType',
  'quality',
  'cachePct',
  'batchPct',
])

const nullableNumber = z.number().int().nonnegative().nullable()

export const workloadExtractionSchema = z.object({
  workload: z.object({
    provider: z.enum(['openai', 'anthropic', 'google', 'mistral', 'deepseek', 'open-weight']).nullable(),
    modelId: z.string().trim().min(1).nullable(),
    monthlyRequests: nullableNumber,
    inputTokens: nullableNumber,
    outputTokens: nullableNumber,
    taskType: z.enum(['chat', 'extraction', 'summarisation', 'code', 'rag', 'agentic']).nullable(),
    quality: z.enum(['frontier', 'good-enough', 'cheapest']).nullable(),
    cachePct: z.number().min(0).max(100).nullable(),
    batchPct: z.number().min(0).max(100).nullable(),
  }),
  inferredFields: z.array(extractionFieldSchema),
})

export type WorkloadExtraction = z.infer<typeof workloadExtractionSchema>
