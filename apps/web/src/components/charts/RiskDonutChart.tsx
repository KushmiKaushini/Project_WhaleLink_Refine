import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Tooltip,
  Legend,
} from 'recharts'
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card'
import type { RiskSummary } from '@/types/risk'
import { RISK_COLORS } from '@/lib/riskScoring'

interface RiskDonutChartProps {
  title: string
  riskSummary: RiskSummary | null
}

export function RiskDonutChart({ title, riskSummary }: RiskDonutChartProps) {
  const data = [
    {
      name: 'Low Risk (S_i < 0.33)',
      value: riskSummary?.low.count ?? 12,
      color: RISK_COLORS.low,
    },
    {
      name: 'Moderate Risk (0.33 ≤ S_i < 0.66)',
      value: riskSummary?.moderate.count ?? 7,
      color: RISK_COLORS.moderate,
    },
    {
      name: 'High Risk (S_i ≥ 0.66)',
      value: riskSummary?.high.count ?? 4,
      color: RISK_COLORS.high,
    },
  ]

  const total = data.reduce((acc, curr) => acc + curr.value, 0)

  return (
    <Card className="flex flex-col">
      <CardHeader>
        <CardTitle>{title}</CardTitle>
      </CardHeader>
      <CardContent className="flex-1 pb-4">
        <div className="h-[240px] w-full relative">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={data}
                dataKey="value"
                nameKey="name"
                cx="50%"
                cy="50%"
                innerRadius={60}
                outerRadius={85}
                paddingAngle={4}
              >
                {data.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} stroke="#111827" strokeWidth={2} />
                ))}
              </Pie>
              <Tooltip
                contentStyle={{
                  backgroundColor: '#1a2035',
                  borderColor: '#2d3748',
                  borderRadius: '0.5rem',
                  fontSize: '12px',
                  color: '#f1f5f9',
                }}
                formatter={(val: number) => [`${val} Zones (${((val / total) * 100).toFixed(1)}%)`, '']}
              />
              <Legend wrapperStyle={{ fontSize: '11px', paddingTop: '6px' }} />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  )
}
