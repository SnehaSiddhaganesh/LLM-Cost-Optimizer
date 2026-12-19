import { useCallback, useEffect, useState } from 'react'
import { createEmptyWorkload, loadWorkloads, saveWorkloads } from './storage'
import type { WorkloadFormValues } from './types'

/** Workload list state, restored from and persisted to localStorage. */
export function useWorkloads() {
  const [workloads, setWorkloads] = useState<WorkloadFormValues[]>(loadWorkloads)

  useEffect(() => saveWorkloads(workloads), [workloads])

  const add = useCallback((patch?: Partial<WorkloadFormValues>) =>
    setWorkloads((w) => [
      ...w,
      patch ? { ...createEmptyWorkload(), ...patch } : createEmptyWorkload(),
    ]), [])
  const remove = useCallback(
    (id: string) => setWorkloads((w) => (w.length > 1 ? w.filter((x) => x.id !== id) : w)),
    [],
  )
  const update = useCallback(
    (id: string, patch: Partial<WorkloadFormValues>) =>
      setWorkloads((w) => w.map((x) => (x.id === id ? { ...x, ...patch } : x))),
    [],
  )
  return { workloads, add, remove, update }
}
