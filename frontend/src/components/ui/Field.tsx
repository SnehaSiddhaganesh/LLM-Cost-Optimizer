import type { ReactNode } from 'react'

interface ControlProps {
  id: string
  'aria-invalid': boolean
  'aria-describedby': string
}

/** Label + hint + error wrapper that wires up accessible ids for its control. */
export function Field({
  id,
  label,
  hint,
  error,
  children,
}: {
  id: string
  label: string
  hint?: string
  error?: string
  children: (props: ControlProps) => ReactNode
}) {
  const describedBy = `${id}-desc`
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-sm font-medium">
        {label}
      </label>
      {children({ id, 'aria-invalid': Boolean(error), 'aria-describedby': describedBy })}
      <p
        id={describedBy}
        className={error ? 'mt-1.5 text-sm text-red-700' : 'mt-1.5 text-sm text-ink-soft'}
      >
        {error ?? hint}
      </p>
    </div>
  )
}
