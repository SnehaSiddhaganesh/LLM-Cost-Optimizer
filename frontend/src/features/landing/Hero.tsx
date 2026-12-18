import { AnalyzeButton } from './AnalyzeButton'

const rows = [
  { item: 'Support chatbot', fix: 'Route easy questions to a smaller model', was: 1840, now: 410 },
  { item: 'Document summaries', fix: 'Cache the shared instructions', was: 1260, now: 720 },
  { item: 'Ticket classifier', fix: 'Trim prompt, batch requests', was: 980, now: 196 },
  { item: 'Retried duplicate calls', fix: 'Cache identical responses', was: 732, now: 0 },
]
const usd = (n: number) => `$${n.toLocaleString('en-US')}`
const totalWas = rows.reduce((s, r) => s + r.was, 0)
const totalNow = rows.reduce((s, r) => s + r.now, 0)

export function Hero() {
  return (
    <section
      id="top"
      className="wrap grid items-center gap-14 pb-20 pt-12 sm:pt-16 lg:grid-cols-[1.05fr_0.95fr] lg:gap-10 lg:pb-28 lg:pt-24"
    >
      <div>
        <p className="inline-flex items-center gap-2 rounded-full border border-line bg-white px-3 py-1 text-sm text-ink-soft">
          <span className="size-2 rounded-full bg-mint" aria-hidden="true" />
          Live on Product Hunt today
        </p>
        <h1 className="mt-6 max-w-xl font-display text-[2.6rem] font-bold leading-[1.05] tracking-tight sm:text-6xl">
          Stop paying for tokens you don’t need.
        </h1>
        <p className="mt-6 max-w-lg text-lg leading-relaxed text-ink-soft">
          LLM Cost Optimizer finds the oversized models, bloated prompts and repeat calls hiding in
          your usage, then shows exactly what to change and what you’ll save.
        </p>
        <div className="mt-9 flex flex-col items-start gap-4 sm:flex-row sm:items-center">
          <AnalyzeButton />
          <p className="text-sm text-ink-soft">No API keys. Paste usage numbers, get a report.</p>
        </div>
      </div>

      <figure
        className="mx-auto w-full max-w-md lg:max-w-none lg:rotate-[1.2deg]"
        aria-label="Sample savings report"
      >
        <div className="rounded-lg border border-line bg-white p-6 shadow-[0_24px_50px_-24px_rgba(18,35,63,0.35)] sm:p-8">
          <div className="flex items-baseline justify-between">
            <p className="font-display text-lg font-bold">Monthly AI bill</p>
            <p className="text-sm text-ink-soft">Sample report</p>
          </div>
          <ul className="mt-5 divide-y divide-dashed divide-line">
            {rows.map((r) => (
              <li key={r.item} className="flex items-start justify-between gap-4 py-3.5">
                <div className="min-w-0">
                  <p className="font-medium">{r.item}</p>
                  <p className="text-sm text-ink-soft">{r.fix}</p>
                </div>
                <p className="shrink-0 text-right tabular-nums">
                  <span className="strike text-ink-soft">{usd(r.was)}</span>
                  <span className="block font-semibold text-mint">{usd(r.now)}</span>
                </p>
              </li>
            ))}
          </ul>
          <div className="mt-2 flex items-end justify-between border-t-2 border-ink pt-4">
            <div>
              <p className="text-sm text-ink-soft">New monthly total</p>
              <p className="text-sm text-ink-soft tabular-nums">was {usd(totalWas)}</p>
            </div>
            <p className="marker px-1 font-display text-4xl font-bold tabular-nums">
              {usd(totalNow)}
            </p>
          </div>
        </div>
        <figcaption className="mt-3 text-center text-sm text-ink-soft">
          Illustrative figures. That is {Math.round((1 - totalNow / totalWas) * 100)}% less.
        </figcaption>
      </figure>
    </section>
  )
}
