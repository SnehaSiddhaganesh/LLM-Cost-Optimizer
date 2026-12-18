import { Link } from 'react-router-dom'
import { WorkloadForm } from '@/features/workloads/WorkloadForm'
import { Logo } from '@/features/landing/Logo'

export function WorkloadsPage() {
  return (
    <>
      <header className="border-b border-line bg-paper">
        <div className="wrap flex h-16 items-center">
          <Link to="/" aria-label="LLM Cost Optimizer home">
            <Logo />
          </Link>
        </div>
      </header>
      <main className="wrap max-w-4xl py-12 lg:py-16">
        <h1 className="font-display text-3xl font-bold tracking-tight sm:text-4xl">
          Describe your LLM workloads
        </h1>
        <p className="mt-3 max-w-2xl text-lg text-ink-soft">
          Add one entry for each feature or pipeline that calls a model. Use rough monthly averages;
          estimates are fine.
        </p>
        <div className="mt-10">
          <WorkloadForm />
        </div>
      </main>
    </>
  )
}
