import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Button } from '@/components/ui/Button'

type Phase = 'idle' | 'loading' | 'done'

/** Primary CTA. Simulates a short load; the real analyzer flow comes later. */
export function AnalyzeButton({ size = 'lg' }: { size?: 'sm' | 'lg' }) {
  const [phase, setPhase] = useState<Phase>('idle')
  const navigate = useNavigate()
  const timer = useRef<number>(undefined)

  useEffect(() => () => window.clearTimeout(timer.current), [])

  const start = () => {
    setPhase('loading')
    timer.current = window.setTimeout(() => navigate('/workloads'), 1200)
  }

  const label = {
    idle: 'Analyze My AI Costs',
    loading: 'Opening analyzer…',
    done: 'Analyzer opens in the next release',
  }[phase]

  return (
    <Button size={size} loading={phase === 'loading'} disabled={phase === 'done'} onClick={start}>
      <span aria-live="polite">{label}</span>
    </Button>
  )
}
