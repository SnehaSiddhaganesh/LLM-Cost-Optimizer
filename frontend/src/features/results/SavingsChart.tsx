import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { formatCurrency } from '@/utils/format'

export interface SavingsChartEntry {
  label: string
  savings: number
}

const colors = ['#f7b801', '#0f8b6d', '#5273bd', '#8b5cf6']

export function SavingsChart({ data }: { data: SavingsChartEntry[] }) {
  return (
    <div className="h-[280px] w-full" aria-label="Savings by optimization lever">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} layout="vertical" margin={{ top: 4, right: 16, bottom: 4, left: 8 }}>
          <CartesianGrid stroke="#e8ebf0" horizontal={false} />
          <XAxis
            type="number"
            tickFormatter={(value: number) => formatCurrency(value)}
            tickLine={false}
            axisLine={false}
            fontSize={12}
          />
          <YAxis
            type="category"
            dataKey="label"
            width={140}
            tickLine={false}
            axisLine={false}
            fontSize={12}
          />
          <Tooltip
            cursor={{ fill: '#f7f8fa' }}
            formatter={(value) => [formatCurrency(Number(value)), 'Monthly savings']}
          />
          <Bar dataKey="savings" name="Monthly savings" radius={[0, 7, 7, 0]}>
            {data.map((item, index) => (
              <Cell key={item.label} fill={colors[index]} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  )
}
