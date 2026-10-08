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
  const sectors = riskSummary?.top_risk_sectors || []
  const criticalCount = sectors.filter((s) => s.tier === 'CRITICAL').length
  const highCount = sectors.filter((s) => s.tier === 'HIGH').length
  const modCount = sectors.filter((s) => s.tier === 'MODERATE').length
  const lowCount = sectors.filter((s) => s.tier === 'LOW').length

  const data = [
    {
      name: 'Critical Risk (CPA < 500m)',
      value: criticalCount,
      color: RISK_COLORS.CRITICAL,
    },
    {
      name: 'High Risk (CPA < 1000m)',
      value: highCount,
      color: RISK_COLORS.HIGH,
    },
    {
      name: 'Moderate Risk (Buffer)',
      value: modCount,
      color: RISK_COLORS.MODERATE,
    },
    {
      name: 'Low Risk / Monitored',
      value: lowCount,
      color: RISK_COLORS.LOW,
    },
  ].filter((item) => item.value > 0)

  const total = data.reduce((acc, curr) => acc + curr.value, 0)

  return (
    <Card className="flex flex-col">
      <CardHeader>
        <CardTitle>{title}</CardTitle>
      </CardHeader>
      <CardContent className="flex-1 pb-4">
        {total === 0 ? (
          <div className="h-[240px] flex items-center justify-center text-xs text-slate-400">
            No active high-risk sectors loaded
          </div>
        ) : (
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
        )}
      </CardContent>
    </Card>
  )
}
