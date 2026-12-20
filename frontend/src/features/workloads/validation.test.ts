import { createEmptyWorkload } from './storage'
import type { WorkloadFormValues } from './types'
import { toWorkloadInput, validateWorkload } from './validation'

const valid = (): WorkloadFormValues => ({
  ...createEmptyWorkload(),
  taskType: 'chat',
  quality: 'good-enough',
  monthlyRequests: '250000',
  inputTokens: '1200',
  outputTokens: '300',
  cachePct: '40',
  batchPct: '10',
})

describe('validateWorkload', () => {
  it('accepts a complete workload and parses numbers', () => {
    expect(validateWorkload(valid())).toEqual({})
    expect(toWorkloadInput(valid())).toMatchObject({ monthlyRequests: 250000, cachePct: 40 })
  })

  it('flags empty required fields', () => {
    const e = validateWorkload(createEmptyWorkload())
    expect(Object.keys(e).sort()).toEqual(
      ['inputTokens', 'monthlyRequests', 'outputTokens', 'quality', 'taskType'].sort(),
    )
  })

  it('rejects decimals, negatives and out-of-range values', () => {
    expect(validateWorkload({ ...valid(), monthlyRequests: '1.5' }).monthlyRequests).toMatch(
      /whole/,
    )
    expect(validateWorkload({ ...valid(), inputTokens: '-5' }).inputTokens).toMatch(/whole/)
    expect(validateWorkload({ ...valid(), outputTokens: '0' }).outputTokens).toMatch(/between/)
    expect(validateWorkload({ ...valid(), cachePct: '101' }).cachePct).toMatch(/100/)
    expect(validateWorkload({ ...valid(), batchPct: 'abc' }).batchPct).toBeDefined()
  })

  it('rejects zero monthly requests', () => {
    const workload = { ...valid(), monthlyRequests: '0' }

    expect(validateWorkload(workload).monthlyRequests).toMatch(/between/)
    expect(toWorkloadInput(workload)).toBeNull()
  })

  it('rejects a model from a different provider', () => {
    expect(validateWorkload({ ...valid(), modelId: 'llama-8b' }).modelId).toBeDefined()
    expect(toWorkloadInput({ ...valid(), modelId: 'llama-8b' })).toBeNull()
  })
})
