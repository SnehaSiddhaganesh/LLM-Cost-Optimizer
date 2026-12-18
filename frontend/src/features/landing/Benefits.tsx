const benefits = [
  {
    title: 'Spend less without guessing',
    body: 'Every suggestion comes with the dollar amount it should save, so you start with the biggest win.',
  },
  {
    title: 'Protect quality',
    body: 'Model swaps are shown with their trade-offs, so you can cut cost where it won’t be noticed.',
  },
  {
    title: 'Decide in minutes',
    body: 'No dashboards to configure and no integration to build. Numbers in, plan out.',
  },
]

export function Benefits() {
  return (
    <section id="benefits" className="bg-ink py-20 text-white lg:py-28">
      <div className="wrap">
        <h2 className="max-w-2xl font-display text-3xl font-bold tracking-tight sm:text-4xl">
          Cheaper AI features that behave the same
        </h2>
        <ul className="mt-12 grid gap-10 md:grid-cols-3 md:gap-8">
          {benefits.map((b) => (
            <li key={b.title} className="border-t-2 border-marigold pt-5">
              <h3 className="font-display text-xl font-semibold">{b.title}</h3>
              <p className="mt-2 leading-relaxed text-white/75">{b.body}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
