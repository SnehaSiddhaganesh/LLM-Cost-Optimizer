import { lazy, Suspense, useEffect, useMemo, useState } from 'react'
import type { FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { Button } from '@/components/ui/Button'
import { Logo } from '@/features/landing/Logo'
import { MODELS } from '@/features/workloads/modelCatalog'
import {
  PROVIDER_LABELS,
  TASK_LABELS,
  TIER_LABELS,
  type WorkloadInput,
} from '@/features/workloads/types'
import { formatCurrency, formatNumber } from '@/utils/format'
import type {
  CostCalculationResponse,
  ModelOptionComparison,
  WorkloadCostResult,
} from '@/services/costCalculationService'
import { saveReport } from '@/services/costCalculationService'

const PRICE_WATCH_KEY = 'llm-cost-optimizer:price-watch:v1'
const SavingsChart = lazy(() =>
  import('./SavingsChart').then((module) => ({ default: module.SavingsChart })),
)

interface PriceSnapshot {
  models: Array<
    Pick<ModelOptionComparison, 'provider' | 'modelId' | 'inputPerMillion' | 'outputPerMillion'>
  >
}

interface Props {
  workloads: WorkloadInput[]
  calculation: CostCalculationResponse
  allowSave?: boolean
}

const modelName = (provider: string, modelId: string) =>
  MODELS.find((model) => model.provider === provider && model.id === modelId)?.label ?? modelId

const formatOrDash = (value: number | null) => (value === null ? '—' : formatCurrency(value))

function getSnapshotModels(results: WorkloadCostResult[]) {
  const models = new Map<string, ModelOptionComparison>()
  for (const result of results) {
    for (const model of result.comparisonModels) {
      models.set(`${model.provider}/${model.modelId}`, model)
    }
  }
  return [...models.values()]
}

function readPriceSnapshot(): PriceSnapshot | null {
  try {
    const raw = localStorage.getItem(PRICE_WATCH_KEY)
    return raw ? (JSON.parse(raw) as PriceSnapshot) : null
  } catch {
    return null
  }
}

function findPriceDrop(
  snapshot: PriceSnapshot | null,
  results: WorkloadCostResult[],
): string | null {
  if (!snapshot) return null
  const currentModels = getSnapshotModels(results)
  for (const oldPrice of snapshot.models) {
    const current = currentModels.find(
      (model) => model.provider === oldPrice.provider && model.modelId === oldPrice.modelId,
    )
    if (
      current &&
      (current.inputPerMillion < oldPrice.inputPerMillion ||
        current.outputPerMillion < oldPrice.outputPerMillion)
    ) {
      return `${current.label} has a lower list price than when you started watching.`
    }
  }
  return null
}

function MetricCard({
  label,
  value,
  detail,
  accent,
}: {
  label: string
  value: string
  detail: string
  accent?: string
}) {
  return (
    <article className="rounded-xl border border-line bg-white p-5 shadow-sm sm:p-6">
      <p className="text-sm font-medium text-ink-soft">{label}</p>
      <p className={`mt-3 font-display text-3xl font-bold tracking-tight ${accent ?? 'text-ink'}`}>
        {value}
      </p>
      <p className="mt-2 text-sm text-ink-soft">{detail}</p>
    </article>
  )
}

function WorkloadCard({ input, result }: { input: WorkloadInput; result: WorkloadCostResult }) {
  const providerName = PROVIDER_LABELS[input.provider]
  const recommendationReason =
    result.recommendedModel?.explanation ??
    result.warnings[0] ??
    'No cheaper supported model meets this workload’s quality requirement.'

  return (
    <article className="overflow-hidden rounded-xl border border-line bg-white shadow-sm">
      <div className="flex flex-col gap-3 border-b border-line bg-white px-5 py-5 sm:flex-row sm:items-center sm:justify-between sm:px-7">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-ink-soft">
            {providerName} · {TASK_LABELS[input.taskType]}
          </p>
          <h3 className="mt-1 font-display text-xl font-bold">
            {modelName(input.provider, input.modelId)}
          </h3>
          <p className="mt-1 text-sm text-ink-soft">Current model</p>
        </div>
        <span className="w-fit rounded-full bg-paper px-3 py-1 text-sm font-medium text-ink-soft">
          {TIER_LABELS[MODELS.find((model) => model.id === input.modelId)?.tier ?? 'mid']} tier
        </span>
      </div>

      <div className="grid gap-px bg-line sm:grid-cols-3">
        <div className="bg-white p-5 sm:px-7">
          <p className="text-sm text-ink-soft">Current monthly cost</p>
          <p className="mt-2 text-2xl font-semibold tabular-nums">
            {formatOrDash(result.currentMonthlyCost)}
          </p>
        </div>
        <div className="bg-white p-5 sm:px-7">
          <p className="text-sm text-ink-soft">Recommended model</p>
          <p className="mt-2 text-lg font-semibold">
            {result.recommendedModel?.label ?? 'No cheaper fit found'}
          </p>
          <p className="mt-1 text-xs text-ink-soft">
            {result.recommendedModel
              ? `${PROVIDER_LABELS[result.recommendedModel.provider]} · ${TIER_LABELS[result.recommendedModel.tier]}`
              : 'Keeping your current model'}
          </p>
        </div>
        <div className="bg-white p-5 sm:px-7">
          <p className="text-sm text-ink-soft">Optimized monthly cost</p>
          <p className="mt-2 text-2xl font-semibold tabular-nums text-mint">
            {formatOrDash(result.optimizedMonthlyCost)}
          </p>
          <p className="mt-1 text-xs text-ink-soft">
            Total savings: {formatOrDash(result.monthlySavings)} / month
          </p>
        </div>
      </div>

      <dl className="grid gap-px border-t border-line bg-line sm:grid-cols-3">
        <div className="bg-white p-4 sm:px-7">
          <dt className="text-xs text-ink-soft">Monthly requests</dt>
          <dd className="mt-1 font-semibold tabular-nums">{formatNumber(input.monthlyRequests)}</dd>
        </div>
        <div className="bg-white p-4 sm:px-7">
          <dt className="text-xs text-ink-soft">Input tokens per request</dt>
          <dd className="mt-1 font-semibold tabular-nums">{formatNumber(input.inputTokens)}</dd>
        </div>
        <div className="bg-white p-4 sm:px-7">
          <dt className="text-xs text-ink-soft">Output tokens per request</dt>
          <dd className="mt-1 font-semibold tabular-nums">{formatNumber(input.outputTokens)}</dd>
        </div>
      </dl>

      <div className="border-t border-line bg-paper/60 px-5 py-4 sm:px-7">
        <p className="text-sm leading-relaxed">
          <span className="font-semibold">Recommendation: </span>
          {recommendationReason}
        </p>
        {result.warnings.length > 0 && (
          <ul className="mt-2 space-y-1 text-xs text-amber-900">
            {result.warnings.map((warning) => (
              <li key={warning}>• {warning}</li>
            ))}
          </ul>
        )}
      </div>

      <div className="border-t border-line px-5 py-5 sm:px-7">
        <div className="flex flex-wrap items-end justify-between gap-2">
          <div>
            <h4 className="font-semibold">Compare model options</h4>
            <p className="mt-1 text-xs text-ink-soft">
              Estimated monthly list price for this workload, before optimization discounts.
            </p>
          </div>
          <span className="text-xs text-ink-soft">Up to 3 supported models</span>
        </div>
        {result.comparisonModels.length ? (
          <div className="mt-4 overflow-x-auto">
            <table className="w-full min-w-[620px] border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-line text-xs uppercase tracking-wide text-ink-soft">
                  <th className="py-2 pr-4 font-medium">Model</th>
                  <th className="py-2 pr-4 font-medium">Provider</th>
                  <th className="py-2 pr-4 text-right font-medium">Price / month</th>
                  <th className="py-2 pr-4 font-medium">Quality</th>
                  <th className="py-2 font-medium">Trade-off</th>
                </tr>
              </thead>
              <tbody>
                {result.comparisonModels.map((option) => (
                  <tr key={option.modelId} className="border-b border-line/70 last:border-0">
                    <td className="py-3 pr-4 font-medium">{option.label}</td>
                    <td className="py-3 pr-4 text-ink-soft">{PROVIDER_LABELS[option.provider]}</td>
                    <td className="py-3 pr-4 text-right font-medium tabular-nums">
                      {formatCurrency(option.monthlyCost)}
                    </td>
                    <td className="py-3 pr-4">{TIER_LABELS[option.tier]}</td>
                    <td className="max-w-[260px] py-3 text-xs leading-relaxed text-ink-soft">
                      {option.tradeoff}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="mt-4 rounded-lg bg-paper p-4 text-sm text-ink-soft">
            Comparison prices aren’t available for this model/provider. No price has been estimated.
          </p>
        )}
      </div>
    </article>
  )
}

export function ResultsDashboard({ workloads, calculation, allowSave = true }: Props) {
  const resultsById = useMemo(
    () => new Map(calculation.results.map((result) => [result.workloadId, result])),
    [calculation.results],
  )
  const allAvailable = calculation.results.every(
    (result) =>
      result.currentMonthlyCost !== null &&
      result.optimizedMonthlyCost !== null &&
      result.monthlySavings !== null &&
      result.annualSavings !== null,
  )
  const totals = calculation.results.reduce(
    (sum, result) => ({
      current: sum.current + (result.currentMonthlyCost ?? 0),
      optimized: sum.optimized + (result.optimizedMonthlyCost ?? 0),
      monthlySavings: sum.monthlySavings + (result.monthlySavings ?? 0),
      annualSavings: sum.annualSavings + (result.annualSavings ?? 0),
    }),
    { current: 0, optimized: 0, monthlySavings: 0, annualSavings: 0 },
  )
  const chartData = [
    {
      label: 'Model downgrade',
      savings: calculation.results.reduce(
        (sum, result) => sum + result.leverSavings.modelDowngrade,
        0,
      ),
    },
    {
      label: 'Prompt caching',
      savings: calculation.results.reduce(
        (sum, result) => sum + result.leverSavings.promptCaching,
        0,
      ),
    },
    {
      label: 'Batch processing',
      savings: calculation.results.reduce(
        (sum, result) => sum + result.leverSavings.batchPricing,
        0,
      ),
    },
    {
      label: 'Intelligent routing',
      savings: calculation.results.reduce(
        (sum, result) => sum + result.leverSavings.intelligentRouting,
        0,
      ),
    },
  ]
  const meterlineSavings = calculation.results.reduce(
    (sum, result) => sum + result.leverSavings.meterlineCapacity,
    0,
  )
  const canIntroduceMeterline = allAvailable && totals.monthlySavings > 1000
  const lowSavings = allAvailable && totals.monthlySavings < 50
  const [watchMessage, setWatchMessage] = useState<string | null>(null)
  const [lead, setLead] = useState({
    email: '',
    companyName: '',
    jobRole: '',
    spendingBand: '',
  })
  const [saveState, setSaveState] = useState<
    | { status: 'idle' }
    | { status: 'saving' }
    | { status: 'saved'; reportUrl: string; emailSent: boolean }
    | { status: 'error'; message: string }
  >({ status: 'idle' })
  const [copyState, setCopyState] = useState<'idle' | 'copied' | 'error'>('idle')
  const [watching, setWatching] = useState(() => Boolean(readPriceSnapshot()))
  const [priceDrop, setPriceDrop] = useState(() =>
    findPriceDrop(readPriceSnapshot(), calculation.results),
  )

  useEffect(() => {
    if (!priceDrop) return
    const timer = window.setTimeout(() => {
      try {
        localStorage.setItem(
          PRICE_WATCH_KEY,
          JSON.stringify({ models: getSnapshotModels(calculation.results) }),
        )
      } catch {
        setWatchMessage('A price dropped, but this browser could not update your local watch list.')
      }
    }, 0)
    return () => window.clearTimeout(timer)
  }, [calculation.results, priceDrop])

  const startWatching = () => {
    try {
      localStorage.setItem(
        PRICE_WATCH_KEY,
        JSON.stringify({ models: getSnapshotModels(calculation.results) }),
      )
      setWatching(true)
      setPriceDrop(null)
      setWatchMessage(
        'Price watch saved in this browser. We’ll check these model prices the next time you run an analysis; this does not send email or push notifications.',
      )
    } catch {
      setWatchMessage(
        'Could not save the price watch in this browser. Check local storage settings.',
      )
    }
  }

  const submitReport = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setSaveState({ status: 'saving' })
    try {
      const saved = await saveReport({
        publicId: calculation.reportId,
        ...lead,
        spendingBand: lead.spendingBand || undefined,
        website: new FormData(event.currentTarget).get('website')?.toString(),
      })
      setSaveState({ status: 'saved', ...saved })
    } catch (error) {
      setSaveState({
        status: 'error',
        message:
          error instanceof Error ? error.message : 'Unable to save your report. Please try again.',
      })
    }
  }

  const copyShareUrl = async () => {
    try {
      await navigator.clipboard.writeText(calculation.shareUrl)
      setCopyState('copied')
    } catch {
      setCopyState('error')
    }
  }

  return (
    <div className="min-h-screen bg-paper pb-16">
      <header className="border-b border-line bg-white">
        <div className="wrap flex h-16 items-center justify-between gap-4">
          <Link to="/" aria-label="LLM Cost Optimizer home">
            <Logo />
          </Link>
          <Link
            to="/workloads"
            className="rounded-md border border-line px-4 py-2 text-sm font-semibold transition-colors hover:bg-paper"
          >
            Edit workloads
          </Link>
        </div>
      </header>

      <main className="wrap max-w-6xl py-9 sm:py-12">
        <section className="relative overflow-hidden rounded-2xl bg-ink px-6 py-8 text-white shadow-lg sm:px-10 sm:py-10">
          <div className="pointer-events-none absolute -right-20 -top-32 size-80 rounded-full border-[40px] border-white/5" />
          <div className="relative">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#ffd35a]">
              Your LLM cost snapshot
            </p>
            <h1 className="mt-3 max-w-3xl font-display text-3xl font-bold tracking-tight sm:text-4xl">
              Keep the quality. Lose the waste.
            </h1>
            <p className="mt-3 max-w-2xl text-sm leading-relaxed text-white/75 sm:text-base">
              A deterministic estimate from your confirmed workload inputs and pricing snapshot{' '}
              <span className="font-semibold text-white">{calculation.pricingVersion}</span>.
            </p>
          </div>
        </section>

        <section className="mt-5 flex flex-col gap-3 rounded-xl border border-line bg-white p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
          <div className="min-w-0">
            <h2 className="font-semibold">Share this report</h2>
            <a
              href={calculation.shareUrl}
              className="mt-1 block break-all text-sm text-ink-soft underline"
            >
              {calculation.shareUrl}
            </a>
            {copyState === 'copied' && (
              <p role="status" className="mt-1 text-sm text-mint">
                Link copied.
              </p>
            )}
            {copyState === 'error' && (
              <p role="alert" className="mt-1 text-sm text-red-700">
                Could not copy the link. Select and copy the URL above.
              </p>
            )}
          </div>
          <Button type="button" size="sm" variant="dark" onClick={copyShareUrl}>
            Copy link
          </Button>
        </section>

        <section
          aria-label="Monthly and annual cost summary"
          className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4"
        >
          <MetricCard
            label="Current monthly spend"
            value={allAvailable ? formatCurrency(totals.current) : 'Unavailable'}
            detail={
              allAvailable
                ? 'At current provider and model selections'
                : 'At least one model has no supported price'
            }
          />
          <MetricCard
            label="Optimized monthly spend"
            value={allAvailable ? formatCurrency(totals.optimized) : 'Unavailable'}
            detail="After selected optimization levers"
          />
          <MetricCard
            label="Monthly savings"
            value={allAvailable ? formatCurrency(totals.monthlySavings) : 'Unavailable'}
            detail={
              allAvailable
                ? `${formatNumber(workloads.length)} workload${workloads.length === 1 ? '' : 's'} analyzed`
                : 'Partial totals are not presented as complete'
            }
            accent="text-mint"
          />
          <MetricCard
            label="Annual savings"
            value={allAvailable ? formatCurrency(totals.annualSavings) : 'Unavailable'}
            detail="Projected at the same monthly usage"
            accent="text-mint"
          />
        </section>

        {canIntroduceMeterline && (
          <section className="mt-6 overflow-hidden rounded-xl border border-[#f1c34c] bg-[#fff9e6] p-5 sm:flex sm:items-center sm:justify-between sm:gap-8 sm:p-7">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#7b5800]">
                Significant savings opportunity
              </p>
              <h2 className="mt-2 font-display text-2xl font-bold">Meet Meterline</h2>
              <p className="mt-2 max-w-3xl text-sm leading-relaxed text-ink-soft">
                Your modeled savings exceed $1,000 per month. The estimate already includes{' '}
                {formatCurrency(meterlineSavings)}/month from Meterline’s assumed 20%
                committed-capacity discount. Confirm eligibility and terms before making a
                commitment.
              </p>
            </div>
            <span className="mt-4 inline-flex shrink-0 rounded-full bg-[#f7b801] px-4 py-2 text-sm font-bold text-ink sm:mt-0">
              {formatCurrency(totals.monthlySavings)} saved / month
            </span>
          </section>
        )}

        {lowSavings && (
          <section className="mt-6 rounded-xl border border-line bg-white p-5 sm:flex sm:items-center sm:justify-between sm:gap-8 sm:p-7">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.16em] text-mint">
                {totals.monthlySavings === 0 ? 'Already efficient' : 'Limited savings opportunity'}
              </p>
              <h2 className="mt-2 font-display text-xl font-bold">
                Your setup is already in good shape.
              </h2>
              <p className="mt-2 max-w-2xl text-sm leading-relaxed text-ink-soft">
                We estimate {formatCurrency(totals.monthlySavings)} in monthly savings using this
                pricing snapshot. Rather than overstate the opportunity, you can watch for provider
                price drops and rerun this analysis later.
              </p>
            </div>
            <Button
              type="button"
              size="sm"
              variant="dark"
              className="mt-4 shrink-0 sm:mt-0"
              onClick={startWatching}
            >
              {watching ? 'Refresh price watch' : 'Watch for price drops'}
            </Button>
          </section>
        )}

        {priceDrop && (
          <p
            role="status"
            className="mt-5 rounded-lg border border-mint/30 bg-mint/5 p-4 text-sm font-medium text-mint"
          >
            Price drop detected: {priceDrop}
          </p>
        )}
        {watchMessage && (
          <p role="status" className="mt-3 text-sm text-ink-soft">
            {watchMessage}
          </p>
        )}

        <section className="mt-8 grid gap-6 lg:grid-cols-[minmax(0,1.35fr)_minmax(280px,0.65fr)]">
          <article className="rounded-xl border border-line bg-white p-5 shadow-sm sm:p-7">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.14em] text-ink-soft">
                  Savings breakdown
                </p>
                <h2 className="mt-1 font-display text-xl font-bold">Where the savings come from</h2>
              </div>
              <span className="rounded-full bg-paper px-3 py-1 text-xs font-medium text-ink-soft">
                Per month
              </span>
            </div>
            {allAvailable ? (
              <>
                <Suspense
                  fallback={<div className="mt-5 h-[280px] animate-pulse rounded-lg bg-paper" />}
                >
                  <SavingsChart data={chartData} />
                </Suspense>
                <p className="sr-only">
                  Savings contributions:{' '}
                  {chartData
                    .map((item) => `${item.label} ${formatCurrency(item.savings)}`)
                    .join(', ')}
                </p>
                <p className="border-t border-line pt-3 text-xs text-ink-soft">
                  Meterline committed capacity contributes {formatCurrency(meterlineSavings)}/month
                  and is shown separately from the chart.
                </p>
              </>
            ) : (
              <p className="mt-5 rounded-lg bg-paper p-5 text-sm text-ink-soft">
                The savings chart is hidden because at least one workload has an unsupported model
                price. Review its warning below for details.
              </p>
            )}
          </article>

          <aside className="rounded-xl bg-[#eaf4f1] p-5 sm:p-7">
            <p className="text-xs font-bold uppercase tracking-[0.14em] text-mint">
              Your optimization plan
            </p>
            <h2 className="mt-1 font-display text-xl font-bold">
              Small changes, clear trade-offs.
            </h2>
            <ul className="mt-5 space-y-4">
              {[
                [
                  '1',
                  'Choose the right model tier',
                  'Keep quality where it matters; use smaller models only where they fit.',
                ],
                [
                  '2',
                  'Reuse repeated context',
                  'Apply provider prompt caching to eligible repeated input prefixes.',
                ],
                ['3', 'Batch flexible work', 'Use provider batch pricing where requests can wait.'],
                [
                  '4',
                  'Route routine requests',
                  'Send the defined share of eligible traffic to a smaller model.',
                ],
              ].map(([step, title, copy]) => (
                <li key={step} className="flex gap-3">
                  <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-white text-xs font-bold text-mint">
                    {step}
                  </span>
                  <div>
                    <p className="text-sm font-semibold">{title}</p>
                    <p className="mt-0.5 text-xs leading-relaxed text-ink-soft">{copy}</p>
                  </div>
                </li>
              ))}
            </ul>
          </aside>
        </section>

        <section className="mt-10">
          <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-ink-soft">
                Workload analysis
              </p>
              <h2 className="mt-1 font-display text-2xl font-bold">Recommendations by workload</h2>
            </div>
            <p className="text-sm text-ink-soft">
              {formatNumber(workloads.length)} workload{workloads.length === 1 ? '' : 's'}
            </p>
          </div>
          <div className="space-y-5">
            {workloads.map((input) => {
              const result = resultsById.get(input.id)
              if (!result) return null
              return <WorkloadCard key={input.id} input={input} result={result} />
            })}
          </div>
        </section>

        {allowSave && (
          <section className="mt-10 rounded-xl border border-line bg-white p-5 shadow-sm sm:p-7">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-ink-soft">
                Keep your results
              </p>
              <h2 className="mt-1 font-display text-2xl font-bold">Email me this report</h2>
              <p className="mt-2 text-sm leading-relaxed text-ink-soft">
                This report is already saved with its own public link. Email the link to yourself;
                your contact details are kept separate and are not shown on the report page.
              </p>
            </div>
            {saveState.status === 'saved' ? (
              <div
                role={saveState.emailSent ? 'status' : 'alert'}
                className={`mt-5 rounded-lg border p-4 text-sm ${
                  saveState.emailSent
                    ? 'border-mint/30 bg-mint/5 text-ink'
                    : 'border-amber-300 bg-amber-50 text-amber-950'
                }`}
              >
                <p className="font-semibold">
                  {saveState.emailSent
                    ? 'Report saved. Check your inbox for the link.'
                    : 'Report saved, but we could not send the email.'}
                </p>
                <a
                  href={saveState.reportUrl}
                  className="mt-2 inline-block break-all font-medium underline"
                >
                  {saveState.reportUrl}
                </a>
              </div>
            ) : (
              <form className="mt-5 grid gap-4 sm:grid-cols-2" onSubmit={submitReport}>
                <div
                  aria-hidden="true"
                  className="absolute -left-[10000px] size-px overflow-hidden"
                >
                  <label htmlFor="lead-website">Leave this field empty</label>
                  <input id="lead-website" name="website" tabIndex={-1} autoComplete="off" />
                </div>
                <div>
                  <label htmlFor="lead-email" className="mb-1.5 block text-sm font-medium">
                    Email <span aria-hidden="true">*</span>
                  </label>
                  <input
                    id="lead-email"
                    type="email"
                    autoComplete="email"
                    required
                    maxLength={254}
                    value={lead.email}
                    onChange={(event) => setLead({ ...lead, email: event.target.value })}
                    className="h-11 w-full rounded-md border border-line px-3 text-sm focus:border-ink focus:outline-none"
                  />
                </div>
                <div>
                  <label htmlFor="lead-company" className="mb-1.5 block text-sm font-medium">
                    Company name <span className="text-ink-soft">(optional)</span>
                  </label>
                  <input
                    id="lead-company"
                    autoComplete="organization"
                    maxLength={120}
                    value={lead.companyName}
                    onChange={(event) => setLead({ ...lead, companyName: event.target.value })}
                    className="h-11 w-full rounded-md border border-line px-3 text-sm focus:border-ink focus:outline-none"
                  />
                </div>
                <div>
                  <label htmlFor="lead-role" className="mb-1.5 block text-sm font-medium">
                    Job role <span className="text-ink-soft">(optional)</span>
                  </label>
                  <input
                    id="lead-role"
                    autoComplete="organization-title"
                    maxLength={120}
                    value={lead.jobRole}
                    onChange={(event) => setLead({ ...lead, jobRole: event.target.value })}
                    className="h-11 w-full rounded-md border border-line px-3 text-sm focus:border-ink focus:outline-none"
                  />
                </div>
                <div>
                  <label htmlFor="lead-spend" className="mb-1.5 block text-sm font-medium">
                    Monthly LLM spending <span className="text-ink-soft">(optional)</span>
                  </label>
                  <select
                    id="lead-spend"
                    value={lead.spendingBand}
                    onChange={(event) => setLead({ ...lead, spendingBand: event.target.value })}
                    className="h-11 w-full rounded-md border border-line bg-white px-3 text-sm focus:border-ink focus:outline-none"
                  >
                    <option value="">Select a range</option>
                    <option value="under-1k">Under $1,000</option>
                    <option value="1k-10k">$1,000–$10,000</option>
                    <option value="10k-50k">$10,000–$50,000</option>
                    <option value="50k-100k">$50,000–$100,000</option>
                    <option value="over-100k">Over $100,000</option>
                  </select>
                </div>
                <div className="sm:col-span-2">
                  <Button type="submit" loading={saveState.status === 'saving'}>
                    {saveState.status === 'saving' ? 'Sending report…' : 'Email me this report'}
                  </Button>
                  {saveState.status === 'error' && (
                    <p role="alert" className="mt-3 text-sm text-red-700">
                      {saveState.message}
                    </p>
                  )}
                </div>
              </form>
            )}
          </section>
        )}
      </main>
    </div>
  )
}
