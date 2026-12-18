import { Link } from 'react-router-dom'
import { AnalyzeButton } from './AnalyzeButton'
import { Logo } from './Logo'

const cols = [
  {
    title: 'Product',
    links: [
      ['Features', '#features'],
      ['How it works', '#how'],
      ['Benefits', '#benefits'],
      ['FAQ', '#faq'],
    ],
  },
  {
    title: 'Company',
    links: [
      ['About', '#top'],
      ['Privacy', '#top'],
      ['Terms', '#top'],
    ],
  },
]

export function Footer() {
  return (
    <footer>
      <div className="wrap py-20 text-center">
        <h2 className="mx-auto max-w-2xl font-display text-3xl font-bold tracking-tight sm:text-5xl">
          Find out what your AI bill should be
        </h2>
        <div className="mt-8 flex justify-center">
          <AnalyzeButton />
        </div>
      </div>
      <div className="border-t border-line bg-white">
        <div className="wrap grid gap-10 py-12 sm:grid-cols-[2fr_1fr_1fr]">
          <div>
            <Logo />
            <p className="mt-4 max-w-xs text-sm leading-relaxed text-ink-soft">
              Understand your LLM spend and cut it, without changing what your product does.
            </p>
          </div>
          {cols.map((c) => (
            <nav key={c.title} aria-label={c.title}>
              <p className="font-semibold">{c.title}</p>
              <ul className="mt-3 space-y-2 text-sm text-ink-soft">
                {c.links.map(([label, href]) => (
                  <li key={label}>
                    <a href={href} className="hover:text-ink">
                      {label}
                    </a>
                  </li>
                ))}
                {c.title === 'Company' && (
                  <li>
                    <Link to="/status" className="hover:text-ink">
                      System status
                    </Link>
                  </li>
                )}
              </ul>
            </nav>
          ))}
        </div>
        <p className="wrap pb-8 text-sm text-ink-soft">© 2026 LLM Cost Optimizer</p>
      </div>
    </footer>
  )
}
