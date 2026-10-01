import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend
} from 'recharts'
import { TrainingEpoch } from '@/types/experiment'

interface MetricChartProps {
  data: TrainingEpoch[]
  metrics?: ('precision' | 'recall' | 'map50' | 'map50_95')[]
  title?: string
  height?: number
}

const METRIC_CONFIG = {
  precision: { label: 'Precision', color: '#0284c7' },       // Ocean Blue
  recall: { label: 'Recall', color: '#10b981' },             // Emerald
  map50: { label: 'mAP@50', color: '#4f46e5' },              // Indigo
  map50_95: { label: 'mAP@50-95', color: '#d97706' },        // Amber
}

export default function MetricChart({
  data,
  metrics = ['precision', 'recall', 'map50', 'map50_95'],
  height = 320,
}: MetricChartProps) {
  return (
    <div className="w-full" style={{ height }}>
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
          <XAxis
            dataKey="epoch"
            stroke="#94a3b8"
            tick={{ fill: '#64748b', fontSize: 11 }}
            tickLine={{ stroke: '#cbd5e1' }}
          />
          <YAxis
            domain={[0, 1]}
            stroke="#94a3b8"
            tick={{ fill: '#64748b', fontSize: 11 }}
            tickLine={{ stroke: '#cbd5e1' }}
            tickFormatter={(v) => `${(v * 100).toFixed(0)}%`}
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
            formatter={(value: number, name: string) => [
              `${(value * 100).toFixed(2)}%`,
              name
            ]}
            labelFormatter={(label) => `Epoch ${label}`}
          />
          <Legend
            verticalAlign="top"
            align="right"
            wrapperStyle={{ paddingBottom: '12px', fontSize: '11px' }}
          />
          {metrics.map((metric) => (
            <Line
              key={metric}
              type="monotone"
              dataKey={metric}
              name={METRIC_CONFIG[metric].label}
              stroke={METRIC_CONFIG[metric].color}
              strokeWidth={2}
              dot={false}
              activeDot={{ r: 4, strokeWidth: 1, stroke: '#ffffff' }}
            />
          ))}
        </LineChart>
      </ResponsiveContainer>
    </div>
  )
}
