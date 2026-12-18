export const controlClass = (invalid: boolean) =>
  `h-11 w-full rounded-md border bg-white px-3 text-base transition-colors placeholder:text-ink-soft/60 ${
    invalid ? 'border-red-600 bg-red-50/40' : 'border-line hover:border-ink/40'
  }`
