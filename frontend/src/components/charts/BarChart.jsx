import React from 'react'
import {
  BarChart as RechartsBar, Bar, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, Legend, LabelList
} from 'recharts'

const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    return (
      <div style={{
        background: 'rgba(15,22,41,0.95)', border: '1px solid rgba(255,255,255,0.08)',
        borderRadius: 12, padding: '12px 16px', backdropFilter: 'blur(20px)'
      }}>
        <div style={{ fontWeight: 600, marginBottom: 8, color: 'var(--text-primary)' }}>{label}</div>
        {payload.map((p, i) => (
          <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
            <span style={{ width: 10, height: 10, borderRadius: 2, background: p.fill, display: 'inline-block' }} />
            <span style={{ color: 'var(--text-secondary)', fontSize: '0.78rem' }}>{p.name}:</span>
            <span style={{ color: p.fill, fontWeight: 600, fontSize: '0.85rem' }}>{p.value?.toLocaleString()}</span>
          </div>
        ))}
      </div>
    )
  }
  return null
}

const BARS = [
  { key: 'completed', label: 'Completed', color: '#38ef7d' },
  { key: 'scheduled', label: 'Scheduled', color: '#4facfe' },
  { key: 'overdue',   label: 'Overdue',   color: '#f5576c' }
]

export default function BarChart({ data = [], isLoading, xKey = 'frequency', bars = BARS, stacked = false }) {
  if (isLoading) return <div className="skeleton skeleton-chart" />

  return (
    <ResponsiveContainer width="100%" height={280}>
      <RechartsBar data={data} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" vertical={false} />
        <XAxis
          dataKey={xKey}
          tick={{ fill: 'var(--text-muted)', fontSize: 11 }}
          axisLine={false} tickLine={false}
        />
        <YAxis
          yAxisId="left"
          tick={{ fill: 'var(--text-muted)', fontSize: 11 }}
          axisLine={false} tickLine={false}
          tickFormatter={(v) => v >= 1000 ? `$${(v/1000).toFixed(0)}k` : v}
        />
        {bars.some(b => b.yAxisId === 'right') && (
          <YAxis
            yAxisId="right"
            orientation="right"
            tick={{ fill: 'var(--text-muted)', fontSize: 11 }}
            axisLine={false} tickLine={false}
          />
        )}
        <Tooltip content={<CustomTooltip />} cursor={{ fill: 'rgba(255,255,255,0.03)' }} />
        <Legend
          formatter={(value) => (
            <span style={{ color: 'var(--text-secondary)', fontSize: '0.75rem' }}>{value}</span>
          )}
          iconSize={10} iconType="square"
        />
        {bars.map((bar, i) => (
          <Bar
            key={bar.key} dataKey={bar.key} name={bar.label}
            yAxisId={bar.yAxisId || 'left'}
            fill={bar.color} radius={stacked ? [0,0,0,0] : (i === bars.length - 1 ? [4,4,0,0] : [0,0,0,0])}
            stackId={stacked ? 'stack' : undefined}
            animationBegin={i * 100} animationDuration={700}
          />
        ))}
      </RechartsBar>
    </ResponsiveContainer>
  )
}
