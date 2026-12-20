import { STORAGE_KEY, createEmptyWorkload, loadWorkloads, saveWorkloads } from './storage'

beforeEach(() => localStorage.clear())

describe('workload storage', () => {
  it('restores what was saved', () => {
    const w = {
      ...createEmptyWorkload(),
      provider: 'google' as const,
      modelId: 'gemini-3.8-flash',
      monthlyRequests: '5000',
    }
    saveWorkloads([w])
    expect(loadWorkloads()).toEqual([w])
  })

  it('falls back to one empty row on corrupt data', () => {
    localStorage.setItem(STORAGE_KEY, '{not json')
    expect(loadWorkloads()).toHaveLength(1)
  })

  it('repairs unknown providers and mismatched models', () => {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify([{ id: 'a', provider: 'nope', modelId: 'x', quality: 'zzz' }]),
    )
    const [w] = loadWorkloads()
    expect(w.provider).toBe('openai')
    expect(w.modelId).toBe('gpt-6.3-astra')
    expect(w.quality).toBe('')
  })

  it('repairs duplicate ids so workload rows have stable React keys', () => {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify([createEmptyWorkload(), createEmptyWorkload()]),
    )
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY)!)
    saved[1].id = saved[0].id
    localStorage.setItem(STORAGE_KEY, JSON.stringify(saved))

    const workloads = loadWorkloads()
    expect(workloads[0].id).not.toBe(workloads[1].id)
  })

  it('preserves unconfirmed AI origin even when no fields were inferred', () => {
    const extracted = {
      ...createEmptyWorkload(),
      aiExtracted: true,
      aiConfirmed: false,
      inferredFields: [],
    }
    saveWorkloads([extracted])
    expect(loadWorkloads()[0]).toMatchObject({
      aiExtracted: true,
      aiConfirmed: false,
      inferredFields: [],
    })
  })
})
