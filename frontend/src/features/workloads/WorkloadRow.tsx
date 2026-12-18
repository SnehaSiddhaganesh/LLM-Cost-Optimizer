import { Field } from '@/components/ui/Field'
import { controlClass } from '@/components/ui/fieldStyles'
import { defaultModelId, modelsFor } from './modelCatalog'
import {
  PROVIDERS,
  PROVIDER_LABELS,
  QUALITY_LABELS,
  QUALITY_LEVELS,
  TASK_LABELS,
  TASK_TYPES,
  TIER_LABELS,
  type Provider,
  type QualityRequirement,
  type TaskType,
  type WorkloadErrors,
  type WorkloadField,
  type WorkloadFormValues,
} from './types'

const numberFields = [
  { key: 'monthlyRequests', label: 'Monthly requests', hint: 'For example 250000' },
  { key: 'inputTokens', label: 'Average input tokens per request', hint: 'Prompt plus context' },
  { key: 'outputTokens', label: 'Average output tokens per request', hint: 'The model’s reply' },
  {
    key: 'cachePct',
    label: 'Repeated input prefix (%)',
    hint: 'Share of input identical across requests, such as a system prompt',
  },
  {
    key: 'batchPct',
    label: 'Batch-eligible requests (%)',
    hint: 'Share that can wait up to 24 hours',
  },
] as const

interface Props {
  index: number
  values: WorkloadFormValues
  errors: WorkloadErrors
  show: (field: WorkloadField) => boolean
  canRemove: boolean
  onChange: (patch: Partial<WorkloadFormValues>) => void
  onBlur: (field: WorkloadField) => void
  onRemove: () => void
}

export function WorkloadRow({
  index,
  values,
  errors,
  show,
  canRemove,
  onChange,
  onBlur,
  onRemove,
}: Props) {
  const err = (f: WorkloadField) => (show(f) ? errors[f] : undefined)
  const pid = (f: string) => `w${index}-${f}`

  return (
    <fieldset className="rounded-lg border border-line bg-white p-5 sm:p-7">
      <div className="flex items-center justify-between gap-4">
        <legend className="float-left font-display text-xl font-bold">Workload {index + 1}</legend>
        <button
          type="button"
          onClick={onRemove}
          disabled={!canRemove}
          aria-label={`Remove workload ${index + 1}`}
          title={canRemove ? undefined : 'Keep at least one workload'}
          className="rounded-md px-3 py-1.5 text-sm font-medium text-red-700 transition-colors hover:bg-red-50 disabled:cursor-not-allowed disabled:text-ink-soft/50 disabled:hover:bg-transparent"
        >
          Remove
        </button>
      </div>

      <div className="mt-6 grid gap-x-6 gap-y-5 sm:grid-cols-2">
        <Field id={pid('provider')} label="Provider" error={err('provider')}>
          {(p) => (
            <select
              {...p}
              className={controlClass(p['aria-invalid'])}
              value={values.provider}
              onChange={(e) => {
                const provider = e.target.value as Provider
                onChange({ provider, modelId: defaultModelId(provider) })
              }}
              onBlur={() => onBlur('provider')}
            >
              {PROVIDERS.map((x) => (
                <option key={x} value={x}>
                  {PROVIDER_LABELS[x]}
                </option>
              ))}
            </select>
          )}
        </Field>

        <Field
          id={pid('modelId')}
          label="Model"
          hint="Flagship, mid-tier or smallest"
          error={err('modelId')}
        >
          {(p) => (
            <select
              {...p}
              className={controlClass(p['aria-invalid'])}
              value={values.modelId}
              onChange={(e) => onChange({ modelId: e.target.value })}
              onBlur={() => onBlur('modelId')}
            >
              {modelsFor(values.provider).map((m) => (
                <option key={m.id} value={m.id}>
                  {m.label} ({TIER_LABELS[m.tier]})
                </option>
              ))}
            </select>
          )}
        </Field>

        <Field id={pid('taskType')} label="Task type" error={err('taskType')}>
          {(p) => (
            <select
              {...p}
              className={controlClass(p['aria-invalid'])}
              value={values.taskType}
              onChange={(e) => onChange({ taskType: e.target.value as TaskType })}
              onBlur={() => onBlur('taskType')}
            >
              <option value="" disabled>
                Select a task type
              </option>
              {TASK_TYPES.map((t) => (
                <option key={t} value={t}>
                  {TASK_LABELS[t]}
                </option>
              ))}
            </select>
          )}
        </Field>

        {numberFields.map((f) => (
          <Field key={f.key} id={pid(f.key)} label={f.label} hint={f.hint} error={err(f.key)}>
            {(p) => (
              <input
                {...p}
                type="text"
                inputMode="decimal"
                autoComplete="off"
                className={controlClass(p['aria-invalid'])}
                value={values[f.key]}
                onChange={(e) => onChange({ [f.key]: e.target.value })}
                onBlur={() => onBlur(f.key)}
              />
            )}
          </Field>
        ))}
      </div>

      <fieldset className="mt-6" aria-describedby={pid('quality-desc')}>
        <legend className="mb-2 text-sm font-medium">Quality requirement</legend>
        <div className="grid gap-3 sm:grid-cols-3">
          {QUALITY_LEVELS.map((q) => (
            <label
              key={q}
              className="flex cursor-pointer items-start gap-3 rounded-md border border-line p-3 transition-colors hover:border-ink/40 has-[:checked]:border-ink has-[:checked]:bg-paper has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2"
            >
              <input
                type="radio"
                name={pid('quality')}
                value={q}
                checked={values.quality === q}
                onChange={() => onChange({ quality: q as QualityRequirement })}
                onBlur={() => onBlur('quality')}
                className="mt-1 accent-ink"
              />
              <span>
                <span className="block text-sm font-medium">{QUALITY_LABELS[q].title}</span>
                <span className="block text-sm text-ink-soft">{QUALITY_LABELS[q].hint}</span>
              </span>
            </label>
          ))}
        </div>
        <p id={pid('quality-desc')} className="mt-1.5 min-h-5 text-sm text-red-700">
          {err('quality')}
        </p>
      </fieldset>
    </fieldset>
  )
}
