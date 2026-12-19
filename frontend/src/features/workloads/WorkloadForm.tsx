import { useMemo, useState } from 'react'
import { Button } from '@/components/ui/Button'
import { WorkloadRow } from './WorkloadRow'
import { defaultModelId, isModelOf } from './modelCatalog'
import type { WorkloadField, WorkloadFormValues } from './types'
import { useWorkloads } from './useWorkloads'
import { countErrors, validateAll } from './validation'
import { ApiError } from '@/services/apiClient'
import { extractWorkload } from '@/services/workloadExtractionService'

export function WorkloadForm() {
  const { workloads, add, remove, update } = useWorkloads()
  const [touched, setTouched] = useState<Set<string>>(new Set())
  const [submitted, setSubmitted] = useState(false)
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null)
  const [description, setDescription] = useState('')
  const [extracting, setExtracting] = useState(false)
  const [extractionMessage, setExtractionMessage] = useState<{ ok: boolean; text: string } | null>(null)

  const errors = useMemo(() => validateAll(workloads), [workloads])
  const total = countErrors(errors)

  const touch = (id: string, field: WorkloadField) =>
    setTouched((t) => new Set(t).add(`${id}.${field}`))

  const onSubmit = (e: React.SyntheticEvent) => {
    e.preventDefault()
    setSubmitted(true)
    const unconfirmed = workloads.filter((w) => w.inferredFields.length > 0 && !w.aiConfirmed)
    if (unconfirmed.length) {
      setMessage({
        ok: false,
        text: `Confirm ${unconfirmed.length === 1 ? 'the extracted workload' : 'all extracted workloads'} before saving.`,
      })
      document.querySelector<HTMLElement>('[data-ai-unconfirmed="true"]')?.focus()
      return
    }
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

  const onExtract = async () => {
    setExtracting(true)
    setExtractionMessage(null)
    try {
      const result = await extractWorkload(description)
      const w = result.workload
      const provider = w.provider ?? 'openai'
      const modelId =
        w.modelId && isModelOf(provider, w.modelId) ? w.modelId : defaultModelId(provider)
      const patch: Partial<WorkloadFormValues> = {
        provider,
        modelId,
        taskType: w.taskType ?? '',
        quality: w.quality ?? '',
        monthlyRequests: w.monthlyRequests?.toString() ?? '',
        inputTokens: w.inputTokens?.toString() ?? '',
        outputTokens: w.outputTokens?.toString() ?? '',
        cachePct: w.cachePct?.toString() ?? '0',
        batchPct: w.batchPct?.toString() ?? '0',
        aiConfirmed: false,
        inferredFields: result.inferredFields,
      }
      add(patch)
      setExtractionMessage({
        ok: true,
        text: 'Workload extracted. Review the new row and confirm it before saving.',
      })
    } catch (error) {
      const text =
        error instanceof ApiError
          ? error.message
          : 'AI extraction failed. Enter the workload manually below.'
      setExtractionMessage({
        ok: false,
        text: `${text} You can continue with the manual form.`,
      })
    } finally {
      setExtracting(false)
    }
  }

  return (
    <form onSubmit={onSubmit} noValidate className="space-y-6">
      <section className="rounded-lg border border-line bg-white p-5 sm:p-7" aria-labelledby="extract-heading">
        <h2 id="extract-heading" className="font-display text-xl font-bold">
          Describe usage in plain English
        </h2>
        <label htmlFor="workload-description" className="mt-4 mb-1.5 block text-sm font-medium">
          Workload description
        </label>
        <textarea
          id="workload-description"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          maxLength={4000}
          rows={5}
          placeholder="We use GPT-4 for customer support, around 40,000 requests monthly, with long system prompts."
          className="w-full rounded-md border border-line bg-white px-3 py-2 text-base hover:border-ink/40"
        />
        <div className="mt-3 flex items-center gap-3">
          <Button
            type="button"
            variant="dark"
            loading={extracting}
            disabled={description.trim().length < 10}
            onClick={onExtract}
          >
            {extracting ? 'Extracting…' : 'Extract workload'}
          </Button>
          <span className="text-sm text-ink-soft">{description.length}/4000</span>
        </div>
        {extractionMessage && (
          <p
            role={extractionMessage.ok ? 'status' : 'alert'}
            className={`mt-3 text-sm ${extractionMessage.ok ? 'text-mint' : 'text-red-700'}`}
          >
            {extractionMessage.text}
          </p>
        )}
      </section>

      {workloads.map((w, i) => (
        <WorkloadRow
          key={w.id}
          index={i}
          values={w}
          errors={errors[w.id]}
          show={(f) => submitted || touched.has(`${w.id}.${f}`)}
          canRemove={workloads.length > 1}
          onChange={(patch) => update(w.id, w.inferredFields.length ? { ...patch, aiConfirmed: false } : patch)}
          onBlur={(f) => touch(w.id, f)}
          onRemove={() => remove(w.id)}
          onConfirm={() => update(w.id, { aiConfirmed: true })}
        />
      ))}

      <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
        <Button type="button" variant="dark" onClick={() => add()}>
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
