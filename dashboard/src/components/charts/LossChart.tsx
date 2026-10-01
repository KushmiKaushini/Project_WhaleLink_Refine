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

interface LossChartProps {
  data: TrainingEpoch[]
  losses?: ('train_box_loss' | 'val_box_loss' | 'train_cls_loss' | 'val_cls_loss')[]
  height?: number
}

const LOSS_CONFIG = {
  train_box_loss: { label: 'Train Box Loss', color: '#0284c7' },
  val_box_loss: { label: 'Val Box Loss', color: '#e11d48' },
  train_cls_loss: { label: 'Train Class Loss', color: '#0d9488' },
  val_cls_loss: { label: 'Val Class Loss', color: '#d97706' },
}

export default function LossChart({
  data,
  losses = ['train_box_loss', 'val_box_loss', 'train_cls_loss', 'val_cls_loss'],
  height = 320,
}: LossChartProps) {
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
            stroke="#94a3b8"
            tick={{ fill: '#64748b', fontSize: 11 }}
            tickLine={{ stroke: '#cbd5e1' }}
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
            labelFormatter={(label) => `Epoch ${label}`}
          />
          <Legend
            verticalAlign="top"
            align="right"
            wrapperStyle={{ paddingBottom: '12px', fontSize: '11px' }}
          />
          {losses.map((lossKey) => (
            <Line
              key={lossKey}
              type="monotone"
              dataKey={lossKey}
              name={LOSS_CONFIG[lossKey].label}
              stroke={LOSS_CONFIG[lossKey].color}
              strokeWidth={1.75}
              dot={false}
            />
          ))}
        </LineChart>
      </ResponsiveContainer>
    </div>
  )
}
