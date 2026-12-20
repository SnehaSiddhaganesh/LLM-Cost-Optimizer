import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { Logo } from '@/features/landing/Logo'
import { ResultsDashboard } from '@/features/results/ResultsDashboard'
import { getSavedReport, type SavedReportResponse } from '@/services/costCalculationService'

type State =
  | { status: 'loading' }
  | { status: 'ready'; report: SavedReportResponse['report'] }
  | { status: 'error'; message: string }

export function SavedReportPage() {
  const { publicId } = useParams()
  const [state, setState] = useState<State>(() =>
    publicId ? { status: 'loading' } : { status: 'error', message: 'This report link is invalid.' },
  )

  useEffect(() => {
    let active = true
    if (!publicId) return

    void getSavedReport(publicId)
      .then(({ report }) => {
        if (active) setState({ status: 'ready', report })
      })
      .catch((error: unknown) => {
        if (active) {
          setState({
            status: 'error',
            message: error instanceof Error ? error.message : 'Unable to load this report.',
          })
        }
      })

    return () => {
      active = false
    }
  }, [publicId])

  if (state.status === 'ready') {
    return (
      <ResultsDashboard
        workloads={state.report.workloads}
        calculation={state.report.calculation}
        allowSave={false}
      />
    )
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
            <h1 className="mt-5 font-display text-2xl font-bold">Loading your saved report…</h1>
          </div>
        ) : (
          <section className="rounded-xl border border-line bg-white p-6 text-center shadow-sm sm:p-9">
            <h1 className="font-display text-2xl font-bold">Report unavailable</h1>
            <p role="alert" className="mx-auto mt-3 max-w-lg text-sm text-ink-soft">
              {state.message}
            </p>
            <Link
              to="/"
              className="mt-6 inline-flex h-12 items-center justify-center rounded-md bg-ink px-6 font-semibold text-white transition-colors hover:bg-[#1c3459]"
            >
              Return home
            </Link>
          </section>
        )}
      </main>
    </div>
  )
}
