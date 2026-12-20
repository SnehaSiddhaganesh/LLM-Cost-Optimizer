import {
  findModel,
  MODEL_PRICING,
  PRICING_VERSION,
  type ModelPricing,
  type PricingTier,
} from '../pricing/pricingConfig.js'
import type {
  LeverSavings,
  ModelOptionComparison,
  ModelRecommendation,
  WorkloadCalculationInput,
  WorkloadCostResult,
} from '../types/costCalculation.js'

export const METERLINE_DISCOUNT_PCT = 20
export const ROUTING_SMALL_MODEL_SHARE_PCT = 20

const TIER_RANK: Record<PricingTier, number> = { small: 0, mid: 1, flagship: 2 }
const ROUNDING_FACTOR = 1_000_000

function roundMoney(value: number): number {
  return Math.round((value + Number.EPSILON) * ROUNDING_FACTOR) / ROUNDING_FACTOR
}

function listCost(
  model: ModelPricing,
  requests: number,
  inputTokens: number,
  outputTokens: number,
): number {
  return (
    (requests * inputTokens * model.inputPerMillion +
      requests * outputTokens * model.outputPerMillion) /
    1_000_000
  )
}

function minimumTier(
  taskType: WorkloadCalculationInput['taskType'],
  quality: WorkloadCalculationInput['quality'],
): PricingTier {
  if (quality === 'frontier') return 'flagship'

  const taskRequiresMidTier = ['code', 'rag', 'agentic'].includes(taskType)
  if (taskRequiresMidTier) return 'mid'
  if (quality === 'cheapest') return 'small'
  return taskType === 'chat' ? 'mid' : 'small'
}

function explainTier(
  taskType: WorkloadCalculationInput['taskType'],
  quality: WorkloadCalculationInput['quality'],
  tier: PricingTier,
): string {
  const reason =
    quality === 'frontier'
      ? 'Frontier quality requires the flagship tier.'
      : ['code', 'rag', 'agentic'].includes(taskType)
        ? `${taskType} workloads use a mid-tier quality floor to avoid routing them to the smallest model.`
        : taskType === 'chat' && quality === 'good-enough'
          ? 'Good-enough chat uses a mid-tier quality floor.'
          : `${taskType} workloads can use the smallest tier for this quality requirement.`
  return `${reason.replace(/\.$/, '')}; the recommendation is the lowest-cost supported model at or above the ${tier} tier for this provider.`
}

function recommendCheaperModel(
  input: WorkloadCalculationInput,
  current: ModelPricing,
): { model: ModelPricing; cost: number } | null {
  const floor = minimumTier(input.taskType, input.quality)
  return (
    MODEL_PRICING.filter(
      (model) =>
        model.provider === input.provider &&
        TIER_RANK[model.tier] >= TIER_RANK[floor] &&
        model.id !== current.id,
    )
      .map((model) => ({
        model,
        cost: listCost(model, input.monthlyRequests, input.inputTokens, input.outputTokens),
      }))
      .filter(
        ({ cost }) =>
          cost < listCost(current, input.monthlyRequests, input.inputTokens, input.outputTokens),
      )
      .sort((a, b) => a.cost - b.cost || TIER_RANK[b.model.tier] - TIER_RANK[a.model.tier])[0] ??
    null
  )
}

function emptySavings(): LeverSavings {
  return {
    modelDowngrade: 0,
    promptCaching: 0,
    batchPricing: 0,
    intelligentRouting: 0,
    meterlineCapacity: 0,
  }
}

function comparisonModels(
  input: WorkloadCalculationInput,
  floor: PricingTier,
): ModelOptionComparison[] {
  return MODEL_PRICING.filter((model) => model.provider === input.provider)
    .map((model) => ({
      model,
      cost: listCost(model, input.monthlyRequests, input.inputTokens, input.outputTokens),
    }))
    .sort((a, b) => a.cost - b.cost)
    .slice(0, 3)
    .map(({ model, cost }) => {
      const meetsQualityFloor = TIER_RANK[model.tier] >= TIER_RANK[floor]
      return {
        modelId: model.id,
        label: model.label,
        provider: input.provider,
        monthlyCost: roundMoney(cost),
        inputPerMillion: model.inputPerMillion,
        outputPerMillion: model.outputPerMillion,
        tier: model.tier,
        meetsQualityFloor,
        tradeoff: meetsQualityFloor
          ? model.tier === floor
            ? `Meets the ${floor} tier floor for this workload.`
            : `Higher tier than required; offers additional quality headroom.`
          : `Below the ${floor} tier floor; validate quality before considering.`,
      }
    })
}

