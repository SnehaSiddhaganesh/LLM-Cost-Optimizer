const steps = [
  {
    title: 'Add your usage',
    body: 'Paste token counts or upload a usage export. Nothing connects to your provider account.',
  },
  {
    title: 'Review the findings',
    body: 'See what each feature costs, which calls are wasteful and how other models would price the same traffic.',
  },
  {
    title: 'Apply the changes',
    body: 'Follow a ranked list of fixes, biggest saving first, and save the report to track progress.',
  },
]

export function HowItWorks() {
  return (
    <section id="how" className="py-20 lg:py-28">
      <div className="wrap">
        <h2 className="max-w-xl font-display text-3xl font-bold tracking-tight sm:text-4xl">
          From invoice to savings plan in three steps
        </h2>
        <ol className="mt-14 grid gap-10 md:grid-cols-3 md:gap-8">
          {steps.map((s, i) => (
            <li key={s.title} className="relative md:pt-2">
              {i < steps.length - 1 && (
                <span
                  className="absolute left-14 right-0 top-7 hidden h-px border-t border-dashed border-ink/30 md:block"
                  aria-hidden="true"
                />
              )}
              <span className="grid size-14 place-items-center rounded-full bg-ink font-display text-xl font-bold text-marigold">
                {i + 1}
              </span>
              <h3 className="mt-5 font-display text-xl font-semibold">{s.title}</h3>
              <p className="mt-2 max-w-xs leading-relaxed text-ink-soft">{s.body}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}
