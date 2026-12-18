import { useEffect, useState } from 'react'
import { getHealth } from '@/services/healthService'
import type { HealthResponse } from '@/types/api'

type State =
  | { status: 'loading' }
  | { status: 'success'; data: HealthResponse }
  | { status: 'error'; message: string }

/** Polls the backend health endpoint once on mount. */
export function useHealth(): State {
  const [state, setState] = useState<State>({ status: 'loading' })

  useEffect(() => {
    let cancelled = false
    getHealth()
      .then((data) => !cancelled && setState({ status: 'success', data }))
      .catch((err: unknown) => {
        if (cancelled) return
        setState({ status: 'error', message: err instanceof Error ? err.message : 'Unknown error' })
      })
    return () => {
      cancelled = true
    }
  }, [])

  return state
}
