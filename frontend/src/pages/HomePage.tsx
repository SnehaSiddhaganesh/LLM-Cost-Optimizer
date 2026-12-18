import { Badge } from '@/components/ui/Badge'
import { Card } from '@/components/ui/Card'
import { useHealth } from '@/hooks/useHealth'

export function HomePage() {
  const health = useHealth()

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">Setup complete</h1>
        <p className="mt-1 max-w-prose text-slate-600">
          The frontend is running. Features will be added on top of this foundation.
        </p>
      </div>

      <Card className="max-w-md">
        <div className="flex items-center justify-between">
          <h2 className="font-medium">Backend API</h2>
          {health.status === 'loading' && <Badge>Checking…</Badge>}
          {health.status === 'success' && <Badge tone="success">Connected</Badge>}
          {health.status === 'error' && <Badge tone="danger">Unreachable</Badge>}
        </div>
        {health.status === 'success' && (
          <p className="mt-2 text-sm text-slate-600">
            {health.data.service} v{health.data.version}
          </p>
        )}
        {health.status === 'error' && (
          <p className="mt-2 text-sm text-slate-600">
            Start the backend with <code>npm run dev</code> in the backend folder.
          </p>
        )}
      </Card>
    </div>
  )
}
