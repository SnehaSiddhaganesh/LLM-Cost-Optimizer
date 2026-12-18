const features = [
  {
    title: 'See where every token goes',
    body: 'Break spend down by model, feature and prompt, with charts that make the expensive parts obvious.',
  },
  {
    title: 'Compare models on your own workload',
    body: 'Re-price the same traffic on other models and see the saving next to the trade-offs.',
  },
  {
    title: 'Get fixes, not just graphs',
    body: 'Gemini reviews your usage and suggests specific changes: shorter prompts, caching, batching, routing.',
  },
  {
    title: 'Keep every report',
    body: 'Save analyses, revisit them next month and check whether the changes actually paid off.',
  },
]

export function Features() {
  return (
    <section id="features" className="border-t border-line bg-white py-20 lg:py-28">
      <div className="wrap grid gap-12 lg:grid-cols-[5fr_7fr] lg:gap-20">
        <div className="lg:sticky lg:top-28 lg:self-start">
          <h2 className="max-w-md font-display text-3xl font-bold tracking-tight sm:text-4xl">
            Everything you need to bring the bill down
          </h2>
          <p className="mt-4 max-w-md text-lg text-ink-soft">
            Built for the engineer who just opened the invoice and wants answers before the next
            standup.
          </p>
        </div>
        <ul className="divide-y divide-line border-y border-line">
          {features.map((f) => (
            <li key={f.title} className="py-7 transition-colors hover:bg-paper sm:px-4">
              <h3 className="font-display text-xl font-semibold">{f.title}</h3>
              <p className="mt-2 max-w-xl leading-relaxed text-ink-soft">{f.body}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
