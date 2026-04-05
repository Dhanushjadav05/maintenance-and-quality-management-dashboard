import React, { useState, useEffect } from 'react'
import { Activity, TrendingUp, TrendingDown, AlertTriangle, CheckCircle, Clock } from 'lucide-react'

const HealthScoreCard = ({ equipmentId, equipmentName, initialScore = 85 }) => {
  const [healthScore, setHealthScore] = useState(initialScore)
  const [trend, setTrend] = useState('up')
  const [lastMaintenance, setLastMaintenance] = useState('15 days ago')
  const [nextMaintenance, setNextMaintenance] = useState('in 5 days')
  const [alerts, setAlerts] = useState(2)
  const [isAnimating, setIsAnimating] = useState(false)

  useEffect(() => {
    // Simulate real-time health score updates
    const interval = setInterval(() => {
      setHealthScore(prev => {
        const change = (Math.random() - 0.5) * 5
        const newScore = Math.max(0, Math.min(100, prev + change))
        setTrend(change > 0 ? 'up' : change < 0 ? 'down' : 'stable')
        setIsAnimating(true)
        setTimeout(() => setIsAnimating(false), 500)
        return Math.round(newScore)
      })
    }, 5000)

    return () => clearInterval(interval)
  }, [])

  const getHealthColor = (score) => {
    if (score >= 80) return '#10b981' // Green
    if (score >= 60) return '#f59e0b' // Amber
    if (score >= 40) return '#f97316' // Orange
    return '#ef4444' // Red
  }

  const getHealthStatus = (score) => {
    if (score >= 80) return 'Excellent'
    if (score >= 60) return 'Good'
    if (score >= 40) return 'Warning'
    return 'Critical'
  }

  const getHealthGradient = (score) => {
    const color = getHealthColor(score)
    return `conic-gradient(${color} ${score * 3.6}deg, rgba(148, 163, 184, 0.1) ${score * 3.6}deg)`
  }

  const healthColor = getHealthColor(healthScore)
  const healthStatus = getHealthStatus(healthScore)

  return (
    <div className="glass-card" style={{ padding: 20, display: 'flex', flexDirection: 'column', height: '100%' }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
        <div>
          <h3 style={{ fontSize: '1.05rem', fontWeight: 600, color: 'var(--text-primary)', margin: 0 }}>{equipmentName}</h3>
          <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', margin: '4px 0 0' }}>ID: {equipmentId}</p>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 6, background: 'var(--bg-glass)', padding: '4px 8px', borderRadius: 20 }}>
          {trend === 'up' && <TrendingUp size={14} color="#10b981" />}
          {trend === 'down' && <TrendingDown size={14} color="#ef4444" />}
          {trend === 'stable' && <Activity size={14} color="#3b82f6" />}
          <span style={{ fontSize: '0.7rem', color: 'var(--text-primary)', fontWeight: 600 }}>Live</span>
        </div>
      </div>

      {/* Health Score Circle */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '20px 0' }}>
        <div style={{ position: 'relative' }}>
          {/* Background circle */}
          <div style={{ width: 140, height: 140, borderRadius: '50%', background: 'var(--bg-glass-strong)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            {/* Progress ring */}
            <div 
              style={{
                position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, borderRadius: '50%',
                background: getHealthGradient(healthScore),
                mask: 'radial-gradient(circle, transparent 55%, black 56%)',
                WebkitMask: 'radial-gradient(circle, transparent 55%, black 56%)'
              }}
            />
            {/* Center content */}
            <div style={{ textAlign: 'center', position: 'relative', zIndex: 10 }}>
              <div 
                style={{ 
                  fontSize: '2.2rem', fontWeight: 800, color: healthColor, lineHeight: 1,
                  transition: 'transform 0.5s', transform: isAnimating ? 'scale(1.1)' : 'scale(1)'
                }}
              >
                {healthScore}%
              </div>
              <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginTop: 4, fontWeight: 500 }}>{healthStatus}</div>
            </div>
          </div>
          {/* Pulse animation for critical */}
          {healthScore < 40 && (
            <div className="absolute inset-0 rounded-full animate-ping opacity-30" style={{ border: '2px solid #ef4444' }} />
          )}
        </div>
      </div>

      {/* Metrics Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 16 }}>
        <div style={{ background: 'var(--bg-glass)', borderRadius: 8, padding: 12 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 4 }}>
            <CheckCircle size={14} color="#10b981" />
            <span style={{ fontSize: '0.7rem', color: 'var(--text-secondary)' }}>Last Maint.</span>
          </div>
          <p style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-primary)', margin: 0 }}>{lastMaintenance}</p>
        </div>
        <div style={{ background: 'var(--bg-glass)', borderRadius: 8, padding: 12 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 4 }}>
            <Clock size={14} color="#3b82f6" />
            <span style={{ fontSize: '0.7rem', color: 'var(--text-secondary)' }}>Next Due</span>
          </div>
          <p style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-primary)', margin: 0 }}>{nextMaintenance}</p>
        </div>
      </div>

      {/* Alerts */}
      {alerts > 0 && (
        <div style={{ background: 'rgba(245, 158, 11, 0.1)', borderRadius: 8, padding: 12, marginBottom: 16, borderLeft: '4px solid #f59e0b' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <AlertTriangle size={16} color="#f59e0b" />
              <span style={{ fontSize: '0.85rem', color: 'var(--text-primary)', fontWeight: 500 }}>
                {alerts} Active Alert{alerts > 1 ? 's' : ''}
              </span>
            </div>
            <button style={{ background: 'none', border: 'none', fontSize: '0.75rem', color: '#f59e0b', fontWeight: 600, cursor: 'pointer' }}>
              View Details
            </button>
          </div>
        </div>
      )}

      {/* Performance Indicators */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 10, flexGrow: 1 }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: '0.75rem' }}>
          <span style={{ color: 'var(--text-secondary)' }}>Temperature</span>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <div style={{ width: 80, height: 6, background: 'var(--bg-glass)', borderRadius: 4, overflow: 'hidden' }}>
              <div style={{ height: '100%', background: 'var(--gradient-success)', width: '75%', borderRadius: 4, transition: 'width 0.5s' }} />
            </div>
            <span style={{ color: 'var(--text-primary)', width: 50, textAlign: 'right', fontWeight: 500 }}>Normal</span>
          </div>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: '0.75rem' }}>
          <span style={{ color: 'var(--text-secondary)' }}>Vibration</span>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <div style={{ width: 80, height: 6, background: 'var(--bg-glass)', borderRadius: 4, overflow: 'hidden' }}>
              <div style={{ height: '100%', background: 'var(--gradient-warning)', width: '60%', borderRadius: 4, transition: 'width 0.5s' }} />
            </div>
            <span style={{ color: 'var(--text-primary)', width: 50, textAlign: 'right', fontWeight: 500 }}>Moderate</span>
          </div>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: '0.75rem' }}>
          <span style={{ color: 'var(--text-secondary)' }}>Efficiency</span>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <div style={{ width: 80, height: 6, background: 'var(--bg-glass)', borderRadius: 4, overflow: 'hidden' }}>
              <div style={{ height: '100%', background: 'var(--gradient-primary)', width: '92%', borderRadius: 4, transition: 'width 0.5s' }} />
            </div>
            <span style={{ color: 'var(--text-primary)', width: 50, textAlign: 'right', fontWeight: 500 }}>Excellent</span>
          </div>
        </div>
      </div>

      {/* Action Buttons */}
      <div style={{ display: 'flex', gap: 8, marginTop: 24, paddingTop: 16, borderTop: '1px solid var(--border-glass)' }}>
        <button className="btn btn-ghost" style={{ flex: 1, justifyContent: 'center' }}>
          Details
        </button>
        <button className="btn btn-primary" style={{ flex: 1, justifyContent: 'center' }}>
          Schedule
        </button>
      </div>
    </div>
  )
}

export default HealthScoreCard
