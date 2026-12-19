import {
  findModel,
  findProviderModel,
  PRICING_VERSION,
  type PricingTier,
  type ModelPricing,
} from '../pricing/pricingConfig.js'
import type {
  LeverSavings,
  ModelRecommendation,
  WorkloadCostResult,
  WorkloadCalculationInput,
} from '../types/costCalculation.js'

export const METERLINE_DISCOUNT_PCT = 20
export const ROUTING_SMALL_MODEL_SHARE_PCT = 20

const roundMoney = (value: number) => Math.round((value + Number.EPSILON) * 1_000_000) / 1_000_000

function listCost(model: ModelPricing, requests: number, inputTokens: number, outputTokens: number): number {
  const inputMillions = (requests * inputTokens) / 1_000_000
  const outputMillions = (requests * outputTokens) / 1_000_000
  return inputMillions * model.inputPerMillion + outputMillions * model.outputPerMillion
}

function targetTier(quality: WorkloadCalculationInput['quality']): PricingTier {
  if (quality === 'frontier') return 'flagship'
  if (quality === 'good-enough') return 'mid'
  return 'small'
}

function cheapestAvailableTier(provider: string): ModelPricing | undefined {
  return (
    findProviderModel(provider, 'small') ??
    findProviderModel(provider, 'mid') ??
    findProviderModel(provider, 'flagship')
  )
}

function routingEligible(taskType: WorkloadCalculationInput['taskType'], quality: WorkloadCalculationInput['quality']): boolean {
  if (quality === 'frontier') return false
  return taskType === 'chat' || taskType === 'extraction' || taskType === 'summarisation' || taskType === 'rag'
}

