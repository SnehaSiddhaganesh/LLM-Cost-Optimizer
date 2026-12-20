import { describe, expect, it } from 'vitest'
import { calculateWorkloadCost } from '../src/services/costCalculation.service.js'
import type { WorkloadCalculationInput } from '../src/types/costCalculation.js'

const workload = (overrides: Partial<WorkloadCalculationInput> = {}): WorkloadCalculationInput => ({
  id: 'chat-workload',
  provider: 'openai',
  modelId: 'gpt-6.3-astra',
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
  it('calculates the current monthly provider/model cost', () => {
    expect(calculateWorkloadCost(workload()).currentMonthlyCost).toBe(2000)
  })

  it('recommends a lower-cost model that meets the quality floor', () => {
    const result = calculateWorkloadCost(workload())

    expect(result.recommendedModel?.modelId).toBe('gpt-6.2-sol')
    expect(result.recommendedModelMonthlyCost).toBe(500)
    expect(result.leverSavings.modelDowngrade).toBe(1500)
  })

  it('calculates prompt caching savings from eligible uncached input', () => {
    const result = calculateWorkloadCost(workload({ batchPct: 20 }))

    expect(result.leverSavings.promptCaching).toBeCloseTo(60.8, 6)
  })

  it('calculates batch pricing savings independently', () => {
    const result = calculateWorkloadCost(workload({ cachePct: 0 }))

    expect(result.leverSavings.batchPricing).toBeCloseTo(50, 6)
  })

  it('calculates annual savings as twelve times monthly savings', () => {
    const result = calculateWorkloadCost(workload())
    expect(result.annualSavings).toBeCloseTo((result.monthlySavings ?? 0) * 12, 5)
  })

  it('calculates list cost and applies every supported lever once', () => {
    const result = calculateWorkloadCost(workload())
    expect(result.currentMonthlyCost).toBe(2000)
    expect(result.recommendedModelMonthlyCost).toBe(500)
    expect(result.recommendedModel?.modelId).toBe('gpt-6.2-sol')
    expect(result.comparisonModels).toHaveLength(3)
    expect(result.comparisonModels.every((model) => model.provider === 'openai')).toBe(true)
    expect(result.comparisonModels[0].monthlyCost).toBeLessThan(
      result.comparisonModels[2].monthlyCost,
    )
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
    expect(result.recommendedModel?.modelId).toBe('gpt-6-luna')
    expect(result.recommendedModel?.tier).toBe('small')
  })

  it('uses task-specific quality floors for code and simple extraction', () => {
    const code = calculateWorkloadCost(workload({ taskType: 'code', quality: 'cheapest' }))
    const extraction = calculateWorkloadCost(
      workload({ taskType: 'extraction', quality: 'good-enough' }),
    )
    expect(code.recommendedModel?.tier).toBe('mid')
    expect(extraction.recommendedModel?.tier).toBe('small')
  })

  it('treats cache percentage as a share of input tokens, not requests', () => {
    const cacheOnly = calculateWorkloadCost(workload({ cachePct: 50, batchPct: 0 }))
    const halfCache = calculateWorkloadCost(workload({ cachePct: 25, batchPct: 0 }))
    expect(cacheOnly.leverSavings.promptCaching).toBeCloseTo(
      halfCache.leverSavings.promptCaching * 2,
      6,
    )
  })

  it('does not recommend a more expensive model to a frontier workload', () => {
    const result = calculateWorkloadCost(workload({ modelId: 'gpt-6-luna', quality: 'frontier' }))
    expect(result.recommendedModel).toBeNull()
    expect(result.recommendedModelMonthlyCost).toBeNull()
    expect(result.leverSavings.modelDowngrade).toBe(0)
  })

  it('does not invent prices for hosted open-weight models', () => {
    const result = calculateWorkloadCost(workload({ provider: 'open-weight', modelId: 'llama-8b' }))
    expect(result.currentMonthlyCost).toBeNull()
    expect(result.warnings.join(' ')).toContain('open-weight')
  })

  it('returns unavailable instead of calculating for unsupported models', () => {
    const result = calculateWorkloadCost(workload({ modelId: 'unsupported-model' }))
    expect(result.currentMonthlyCost).toBeNull()
    expect(result.optimizedMonthlyCost).toBeNull()
  })

  it('applies model downgrade and optimization levers without double counting', () => {
    const result = calculateWorkloadCost(workload())
    const savings = Object.values(result.leverSavings).reduce((sum, value) => sum + value, 0)
    expect(result.currentMonthlyCost! - result.optimizedMonthlyCost!).toBeCloseTo(savings, 5)
  })
})
