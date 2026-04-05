import React from 'react'
import {
  LineChart as RechartsLine, Line, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, Legend, ReferenceLine, Area, AreaChart
} from 'recharts'

const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    return (
      <div style={{
        background: 'rgba(15,22,41,0.95)', border: '1px solid rgba(255,255,255,0.08)',
        borderRadius: 12, padding: '12px 16px', backdropFilter: 'blur(20px)'
      }}>
        <div style={{ fontWeight: 600, marginBottom: 8, color: 'var(--text-primary)', fontSize: '0.82rem' }}>{label}</div>
        {payload.map((p, i) => (
          <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
            <span style={{ width: 10, height: 2, background: p.stroke, display: 'inline-block' }} />
            <span style={{ color: 'var(--text-secondary)', fontSize: '0.75rem' }}>{p.name}:</span>
            <span style={{ color: p.stroke, fontWeight: 600 }}>
              {p.name.toLowerCase().includes('cost') ? `$${p.value?.toLocaleString()}` : p.value}
            </span>
          </div>
        ))}
      </div>
    )
  }
  return null
}

export default function LineChart({ data = [], isLoading, lines = [], xKey = 'month', area = false }) {
  if (isLoading) return <div className="skeleton skeleton-chart" />

  const Chart = area ? AreaChart : RechartsLine

  // Show only last 12 months for readability
  const displayData = data.slice(-12)

  return (
    <ResponsiveContainer width="100%" height={280}>
      <Chart data={displayData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
        <defs>
          {lines.map(line => (
            <linearGradient key={line.key} id={`grad-${line.key}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor={line.color} stopOpacity={0.15} />
              <stop offset="95%" stopColor={line.color} stopOpacity={0} />
            </linearGradient>
          ))}
        </defs>
        <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" vertical={false} />
        <XAxis
          dataKey={xKey}
          tick={{ fill: 'var(--text-muted)', fontSize: 10 }}
          axisLine={false} tickLine={false}
          interval="preserveStartEnd"
        />
        <YAxis
          yAxisId="left"
          tick={{ fill: 'var(--text-muted)', fontSize: 10 }}
          axisLine={false} tickLine={false}
          tickFormatter={v => v >= 1000 ? `$${(v/1000).toFixed(0)}k` : v}
        />
        {lines.some(l => l.yAxisId === 'right') && (
          <YAxis
            yAxisId="right"
            orientation="right"
            tick={{ fill: 'var(--text-muted)', fontSize: 10 }}
            axisLine={false} tickLine={false}
            tickFormatter={v => v >= 1000 ? `$${(v/1000).toFixed(0)}k` : v}
          />
        )}
        <Tooltip content={<CustomTooltip />} />
        <Legend
          formatter={(value) => (
            <span style={{ color: 'var(--text-secondary)', fontSize: '0.75rem' }}>{value}</span>
          )}
          iconSize={12} iconType="line"
        />
        {lines.map((line, i) => (
          area ? (
            <Area
              key={line.key} type="monotone" dataKey={line.key} name={line.name || line.key}
              yAxisId={line.yAxisId || 'left'}
              stroke={line.color} strokeWidth={2.5}
              fill={`url(#grad-${line.key})`}
              dot={false} activeDot={{ r: 5, strokeWidth: 0 }}
              animationBegin={i * 100} animationDuration={1000}
            />
          ) : (
            <Line
              key={line.key} type="monotone" dataKey={line.key} name={line.name || line.key}
              yAxisId={line.yAxisId || 'left'}
              stroke={line.color} strokeWidth={2.5}
              dot={false} activeDot={{ r: 5, fill: line.color, strokeWidth: 0 }}
              animationBegin={i * 100} animationDuration={1000}
            />
          )
        ))}
      </Chart>
    </ResponsiveContainer>
  )
}
