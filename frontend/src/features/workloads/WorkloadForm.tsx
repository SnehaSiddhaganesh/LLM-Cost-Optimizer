import { useMemo, useState } from 'react'
import { Button } from '@/components/ui/Button'
import { WorkloadRow } from './WorkloadRow'
import type { WorkloadField } from './types'
import { useWorkloads } from './useWorkloads'
import { countErrors, validateAll } from './validation'

export function WorkloadForm() {
  const { workloads, add, remove, update } = useWorkloads()
  const [touched, setTouched] = useState<Set<string>>(new Set())
  const [submitted, setSubmitted] = useState(false)
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null)

  const errors = useMemo(() => validateAll(workloads), [workloads])
  const total = countErrors(errors)

  const touch = (id: string, field: WorkloadField) =>
    setTouched((t) => new Set(t).add(`${id}.${field}`))

  const onSubmit = (e: React.SyntheticEvent) => {
    e.preventDefault()
    setSubmitted(true)
    setSaving(true)
    window.setTimeout(() => {
      setSaving(false)
      if (total) {
        setMessage({
          ok: false,
          text: `Fix ${total} ${total === 1 ? 'error' : 'errors'} before continuing.`,
        })
        document.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus()
      } else {
        setMessage({
          ok: true,
          text: `${workloads.length} ${workloads.length === 1 ? 'workload is' : 'workloads are'} valid and saved in this browser.`,
        })
      }
    }, 400)
  }

  return (
    <form onSubmit={onSubmit} noValidate className="space-y-6">
      {workloads.map((w, i) => (
        <WorkloadRow
          key={w.id}
          index={i}
          values={w}
          errors={errors[w.id]}
          show={(f) => submitted || touched.has(`${w.id}.${f}`)}
          canRemove={workloads.length > 1}
          onChange={(patch) => update(w.id, patch)}
          onBlur={(f) => touch(w.id, f)}
          onRemove={() => remove(w.id)}
        />
      ))}

      <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
        <Button type="button" variant="dark" onClick={add}>
          Add another workload
        </Button>
        <Button type="submit" loading={saving}>
          {saving ? 'Checking…' : 'Validate and save'}
        </Button>
        <p className="text-sm text-ink-soft">Changes are saved in this browser as you type.</p>
      </div>

      <p
        role={message?.ok === false ? 'alert' : 'status'}
        className={
          message ? (message.ok ? 'font-medium text-mint' : 'font-medium text-red-700') : 'sr-only'
        }
      >
        {message?.text}
      </p>
    </form>
  )
}
