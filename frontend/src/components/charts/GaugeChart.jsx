import React from 'react'
import { PieChart, Pie, Cell, ResponsiveContainer } from 'recharts'

export default function GaugeChart({ value = 0, isLoading, color = '#38ef7d', label = 'Completed' }) {
  if (isLoading) return <div className="skeleton skeleton-chart" />

  const pct = Math.min(100, Math.max(0, value))
  const data = [
    { value: pct, fill: color },
    { value: 100 - pct, fill: 'rgba(255,255,255,0.05)' }
  ]

  const getColor = () => {
    if (pct >= 70) return '#38ef7d'
    if (pct >= 40) return '#fee140'
    return '#f5576c'
  }

  const dynamicColor = color === 'auto' ? getColor() : color

  return (
    <div className="gauge-wrapper" style={{ height: 280, position: 'relative' }}>
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie
            data={data}
            cx="50%" cy="60%"
            startAngle={180} endAngle={0}
            innerRadius={80} outerRadius={120}
            paddingAngle={2}
            dataKey="value"
            animationBegin={0}
            animationDuration={1200}
          >
            <Cell fill={dynamicColor} strokeWidth={0} />
            <Cell fill="rgba(255,255,255,0.05)" strokeWidth={0} />
          </Pie>
        </PieChart>
      </ResponsiveContainer>

      {/* Center label */}
      <div style={{
        position: 'absolute', top: '50%', left: '50%',
        transform: 'translate(-50%, -20%)',
        textAlign: 'center'
      }}>
        <div style={{
          fontSize: '3rem', fontWeight: 800, lineHeight: 1,
          background: `linear-gradient(135deg, ${dynamicColor}, white)`,
          WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent',
          backgroundClip: 'text'
        }}>
          {pct}%
        </div>
        <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', marginTop: 4 }}>{label}</div>
      </div>
    </div>
  )
}
