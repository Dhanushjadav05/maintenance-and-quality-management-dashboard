import React from 'react'
import {
  PieChart as RechartsPie, Pie, Cell, Tooltip,
  ResponsiveContainer, Legend, Sector
} from 'recharts'

const STATUS_COLORS = {
  Completed: '#38ef7d',
  Overdue:   '#f5576c',
  Scheduled: '#4facfe'
}

const DEFAULT_COLORS = ['#7c93ff','#38ef7d','#fee140','#f5576c','#4facfe','#f093fb','#43e97b','#fa709a']

const CustomTooltip = ({ active, payload }) => {
  if (active && payload && payload.length) {
    const d = payload[0]
    return (
      <div className="custom-tooltip" style={{
        background: 'rgba(15,22,41,0.95)', border: '1px solid rgba(255,255,255,0.08)',
        borderRadius: 12, padding: '12px 16px', backdropFilter: 'blur(20px)'
      }}>
        <div style={{ fontWeight: 600, marginBottom: 4 }}>{d.name}</div>
        <div style={{ color: d.payload.fill, fontSize: '1.2rem', fontWeight: 700 }}>
          {d.value.toLocaleString()}
        </div>
        <div style={{ color: 'var(--text-secondary)', fontSize: '0.75rem' }}>
          {d.payload.percent ? `${(d.payload.percent * 100).toFixed(1)}%` : ''}
        </div>
      </div>
    )
  }
  return null
}

export default function PieChart({ data = [], isLoading, nameKey = 'name', valueKey = 'value' }) {
  if (isLoading) return <div className="skeleton skeleton-chart" />

  const chartData = data.map(d => ({
    name: d[nameKey],
    value: d[valueKey],
    fill: STATUS_COLORS[d[nameKey]] || DEFAULT_COLORS[data.indexOf(d) % DEFAULT_COLORS.length]
  }))

  return (
    <ResponsiveContainer width="100%" height={280}>
      <RechartsPie>
        <Pie
          data={chartData}
          cx="50%" cy="45%"
          innerRadius={65} outerRadius={100}
          paddingAngle={3}
          dataKey="value"
          animationBegin={0}
          animationDuration={800}
        >
          {chartData.map((entry, i) => (
            <Cell key={i} fill={entry.fill} strokeWidth={0} />
          ))}
        </Pie>
        <Tooltip content={<CustomTooltip />} />
        <Legend
          formatter={(value) => (
            <span style={{ color: 'var(--text-secondary)', fontSize: '0.78rem' }}>{value}</span>
          )}
          iconSize={10}
          iconType="circle"
        />
      </RechartsPie>
    </ResponsiveContainer>
  )
}
