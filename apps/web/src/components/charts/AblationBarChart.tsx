import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from 'recharts'
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card'
import type { ExperimentConfig } from '@/types/experiment'
import { formatPercent } from '@/lib/utils'

interface AblationBarChartProps {
  title: string
  experiments: ExperimentConfig[]
  mode: 'map' | 'precision-recall'
}

export function AblationBarChart({ title, experiments, mode }: AblationBarChartProps) {
  const chartData = experiments.map((exp) => {
    const rows = exp.rows || []
    const last = rows[rows.length - 1]
    return {
      name: exp.id,
      label: exp.label.split('·')[1]?.trim() || exp.id,
      map50: last ? last['metrics/mAP50(B)'] : 0,
      map50_95: last ? last['metrics/mAP50-95(B)'] : 0,
      precision: last ? last['metrics/precision(B)'] : 0,
      recall: last ? last['metrics/recall(B)'] : 0,
    }
  })

  return (
    <Card className="flex flex-col">
      <CardHeader>
        <CardTitle>{title}</CardTitle>
      </CardHeader>
      <CardContent className="flex-1 pb-4">
        <div className="h-[260px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData} margin={{ top: 10, right: 20, left: -10, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1e2a3a" vertical={false} />
              <XAxis
                dataKey="name"
                stroke="#64748b"
                tick={{ fill: '#64748b', fontSize: 12 }}
                tickLine={{ stroke: '#2d3748' }}
              />
              <YAxis
                stroke="#64748b"
                tick={{ fill: '#64748b', fontSize: 11 }}
                tickLine={{ stroke: '#2d3748' }}
                tickFormatter={(v) => `${(v * 100).toFixed(0)}%`}
                domain={[0, 1]}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#1a2035',
                  borderColor: '#2d3748',
                  borderRadius: '0.5rem',
                  fontSize: '12px',
                  color: '#f1f5f9',
                }}
                formatter={(val: number) => [formatPercent(val), '']}
              />
              <Legend wrapperStyle={{ fontSize: '11px', paddingTop: '6px' }} />
              {mode === 'map' ? (
                <>
                  <Bar dataKey="map50" name="mAP@50" fill="#22d3ee" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="map50_95" name="mAP@50-95" fill="#6366f1" radius={[4, 4, 0, 0]} />
                </>
              ) : (
                <>
                  <Bar dataKey="precision" name="Precision" fill="#34d399" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="recall" name="Recall" fill="#f59e0b" radius={[4, 4, 0, 0]} />
                </>
              )}
            </BarChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  )
}
