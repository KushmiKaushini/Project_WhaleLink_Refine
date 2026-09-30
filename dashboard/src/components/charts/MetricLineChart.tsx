import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from 'recharts'
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card'
import type { ExperimentConfig, MetricRow } from '@/types/experiment'

interface MetricLineChartProps {
  title: string
  metricKey: keyof MetricRow
  yAxisLabel?: string
  experiments: ExperimentConfig[]
  valueFormatter?: (val: number) => string
}

export function MetricLineChart({
  title,
  metricKey,
  yAxisLabel,
  experiments,
  valueFormatter,
}: MetricLineChartProps) {
  // Determine max epochs across experiments
  const maxEpochs = Math.max(
    ...experiments.map((e) => e.rows?.length || 0),
    1
  )

  // Merge epoch rows from all experiments
  const chartData = Array.from({ length: maxEpochs }, (_, i) => {
    const epochNum = i + 1
    const rowObj: Record<string, number> = { epoch: epochNum }
    experiments.forEach((exp) => {
      const r = exp.rows?.[i]
      if (r && r[metricKey] !== undefined) {
        rowObj[exp.id] = Number(r[metricKey])
      }
    })
    return rowObj
  })

  return (
    <Card className="flex flex-col">
      <CardHeader>
        <CardTitle>{title}</CardTitle>
      </CardHeader>
      <CardContent className="flex-1 pb-4">
        <div className="h-[220px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={chartData} margin={{ top: 10, right: 20, left: -10, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1e2a3a" vertical={false} />
              <XAxis
                dataKey="epoch"
                stroke="#64748b"
                tick={{ fill: '#64748b', fontSize: 11 }}
                tickLine={{ stroke: '#2d3748' }}
              />
              <YAxis
                stroke="#64748b"
                tick={{ fill: '#64748b', fontSize: 11 }}
                tickLine={{ stroke: '#2d3748' }}
                tickFormatter={valueFormatter}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#1a2035',
                  borderColor: '#2d3748',
                  borderRadius: '0.5rem',
                  fontSize: '12px',
                  color: '#f1f5f9',
                }}
                formatter={(val: number) => [
                  valueFormatter ? valueFormatter(val) : val.toFixed(4),
                  '',
                ]}
                labelFormatter={(label) => `Epoch ${label}`}
              />
              <Legend
                wrapperStyle={{ fontSize: '11px', paddingTop: '6px' }}
                iconType="plainline"
              />
              {experiments.map((exp) => (
                <Line
                  key={exp.id}
                  type="monotone"
                  dataKey={exp.id}
                  name={exp.label.split('·')[1]?.trim() || exp.id}
                  stroke={exp.color}
                  strokeWidth={1.8}
                  dot={false}
                  isAnimationActive={false}
                />
              ))}
            </LineChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  )
}
