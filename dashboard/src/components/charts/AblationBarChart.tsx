import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend
} from 'recharts'
import { ExperimentSummary } from '@/types/experiment'

interface AblationBarChartProps {
  data: ExperimentSummary[]
  height?: number
}

export default function AblationBarChart({ data, height = 300 }: AblationBarChartProps) {
  const chartData = data.map((exp) => ({
    name: exp.id.replace('exp0', 'EXP-').replace('_', ' ').slice(0, 12),
    mAP50: +(exp.map50 * 100).toFixed(1),
    mAP50_95: +(exp.map50_95 * 100).toFixed(1),
    F1: +(exp.f1_score * 100).toFixed(1),
  }))

  return (
    <div className="w-full" style={{ height }}>
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
          <XAxis
            dataKey="name"
            stroke="#94a3b8"
            tick={{ fill: '#64748b', fontSize: 11 }}
            tickLine={{ stroke: '#cbd5e1' }}
          />
          <YAxis
            domain={[0, 100]}
            stroke="#94a3b8"
            tick={{ fill: '#64748b', fontSize: 11 }}
            tickLine={{ stroke: '#cbd5e1' }}
            tickFormatter={(v) => `${v}%`}
          />
          <Tooltip
            contentStyle={{
              backgroundColor: '#ffffff',
              border: '1px solid #e2e8f0',
              borderRadius: '8px',
              boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.08)',
              fontSize: '12px',
              color: '#0f172a'
            }}
            formatter={(val: number) => [`${val}%`]}
          />
          <Legend
            verticalAlign="top"
            align="right"
            wrapperStyle={{ paddingBottom: '12px', fontSize: '11px' }}
          />
          <Bar dataKey="mAP50" name="mAP@50" fill="#0284c7" radius={[4, 4, 0, 0]} />
          <Bar dataKey="F1" name="F1-Score" fill="#10b981" radius={[4, 4, 0, 0]} />
          <Bar dataKey="mAP50_95" name="mAP@50-95" fill="#4f46e5" radius={[4, 4, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  )
}
