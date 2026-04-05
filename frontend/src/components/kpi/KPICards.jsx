import React from 'react'
import { TrendingUp, TrendingDown, Minus } from 'lucide-react'

const CARD_CONFIGS = [
  { key: 'totalEquipment',   label: 'Total Equipment',   gradient: 'var(--gradient-blue)',    format: v => v },
  { key: 'totalMaintenance', label: 'No. of Maintenance', gradient: 'var(--gradient-primary)', format: v => v?.toLocaleString() },
  { key: 'totalCost',        label: 'Total Cost',         gradient: 'var(--gradient-gold)',    format: v => `$${v?.toLocaleString()}` },
  { key: 'avgCost',          label: 'Average Cost',       gradient: 'var(--gradient-orange)',  format: v => `$${v?.toLocaleString()}` },
  { key: 'scheduledPct',     label: 'Scheduled %',        gradient: 'var(--gradient-purple)',  format: v => `${v}%` },
  { key: 'completedPct',     label: 'Completed %',        gradient: 'var(--gradient-success)', format: v => `${v}%` },
]

function KPICard({ label, value, gradient, format, delay }) {
  const formatted = value !== undefined ? format(value) : '—'

  // Simulated trend
  const trends = ['up', 'down', 'up', 'neutral', 'up', 'up']
  const trendIdx = CARD_CONFIGS.findIndex(c => c.label === label)
  const trend = trends[trendIdx] || 'neutral'
  const trendValues = ['+3', '-2%', '+$1.2K', '-$80', '+2%', '+5%']
  const trendVal = trendValues[trendIdx] || ''

  return (
    <div
      className="kpi-card animate-fadeInUp"
      style={{ '--card-gradient': gradient, animationDelay: `${delay}ms` }}
    >
      <div className="kpi-label">{label}</div>
      <div className="kpi-value">{formatted}</div>
      <div className={`kpi-trend ${trend}`}>
        {trend === 'up'      && <TrendingUp size={12} />}
        {trend === 'down'    && <TrendingDown size={12} />}
        {trend === 'neutral' && <Minus size={12} />}
        <span>{trendVal} vs last period</span>
      </div>
    </div>
  )
}

export default function KPICards({ kpis, isLoading }) {
  if (isLoading) {
    return (
      <div className="kpi-grid">
        {[...Array(6)].map((_, i) => (
          <div key={i} className="skeleton skeleton-card" />
        ))}
      </div>
    )
  }

  return (
    <div className="kpi-grid">
      {CARD_CONFIGS.map((cfg, i) => (
        <KPICard
          key={cfg.key}
          label={cfg.label}
          value={kpis?.[cfg.key]}
          gradient={cfg.gradient}
          format={cfg.format}
          delay={i * 60}
        />
      ))}
    </div>
  )
}