function unavailableResult(
  input: WorkloadCalculationInput,
  warnings: string[],
): WorkloadCostResult {
  return {
    workloadId: input.id ?? 'unassigned',
    currentMonthlyCost: null,
    recommendedModelMonthlyCost: null,
    optimizedMonthlyCost: null,
    monthlySavings: null,
    annualSavings: null,
    leverSavings: emptySavings(),
    recommendedModel: null,
    comparisonModels: [],
    routing: {
      enabled: false,
      recommendedModelSharePct: 100,
      smallestModelSharePct: 0,
      explanation:
        'Routing is unavailable because the selected model has no supported catalog price.',
    },
    meterline: {
      enabled: false,
      discountPct: METERLINE_DISCOUNT_PCT,
      explanation:
        'Meterline is unavailable because the selected model has no supported catalog price.',
    },
    warnings,
  }
}

export function calculateWorkloadCost(input: WorkloadCalculationInput): WorkloadCostResult {
  const current = findModel(input.provider, input.modelId)
  if (!current) {
    const reason =
      input.provider === 'open-weight'
        ? 'Hosted open-weight models do not have a single official provider price. Cost values are unavailable.'
        : `The model "${input.modelId}" is not in the supported pricing catalog (${PRICING_VERSION}).`
    return unavailableResult(input, [reason])
  }

  const warnings: string[] = []
  const cheaperRecommendation = recommendCheaperModel(input, current)
  if (!cheaperRecommendation) {
    warnings.push(
      `No cheaper supported model meets the ${minimumTier(input.taskType, input.quality)} quality floor for this task and provider.`,
    )
    if (TIER_RANK[current.tier] < TIER_RANK[minimumTier(input.taskType, input.quality)]) {
      warnings.push(
        'The current model is below the requested quality floor. No more expensive model is recommended by this savings engine.',
      )
    }
  }

  const floor = minimumTier(input.taskType, input.quality)
  const recommendationModel =
    cheaperRecommendation?.model ?? (TIER_RANK[current.tier] >= TIER_RANK[floor] ? current : null)
  const optimizedModel = recommendationModel ?? current
  const currentMonthlyCost = listCost(
    current,
    input.monthlyRequests,
    input.inputTokens,
    input.outputTokens,
  )
  const recommendedModelMonthlyCost = recommendationModel
    ? (cheaperRecommendation?.cost ?? currentMonthlyCost)
    : null
  const savings: LeverSavings = emptySavings()

  // Order: model downgrade, cache eligible interactive input, batch eligible traffic,
  // route remaining interactive traffic, then Meterline's commitment discount.
  savings.modelDowngrade = Math.max(
    0,
    currentMonthlyCost - (recommendedModelMonthlyCost ?? currentMonthlyCost),
  )

  const batchShare = input.batchPct / 100
  const interactiveRequests = input.monthlyRequests * (1 - batchShare)
  const batchRequests = input.monthlyRequests * batchShare
  const cacheableInputTokens = interactiveRequests * input.inputTokens * (input.cachePct / 100)

  if (optimizedModel.cacheInputPerMillion !== null) {
    savings.promptCaching =
      (cacheableInputTokens *
        Math.max(0, optimizedModel.inputPerMillion - optimizedModel.cacheInputPerMillion)) /
      1_000_000
  } else if (input.cachePct > 0) {
    warnings.push(
      'Prompt caching is unavailable for the recommended model; no caching savings are applied.',
    )
  }

  if (
    optimizedModel.batchInputPerMillion !== null &&
    optimizedModel.batchOutputPerMillion !== null
  ) {
    savings.batchPricing = Math.max(
      0,
      listCost(optimizedModel, batchRequests, input.inputTokens, input.outputTokens) -
        (batchRequests * input.inputTokens * optimizedModel.batchInputPerMillion +
          batchRequests * input.outputTokens * optimizedModel.batchOutputPerMillion) /
          1_000_000,
    )
  } else if (input.batchPct > 0) {
    warnings.push(
      'Batch pricing is unavailable for the recommended model; no batch savings are applied.',
    )
  }

  const routingEligible =
    ['chat', 'extraction', 'summarisation', 'rag'].includes(input.taskType) &&
    input.quality !== 'frontier' &&
    optimizedModel.tier !== 'small'
  const smallModel = routingEligible
    ? MODEL_PRICING.find((model) => model.provider === input.provider && model.tier === 'small')
    : undefined

  if (smallModel) {
    const routedRequests = interactiveRequests * (ROUTING_SMALL_MODEL_SHARE_PCT / 100)
    const uncachedInputTokens = input.inputTokens * (1 - input.cachePct / 100)
    const routedRecommendedCost = listCost(
      optimizedModel,
      routedRequests,
      uncachedInputTokens,
      input.outputTokens,
    )
    const routedSmallModelCost = listCost(
      smallModel,
      routedRequests,
      uncachedInputTokens,
      input.outputTokens,
    )
    savings.intelligentRouting = Math.max(0, routedRecommendedCost - routedSmallModelCost)
  }

  const spendBeforeMeterline = Math.max(
    0,
    (recommendedModelMonthlyCost ?? currentMonthlyCost) -
      savings.promptCaching -
      savings.batchPricing -
      savings.intelligentRouting,
  )
  savings.meterlineCapacity = spendBeforeMeterline * (METERLINE_DISCOUNT_PCT / 100)

  const optimizedMonthlyCost = Math.max(0, spendBeforeMeterline - savings.meterlineCapacity)
  const monthlySavings = Math.max(0, currentMonthlyCost - optimizedMonthlyCost)
  const recommendation: ModelRecommendation | null = recommendationModel
    ? {
        provider: input.provider,
        modelId: recommendationModel.id,
        label: recommendationModel.label,
        tier: recommendationModel.tier,
        explanation: cheaperRecommendation
          ? explainTier(input.taskType, input.quality, floor)
          : `Keep the current model: no cheaper supported model meets the ${floor} quality floor for this task and provider.`,
      }
    : null

  return {
    workloadId: input.id ?? 'unassigned',
    currentMonthlyCost: roundMoney(currentMonthlyCost),
    recommendedModelMonthlyCost: recommendationModel
      ? roundMoney(recommendedModelMonthlyCost ?? currentMonthlyCost)
      : null,
    optimizedMonthlyCost: roundMoney(optimizedMonthlyCost),
    monthlySavings: roundMoney(monthlySavings),
    annualSavings: roundMoney(monthlySavings * 12),
    leverSavings: {
      modelDowngrade: roundMoney(savings.modelDowngrade),
      promptCaching: roundMoney(savings.promptCaching),
      batchPricing: roundMoney(savings.batchPricing),
      intelligentRouting: roundMoney(savings.intelligentRouting),
      meterlineCapacity: roundMoney(savings.meterlineCapacity),
    },
    recommendedModel: recommendation,
    comparisonModels: comparisonModels(input, floor),
    routing: {
      enabled: smallModel !== undefined && savings.intelligentRouting > 0,
      recommendedModelSharePct:
        smallModel !== undefined && savings.intelligentRouting > 0 ? 80 : 100,
      smallestModelSharePct: smallModel !== undefined && savings.intelligentRouting > 0 ? 20 : 0,
      explanation:
        smallModel !== undefined && savings.intelligentRouting > 0
          ? '20% of interactive, non-batched traffic is routed to the smallest supported same-provider model; the repeated input prefix stays on the recommended model.'
          : 'Routing is disabled for frontier, code and agentic workloads, or when no cheaper supported small model is available.',
    },
    meterline: {
      enabled: true,
      discountPct: METERLINE_DISCOUNT_PCT,
      explanation:
        'The assumed 20% Meterline commitment discount is applied once to provider spend remaining after model, cache, batch and routing savings.',
    },
    warnings,
  }
}

export function calculateWorkloadCosts(inputs: WorkloadCalculationInput[]): WorkloadCostResult[] {
  return inputs.map(calculateWorkloadCost)
}
