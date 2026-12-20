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

const nullableNumber = z.number().int().nonnegative().max(100_000_000).nullable()
const nullableTokenCount = z.number().int().nonnegative().max(1_000_000).nullable()

export const workloadExtractionSchema = z.object({
  workload: z.object({
    provider: z
      .enum(['openai', 'anthropic', 'google', 'mistral', 'deepseek', 'open-weight'])
      .nullable(),
    modelId: z
      .string()
      .trim()
      .min(1)
      .max(120)
      .refine(
        (modelId) => !modelId.includes('@'),
        'Model identifiers cannot contain email addresses.',
      )
      .nullable(),
    monthlyRequests: nullableNumber,
    inputTokens: nullableTokenCount,
    outputTokens: nullableTokenCount,
    taskType: z.enum(['chat', 'extraction', 'summarisation', 'code', 'rag', 'agentic']).nullable(),
    quality: z.enum(['frontier', 'good-enough', 'cheapest']).nullable(),
    cachePct: z.number().min(0).max(100).nullable(),
    batchPct: z.number().min(0).max(100).nullable(),
  }),
  inferredFields: z.array(extractionFieldSchema),
})

export type WorkloadExtraction = z.infer<typeof workloadExtractionSchema>
