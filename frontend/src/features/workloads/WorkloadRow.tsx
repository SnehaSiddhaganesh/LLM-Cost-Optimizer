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
  {
    key: 'monthlyRequests',
    label: 'Monthly requests',
    hint: 'For example 250000',
    min: 1,
    max: 1_000_000_000,
    step: 1,
  },
  {
    key: 'inputTokens',
    label: 'Average input tokens per request',
    hint: 'Prompt plus context',
    min: 1,
    max: 2_000_000,
    step: 1,
  },
  {
    key: 'outputTokens',
    label: 'Average output tokens per request',
    hint: 'The model’s reply',
    min: 1,
    max: 500_000,
    step: 1,
  },
  {
    key: 'cachePct',
    label: 'Repeated input prefix (%)',
    hint: 'Share of input identical across requests, such as a system prompt',
    min: 0,
    max: 100,
    step: 0.01,
  },
  {
    key: 'batchPct',
    label: 'Batch-eligible requests (%)',
    hint: 'Share that can wait up to 24 hours',
    min: 0,
    max: 100,
    step: 0.01,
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
  onConfirm: () => void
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
  onConfirm,
}: Props) {
  const err = (f: WorkloadField) => (show(f) ? errors[f] : undefined)
  const pid = (f: string) => `w${index}-${f}`

  return (
    <fieldset
      className="rounded-lg border border-line bg-white p-5 sm:p-7"
      data-ai-unconfirmed={values.aiExtracted && !values.aiConfirmed ? 'true' : undefined}
    >
      {values.aiExtracted && (
        <div
          className={
            values.aiConfirmed
              ? 'mt-1 rounded-md border border-mint/30 bg-mint/5 p-3 text-sm'
              : 'mt-1 rounded-md border border-marigold bg-[#fffdf3] p-3 text-sm'
          }
        >
          <strong>
            {values.aiConfirmed ? 'Confirmed AI extraction:' : 'AI-extracted values:'}
          </strong>{' '}
          {values.inferredFields.length > 0
            ? values.inferredFields
                .map((field) => {
                  const labels: Partial<Record<WorkloadField, string>> = {
                    provider: 'Provider',
                    modelId: 'Model',
                    monthlyRequests: 'Monthly requests',
                    inputTokens: 'Input tokens',
                    outputTokens: 'Output tokens',
                    taskType: 'Task type',
                    quality: 'Quality',
                    cachePct: 'Repeated prefix',
                    batchPct: 'Batch eligible',
                  }
                  return labels[field]
                })
                .filter(Boolean)
                .join(', ')
            : 'No values were inferred; review the extracted fields'}
          {!values.aiConfirmed && ' Review and confirm these values before saving.'}
          {!values.aiConfirmed && (
            <button
              type="button"
              onClick={onConfirm}
              className="ml-3 rounded-md border border-ink px-3 py-1.5 font-medium hover:bg-paper"
            >
              Confirm extracted values
            </button>
          )}
        </div>
      )}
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
                type="number"
                inputMode="decimal"
                autoComplete="off"
                min={f.min}
                max={f.max}
                step={f.step}
                className={controlClass(p['aria-invalid'])}
                value={values[f.key]}
                onChange={(e) => onChange({ [f.key]: e.target.value })}
                onBlur={() => onBlur(f.key)}
              />
            )}
          </Field>
        ))}
      </div>

      <fieldset
        className="mt-6"
        aria-invalid={Boolean(err('quality'))}
        aria-describedby={pid('quality-desc')}
      >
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
