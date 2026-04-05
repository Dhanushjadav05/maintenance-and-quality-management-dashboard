import React, { useState } from 'react'
import { usePredictions } from '../../hooks/useDashboardData'
import LineChart from './LineChart'
import BarChart from './BarChart'
import { AlertTriangle, Shield, Activity, Calendar, TrendingUp, Zap } from 'lucide-react'

const RISK_CONFIG = {
  High:   { color: '#f5576c', bg: 'rgba(245,87,108,0.1)', border: 'rgba(245,87,108,0.25)', icon: AlertTriangle },
  Medium: { color: '#fee140', bg: 'rgba(254,225,64,0.1)',  border: 'rgba(254,225,64,0.25)',  icon: Activity },
  Low:    { color: '#38ef7d', bg: 'rgba(56,239,125,0.1)',  border: 'rgba(56,239,125,0.25)',  icon: Shield }
}

export default function PredictionPanel() {
  const { data, isLoading, error } = usePredictions()
  const [activeRisk, setActiveRisk] = useState('High')

  if (isLoading) {
    return (
      <div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 16, marginBottom: 24 }}>
          {[...Array(3)].map((_, i) => <div key={i} className="skeleton skeleton-card" />)}
        </div>
        <div className="skeleton skeleton-chart" />
      </div>
    )
  }

  if (error) return <div className="error-state"><AlertTriangle size={24} /> Failed to load predictions</div>

  const riskDist   = data?.summary?.riskDistribution || []
  const highRisk   = data?.highRiskEquipment || []
  const forecast   = data?.forecast || []
  const riskTrend  = data?.riskTrend || []
  const upcoming   = data?.upcomingMaintenance || []

  const displayEquip = highRisk.filter(e => activeRisk === 'High' ? e.riskLevel === 'High' : e.riskLevel === activeRisk)

  return (
    <div>
      {/* Risk Summary Cards */}
      <div className="dashboard-grid-3">
        {['High', 'Medium', 'Low'].map(level => {
          const cfg = RISK_CONFIG[level]
          const d   = riskDist.find(r => r.level === level) || { count: 0, avgProb: 0 }
          const Icon = cfg.icon
          return (
            <div key={level} className="risk-card" style={{
              background: cfg.bg, borderColor: cfg.border, cursor: 'pointer',
              transform: activeRisk === level ? 'scale(1.02)' : 'scale(1)',
              transition: 'transform 0.2s ease'
            }} onClick={() => setActiveRisk(level)}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12 }}>
                <Icon size={18} color={cfg.color} />
                <span style={{ fontWeight: 700, color: cfg.color, fontSize: '0.9rem' }}>{level} Risk</span>
              </div>
              <div style={{ fontSize: '2.5rem', fontWeight: 800, color: cfg.color, lineHeight: 1 }}>{d.count}</div>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginTop: 6 }}>
                Avg probability: {Math.round((d.avgProb || 0) * 100)}%
              </div>
              <div style={{ marginTop: 10 }}>
                <div className="progress-bar-wrapper">
                  <div className="progress-bar-fill" style={{ width: `${d.avgProb * 100}%`, background: cfg.color }} />
                </div>
              </div>
            </div>
          )
        })}
      </div>

      {/* High Risk Equipment List + Forecast side by side */}
      <div className="dashboard-grid-1-2">
        {/* High Risk List */}
        <div className="chart-card" style={{ padding: 20 }}>
          <div className="chart-header" style={{ marginBottom: 12 }}>
            <div>
              <div className="chart-title">{activeRisk} Risk Equipment</div>
              <div className="chart-subtitle">{displayEquip.length} machines flagged</div>
            </div>
          </div>
          <div style={{ overflowY: 'auto', maxHeight: 340 }}>
            {displayEquip.length === 0 ? (
              <div className="empty-state" style={{ padding: 24 }}>
                <Shield size={24} color="#38ef7d" />
                <span className="empty-state-text">No {activeRisk.toLowerCase()} risk equipment</span>
              </div>
            ) : displayEquip.slice(0, 15).map((eq, i) => {
              const cfg = RISK_CONFIG[eq.riskLevel] || RISK_CONFIG.Low
              return (
                <div key={i} style={{
                  display: 'flex', alignItems: 'center', gap: 10,
                  padding: '10px 0', borderBottom: '1px solid var(--border-glass)'
                }}>
                  <div style={{
                    width: 36, height: 36, borderRadius: 8,
                    background: cfg.bg, display: 'flex', alignItems: 'center', justifyContent: 'center',
                    border: `1px solid ${cfg.border}`, flexShrink: 0
                  }}>
                    <span style={{ fontSize: '0.65rem', fontWeight: 700, color: cfg.color }}>
                      {eq.failureProbability}%
                    </span>
                  </div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontWeight: 600, fontSize: '0.82rem', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {eq.equipmentName}
                    </div>
                    <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>
                      {eq.maintenanceType} · {eq.technician?.split(' ')[0]}
                    </div>
                  </div>
                  <span className={`badge badge-${eq.riskLevel?.toLowerCase()}`}>{eq.riskLevel}</span>
                </div>
              )
            })}
          </div>
        </div>

        {/* 6-month Forecast */}
        <div className="chart-card">
          <div className="chart-header">
            <div>
              <div className="chart-title">6-Month Maintenance Forecast</div>
              <div className="chart-subtitle">AI-predicted failures and costs</div>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <Zap size={14} color="#fee140" />
              <span style={{ fontSize: '0.72rem', color: '#fee140' }}>AI Powered</span>
            </div>
          </div>
          <LineChart
            data={forecast} xKey="month" area={true}
            lines={[
              { key: 'predictedFailures', name: 'Predicted Failures', color: '#f5576c' },
              { key: 'predictedCost',     name: 'Predicted Cost ($)', color: '#7c93ff', yAxisId: 'right' }
            ]}
          />
        </div>
      </div>

      {/* Risk Trend + Upcoming Maintenance */}
      <div className="dashboard-grid-2-1" style={{ marginBottom: 0 }}>
        <div className="chart-card">
          <div className="chart-header">
            <div className="chart-title">Risk Probability Trend</div>
            <div className="chart-subtitle">Average failure probability over time</div>
          </div>
          <LineChart
            data={riskTrend} xKey="month"
            lines={[
              { key: 'avgProbability', name: 'Avg Failure Prob', color: '#f093fb' },
              { key: 'highRiskCount',  name: 'High Risk Count',  color: '#f5576c' }
            ]}
          />
        </div>

        {/* Upcoming Maintenance */}
        <div className="chart-card">
          <div className="chart-header">
            <div className="chart-title">Upcoming Scheduled</div>
            <div className="chart-subtitle">Next 10 maintenance tasks</div>
          </div>
          <div style={{ overflowY: 'auto', maxHeight: 290 }}>
            {upcoming.length === 0 ? (
              <div className="empty-state" style={{ padding: 24 }}>
                <Calendar size={24} />
                <span className="empty-state-text">No upcoming tasks</span>
              </div>
            ) : upcoming.map((task, i) => (
              <div key={i} style={{
                display: 'flex', gap: 10, padding: '10px 0',
                borderBottom: '1px solid var(--border-glass)'
              }}>
                <div style={{
                  width: 6, borderRadius: 3,
                  background: RISK_CONFIG[task.riskLevel]?.color || '#7c93ff',
                  flexShrink: 0
                }} />
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontSize: '0.8rem', fontWeight: 600, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    {task.equipmentName}
                  </div>
                  <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>
                    {task.maintenanceType} · {new Date(task.scheduledDate).toLocaleDateString('en-IN', { day: '2-digit', month: 'short' })}
                  </div>
                </div>
                <span className={`badge badge-${task.riskLevel?.toLowerCase() || 'low'}`} style={{ fontSize: '0.62rem' }}>
                  {Math.round((task.failureProbability || 0) * 100)}%
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
