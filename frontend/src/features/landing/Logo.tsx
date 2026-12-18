export function Logo({ light = false }: { light?: boolean }) {
  return (
    <span className="inline-flex items-center gap-2.5">
      <svg viewBox="0 0 28 28" className="size-7" aria-hidden="true">
        <rect width="28" height="28" rx="7" fill={light ? '#fff' : '#12233f'} />
        <rect x="6" y="7" width="16" height="3.4" rx="1.7" fill="#f7b801" />
        <rect x="6" y="12.3" width="11" height="3.4" rx="1.7" fill={light ? '#12233f' : '#fff'} />
        <rect x="6" y="17.6" width="6" height="3.4" rx="1.7" fill={light ? '#12233f' : '#fff'} />
      </svg>
      <span className="font-display text-lg font-bold tracking-tight">LLM Cost Optimizer</span>
    </span>
  )
}