export function calculateWorkloadCost(input: WorkloadCalculationInput): WorkloadCostResult {
  const zeroLever: LeverSavings = {
    modelDowngrade: 0,
    promptCaching: 0,
    batchPricing: 0,
    intelligentRouting: 0,
    meterlineCapacity: 0,
  }

  const warnings: string[] = []
  if (input.provider === 'open-weight') {
    warnings.push('Hosted open-weight models do not have a single official provider price. Cost values are unavailable.')
  }

  const current = findModel(input.provider, input.modelId)
  if (!current) {
    warnings.push(
      `The model "${input.modelId}" is not in the versioned supported catalog (${PRICING_VERSION}).`,
    )
    return {
      workloadId: input.id ?? 'unassigned',
      currentMonthlyCost: null,
      optimizedMonthlyCost: null,
      monthlySavings: null,
      annualSavings: null,
      leverSavings: zeroLever,
      recommendedModel: null,
      routing: {
        enabled: false,
        recommendedModelSharePct: 100,
        smallestModelSharePct: 0,
        explanation: 'Routing is unavailable because the selected model is not supported by the pricing catalog.',
      },
      meterline: {
        enabled: false,
        discountPct: METERLINE_DISCOUNT_PCT,
        explanation: 'Meterline is unavailable without a supported model price.',
      },
      warnings,
    }
  }

  const desiredTier = targetTier(input.quality)
  let recommended =
    input.quality === 'cheapest'
      ? cheapestAvailableTier(input.provider)
      : findProviderModel(input.provider, desiredTier)

  if (!recommended) recommended = findProviderModel(input.provider, 'small') ?? findProviderModel(input.provider, 'mid')
  if (!recommended) {
    warnings.push('No supported same-provider recommendation is available.')
  }

  const recommendedModel: ModelRecommendation | null = recommended
    ? {
        provider: input.provider,
        modelId: recommended.id,
        label: recommended.label,
        tier: recommended.tier,
        explanation:
          input.quality === 'frontier'
            ? 'Frontier quality is preserved by recommending this provider’s flagship tier.'
            : input.quality === 'good-enough'
              ? 'A mid-tier model is recommended because good-enough quality can accept a lower tier.'
              : 'The smallest supported model in this provider is recommended for the cheapest tier that works.',
      }
    : null

  const actualRecommended = recommended ?? current
  const currentMonthlyCost = listCost(current, input.monthlyRequests, input.inputTokens, input.outputTokens)
  const modelDowngradedCost = listCost(
    actualRecommended,
    input.monthlyRequests,
    input.inputTokens,
    input.outputTokens,
  )
  const lever: LeverSavings = { ...zeroLever }
  lever.modelDowngrade = Math.max(0, currentMonthlyCost - modelDowngradedCost)

  // Request shares are partitioned so prompt caching and batch pricing never reuse the same traffic.
  const cacheShare = input.cachePct / 100
  const batchShare = input.batchPct / 100
  const nonBatchCacheRequests = input.monthlyRequests * cacheShare * (1 - batchShare)
  const disjointBatchRequests = input.monthlyRequests * batchShare * (1 - cacheShare)
  const remainingRequests = input.monthlyRequests - nonBatchCacheRequests - disjointBatchRequests

  const cacheInputTokens = (nonBatchCacheRequests * input.inputTokens) / 1_000_000
  const cacheListInputCost = cacheInputTokens * actualRecommended.inputPerMillion
  let cacheCost = cacheListInputCost
  if (actualRecommended.cacheInputPerMillion !== null) {
    cacheCost = cacheInputTokens * actualRecommended.cacheInputPerMillion
  }
  lever.promptCaching = actualRecommended.cacheInputPerMillion === null
    ? 0
    : Math.max(0, cacheListInputCost - cacheCost)

  const batchInputMillions = (disjointBatchRequests * input.inputTokens) / 1_000_000
  const batchOutputMillions = (disjointBatchRequests * input.outputTokens) / 1_000_000
  const batchListCost =
    batchInputMillions * actualRecommended.inputPerMillion +
    batchOutputMillions * actualRecommended.outputPerMillion
  let batchCost = batchListCost
  if (
    actualRecommended.batchInputPerMillion !== null &&
    actualRecommended.batchOutputPerMillion !== null
  ) {
    batchCost =
      batchInputMillions * actualRecommended.batchInputPerMillion +
      batchOutputMillions * actualRecommended.batchOutputPerMillion
  }
  lever.batchPricing =
    actualRecommended.batchInputPerMillion === null ||
    actualRecommended.batchOutputPerMillion === null
      ? 0
      : Math.max(0, batchListCost - batchCost)

  const remainingListCost = listCost(
    actualRecommended,
    remainingRequests,
    input.inputTokens,
    input.outputTokens,
  )

  const routeEnabled =
    routingEligible(input.taskType, input.quality) &&
    actualRecommended.tier !== 'small'
  const routingSmall =
    routeEnabled ? findProviderModel(input.provider, 'small') : undefined
  const routedCost = routingSmall
    ? (() => {
    const routedRequests = remainingRequests * (ROUTING_SMALL_MODEL_SHARE_PCT / 100)
    const recommendedRoutedCost = listCost(
      actualRecommended,
      routedRequests,
      input.inputTokens,
      input.outputTokens,
    )
    const smallModelShareCost = listCost(
      routingSmall,
      routedRequests,
      input.inputTokens,
      input.outputTokens,
    )
    const recommendedShareCost = remainingListCost - recommendedRoutedCost
    lever.intelligentRouting = Math.max(
      0,
      recommendedRoutedCost - smallModelShareCost,
    )
        return recommendedShareCost + smallModelShareCost
      })()
    : remainingListCost

  const remainingAfterRouting = routedCost
  const meterlineLeverCost = remainingAfterRouting * (METERLINE_DISCOUNT_PCT / 100)
  lever.meterlineCapacity = meterlineLeverCost

  const monthlyLeverTotal =
    lever.modelDowngrade +
    lever.promptCaching +
    lever.batchPricing +
    lever.intelligentRouting +
    lever.meterlineCapacity
  const optimizedMonthlyCost = Math.max(0, currentMonthlyCost - monthlyLeverTotal)

  if (actualRecommended.cacheInputPerMillion === null) {
    warnings.push('Prompt caching is unavailable for the selected model.')
  }
  if (
    actualRecommended.batchInputPerMillion === null ||
    actualRecommended.batchOutputPerMillion === null
  ) {
    warnings.push('Batch pricing is unavailable for the selected model.')
  }

  const currentRounded = roundMoney(currentMonthlyCost)
  const optimizedRounded = roundMoney(Math.max(0, optimizedMonthlyCost))
  const monthlySavings = roundMoney(Math.max(0, currentRounded - optimizedRounded))

  return {
    workloadId: input.id ?? 'unassigned',
    currentMonthlyCost: currentRounded,
    optimizedMonthlyCost: optimizedRounded,
    monthlySavings,
    annualSavings: roundMoney(monthlySavings * 12),
    leverSavings: {
      modelDowngrade: roundMoney(lever.modelDowngrade),
      promptCaching: roundMoney(lever.promptCaching),
      batchPricing: roundMoney(lever.batchPricing),
      intelligentRouting: roundMoney(lever.intelligentRouting),
      meterlineCapacity: roundMoney(lever.meterlineCapacity),
    },
    recommendedModel,
    routing: {
      enabled: routingSmall !== undefined,
      recommendedModelSharePct: routingSmall !== undefined ? 80 : 100,
      smallestModelSharePct: routingSmall !== undefined ? 20 : 0,
      explanation: routingSmall !== undefined
        ? '20% of eligible remaining traffic is routed to the smallest supported same-provider model; 80% stays on the recommended model.'
        : 'Intelligent routing is disabled for frontier quality or tasks that require the larger tier.',
    },
    meterline: {
      enabled: true,
      discountPct: METERLINE_DISCOUNT_PCT,
      explanation:
        'A flat 20% Meterline discount is applied only to remaining list-price traffic after cache, batch and routing portions are separated.',
    },
    warnings,
  }
}

export function calculateWorkloadCosts(inputs: WorkloadCalculationInput[]): WorkloadCostResult[] {
  return inputs.map(calculateWorkloadCost)
}
