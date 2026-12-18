import clsx from 'clsx'
import { useState } from 'react'

const faqs = [
  {
    q: 'What data do I need to provide?',
    a: 'Token counts and model names per feature or prompt. You can paste them in or upload a usage export. Prompt contents are optional.',
  },
  {
    q: 'Do you need my API keys?',
    a: 'No. The analyzer works from the numbers you provide and never connects to your provider account.',
  },
  {
    q: 'Which models are supported?',
    a: 'The major hosted LLMs from Google, OpenAI and Anthropic, with pricing kept up to date.',
  },
  {
    q: 'How are the savings calculated?',
    a: 'We re-price your usage on current published rates and estimate the effect of each change. Figures are estimates, not guarantees.',
  },
  {
    q: 'Is it free?',
    a: 'Yes, while we’re in launch. We’ll announce any pricing well before it changes.',
  },
]

export function Faq() {
  const [open, setOpen] = useState<number | null>(0)

  return (
    <section id="faq" className="border-t border-line bg-white py-20 lg:py-28">
      <div className="wrap grid gap-10 lg:grid-cols-[5fr_7fr] lg:gap-20">
        <h2 className="font-display text-3xl font-bold tracking-tight sm:text-4xl">
          Questions, answered
        </h2>
        <div className="divide-y divide-line border-y border-line">
          {faqs.map((f, i) => {
            const isOpen = open === i
            return (
              <div key={f.q}>
                <h3>
                  <button
                    type="button"
                    id={`faq-q-${i}`}
                    aria-expanded={isOpen}
                    aria-controls={`faq-a-${i}`}
                    onClick={() => setOpen(isOpen ? null : i)}
                    className="flex w-full items-center justify-between gap-6 py-5 text-left text-lg font-medium"
                  >
                    {f.q}
                    <svg
                      viewBox="0 0 24 24"
                      className={clsx(
                        'size-5 shrink-0 transition-transform duration-200 motion-reduce:transition-none',
                        isOpen && 'rotate-45',
                      )}
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      aria-hidden="true"
                    >
                      <path d="M12 5v14M5 12h14" />
                    </svg>
                  </button>
                </h3>
                <div
                  id={`faq-a-${i}`}
                  role="region"
                  aria-labelledby={`faq-q-${i}`}
                  inert={!isOpen}
                  className={clsx(
                    'grid transition-[grid-template-rows] duration-200 motion-reduce:transition-none',
                    isOpen ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]',
                  )}
                >
                  <div className="overflow-hidden">
                    <p className="max-w-xl pb-6 leading-relaxed text-ink-soft">{f.a}</p>
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </section>
  )
}
