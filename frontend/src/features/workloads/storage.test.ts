import { STORAGE_KEY, createEmptyWorkload, loadWorkloads, saveWorkloads } from './storage'

beforeEach(() => localStorage.clear())

describe('workload storage', () => {
  it('restores what was saved', () => {
    const w = {
      ...createEmptyWorkload(),
      provider: 'google' as const,
      modelId: 'gemini-flash',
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
    expect(w.modelId).toBe('gpt-5')
    expect(w.quality).toBe('')
  })
})
