import { describe, expect, it } from 'vitest'
import { calculateWorkloadCost } from '../src/services/costCalculation.service.js'
import type { WorkloadCalculationInput } from '../src/types/costCalculation.js'

const workload = (
  overrides: Partial<WorkloadCalculationInput> = {},
): WorkloadCalculationInput => ({
  id: 'chat-workload',
  provider: 'openai',
  modelId: 'gpt-5',
  monthlyRequests: 100_000,
  inputTokens: 1_000,
  outputTokens: 300,
  taskType: 'chat',
  quality: 'good-enough',
  cachePct: 40,
  batchPct: 20,
  ...overrides,
})

describe('calculateWorkloadCost', () => {
  it('calculates list cost and applies every supported lever once', () => {
    const result = calculateWorkloadCost(workload())
    expect(result.currentMonthlyCost).toBe(425)
    expect(result.recommendedModel?.modelId).toBe('gpt-5-mini')
    expect(result.routing.enabled).toBe(true)
    expect(result.routing.recommendedModelSharePct).toBe(80)
    expect(result.routing.smallestModelSharePct).toBe(20)
    expect(result.meterline.discountPct).toBe(20)

    const leverTotal = Object.values(result.leverSavings).reduce((sum, value) => sum + value, 0)
    expect(result.monthlySavings).toBeCloseTo(leverTotal, 5)
  })

  it('preserves a flagship model for frontier quality and disables routing', () => {
    const result = calculateWorkloadCost(workload({ quality: 'frontier' }))
    expect(result.recommendedModel?.tier).toBe('flagship')
    expect(result.routing.enabled).toBe(false)
  })

  it('recommends the smallest tier for cheapest quality', () => {
    const result = calculateWorkloadCost(workload({ quality: 'cheapest' }))
    expect(result.recommendedModel?.tier).toBe('small')
  })

  it('does not invent prices for hosted open-weight models', () => {
    const result = calculateWorkloadCost(
      workload({ provider: 'open-weight', modelId: 'llama-8b' }),
    )
    expect(result.currentMonthlyCost).toBeNull()
    expect(result.warnings.join(' ')).toContain('open-weight')
  })

  it('returns unavailable instead of calculating for unsupported models', () => {
    const result = calculateWorkloadCost(workload({ modelId: 'unsupported-model' }))
    expect(result.currentMonthlyCost).toBeNull()
    expect(result.optimizedMonthlyCost).toBeNull()
  })

  it('reports annual savings as twelve times monthly savings', () => {
    const result = calculateWorkloadCost(workload())
    expect(result.annualSavings).toBeCloseTo((result.monthlySavings ?? 0) * 12, 5)
  })
})
