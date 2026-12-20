import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Logo } from '@/features/landing/Logo'
import { ResultsDashboard } from '@/features/results/ResultsDashboard'
import { loadWorkloads } from '@/features/workloads/storage'
import type { WorkloadInput } from '@/features/workloads/types'
import { countErrors, toWorkloadInput, validateAll } from '@/features/workloads/validation'
import { ApiError } from '@/services/apiClient'
import { calculateWorkloads, type CostCalculationResponse } from '@/services/costCalculationService'

type LoadState =
  | { status: 'loading' }
  | { status: 'ready'; workloads: WorkloadInput[]; calculation: CostCalculationResponse }
  | { status: 'error'; message: string }

export function ResultsPage() {
  const [state, setState] = useState<LoadState>({ status: 'loading' })

  useEffect(() => {
    let active = true
    void Promise.resolve().then(async () => {
      const workloads = loadWorkloads()
      const errors = countErrors(validateAll(workloads))
      const unconfirmed = workloads.some(
        (workload) => workload.aiExtracted && !workload.aiConfirmed,
      )
      if (errors > 0 || unconfirmed) {
        if (active) {
          setState({
            status: 'error',
            message: unconfirmed
              ? 'Review and confirm AI-extracted values before generating results.'
              : 'Complete the required workload fields before generating results.',
          })
        }
        return
      }

      const inputs = workloads
        .map(toWorkloadInput)
        .filter((value): value is WorkloadInput => value !== null)
      try {
        const calculation = await calculateWorkloads(inputs)
        if (active) setState({ status: 'ready', workloads: calculation.workloads, calculation })
      } catch (error) {
        if (!active) return
        setState({
          status: 'error',
          message:
            error instanceof ApiError
              ? error.message
              : 'Unable to calculate results right now. Please try again.',
        })
      }
    })

    return () => {
      active = false
    }
  }, [])

  if (state.status === 'ready') {
    return <ResultsDashboard workloads={state.workloads} calculation={state.calculation} />
  }

  return (
    <div className="min-h-screen bg-paper">
      <header className="border-b border-line bg-white">
        <div className="wrap flex h-16 items-center">
          <Link to="/" aria-label="LLM Cost Optimizer home">
            <Logo />
          </Link>
        </div>
      </header>
      <main className="wrap grid min-h-[70vh] max-w-3xl place-content-center py-12">
        {state.status === 'loading' ? (
          <div className="text-center" role="status">
            <div className="mx-auto size-10 animate-spin rounded-full border-4 border-line border-t-ink" />
            <h1 className="mt-5 font-display text-2xl font-bold">Building your cost snapshot…</h1>
            <p className="mt-2 text-sm text-ink-soft">
              Comparing supported models and optimization levers.
            </p>
          </div>
        ) : (
          <section className="rounded-xl border border-line bg-white p-6 text-center shadow-sm sm:p-9">
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-ink-soft">
              Results unavailable
            </p>
            <h1 className="mt-2 font-display text-2xl font-bold">
              We couldn’t build this analysis.
            </h1>
            <p role="alert" className="mx-auto mt-3 max-w-lg text-sm leading-relaxed text-ink-soft">
              {state.message}
            </p>
            <Link
              to="/workloads"
              className="mt-6 inline-flex h-12 items-center justify-center rounded-md bg-ink px-6 font-semibold text-white transition-colors hover:bg-[#1c3459]"
            >
              Edit workloads
            </Link>
          </section>
        )}
      </main>
    </div>
  )
}
