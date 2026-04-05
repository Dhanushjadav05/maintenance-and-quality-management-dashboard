import React, { useState } from 'react'
import { Sun, Moon, RefreshCw, Download, User, Shield } from 'lucide-react'
import useDashboardStore from '../../store/dashboardStore'
import { useQueryClient } from '@tanstack/react-query'
import { getExportUrl } from '../../api/client'
import NotificationsPanel from './NotificationsPanel'

export default function Header() {
  const {
    theme,
    toggleTheme,
    notifications,
    clearNotifications,
    activeTab,
    getFilterParams,
    activeModule,
    setActiveModule,
    qualityFilters,
    setQualityFilter
  } = useDashboardStore()
  const queryClient = useQueryClient()
  const [showNotifs, setShowNotifs] = useState(false)
  const [role, setRole] = useState('Admin')

  const refresh = () => {
    queryClient.invalidateQueries()
  }

  const handleExport = () => {
    const params = getFilterParams()
    const url = getExportUrl(params)
    window.open(url, '_blank')
  }

  const TAB_TITLES = {
    overview: 'Overview Dashboard',
    equipment: 'Equipment-wise Analysis',
    maintenance: 'Maintenance-wise Analysis',
    frequency: 'Frequency-wise Analysis',
    technician: 'Technician-wise Analysis'
  }

  const overdueNotifs = notifications.filter(n => n.type === 'overdue')

  const MODULE_TITLES = {
    maintenance: TAB_TITLES[activeTab] || 'Dashboard',
    quality: 'Quality Management'
  }

  return (
    <header className="header">
      <div className="header-left">
        <div>
          <div className="header-title">{MODULE_TITLES[activeModule] || 'Dashboard'}</div>
          <div className="header-subtitle" style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <span className="live-dot" />
            <span className="live-indicator">Live</span>
            <span style={{ color: 'var(--text-muted)' }}>· Last updated just now</span>
          </div>
        </div>

        {/* Module toggle */}
        <div style={{
          display: 'flex',
          padding: 4,
          borderRadius: 999,
          border: '1px solid var(--border-glass)',
          background: 'var(--bg-glass)',
          backdropFilter: 'blur(18px)'
        }}>
          <button
            className="btn"
            onClick={() => setActiveModule('maintenance')}
            style={{
              padding: '6px 12px',
              borderRadius: 999,
              border: 'none',
              background: activeModule === 'maintenance' ? 'rgba(96,165,250,0.22)' : 'transparent',
              color: activeModule === 'maintenance' ? 'var(--text-primary)' : 'var(--text-secondary)',
              transition: 'all var(--transition-base)'
            }}
          >
            🔧 Maintenance
          </button>
          <button
            className="btn"
            onClick={() => setActiveModule('quality')}
            style={{
              padding: '6px 12px',
              borderRadius: 999,
              border: 'none',
              background: activeModule === 'quality' ? 'rgba(239,68,68,0.18)' : 'transparent',
              color: activeModule === 'quality' ? 'var(--text-primary)' : 'var(--text-secondary)',
              transition: 'all var(--transition-base)'
            }}
          >
            🛡️ Quality
          </button>
        </div>

        {/* Quality shared filters */}
        {activeModule === 'quality' && (
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }} className="animate-fadeIn">
            <div style={{ display: 'flex', padding: 3, borderRadius: 999, border: '1px solid var(--border-glass)', background: 'var(--bg-glass)' }}>
              {[
                { id: 'today', label: 'Today' },
                { id: 'week', label: 'Week' },
                { id: 'month', label: 'Month' }
              ].map(r => (
                <button
                  key={r.id}
                  className="btn"
                  onClick={() => setQualityFilter('timeRange', r.id)}
                  style={{
                    padding: '5px 10px',
                    borderRadius: 999,
                    border: 'none',
                    background: qualityFilters.timeRange === r.id ? 'rgba(59,130,246,0.18)' : 'transparent',
                    color: qualityFilters.timeRange === r.id ? 'var(--text-primary)' : 'var(--text-secondary)',
                    fontSize: '0.72rem',
                    transition: 'all var(--transition-base)'
                  }}
                >
                  {r.label}
                </button>
              ))}
            </div>

            <select
              value={qualityFilters.shift}
              onChange={(e) => setQualityFilter('shift', e.target.value)}
              style={{
                height: 34,
                padding: '0 10px',
                borderRadius: 'var(--radius-sm)',
                background: 'var(--bg-glass)',
                border: '1px solid var(--border-glass)',
                color: 'var(--text-primary)',
                outline: 'none'
              }}
            >
              <option value="all">All Shifts</option>
              <option value="morning">Morning (06:00–14:00)</option>
              <option value="afternoon">Afternoon (14:00–22:00)</option>
              <option value="night">Night (22:00–06:00)</option>
            </select>

            <input
              type="date"
              value={qualityFilters.date}
              onChange={(e) => setQualityFilter('date', e.target.value)}
              style={{
                height: 34,
                padding: '0 10px',
                borderRadius: 'var(--radius-sm)',
                background: 'var(--bg-glass)',
                border: '1px solid var(--border-glass)',
                color: 'var(--text-primary)',
                outline: 'none'
              }}
            />

            <button className="btn btn-ghost" onClick={() => queryClient.invalidateQueries()} style={{ height: 34, padding: '0 10px' }}>
              <RefreshCw size={14} />
              Refresh
            </button>
          </div>
        )}
      </div>

      <div className="header-right">
        {/* Role badge */}
        <div style={{
          display: 'flex', alignItems: 'center', gap: 6,
          padding: '6px 12px', borderRadius: 'var(--radius-sm)',
          background: 'var(--bg-glass)', border: '1px solid var(--border-glass)',
          fontSize: '0.75rem', cursor: 'pointer'
        }} onClick={() => setRole(r => r === 'Admin' ? 'Technician' : 'Admin')}>
          {role === 'Admin' ? <Shield size={13} color="var(--text-accent)" /> : <User size={13} color="var(--color-scheduled)" />}
          <span style={{ color: role === 'Admin' ? 'var(--text-accent)' : 'var(--color-scheduled)', fontWeight: 600 }}>{role}</span>
        </div>

        {/* Refresh */}
        <button className="btn btn-ghost btn-icon" onClick={refresh} title="Refresh data">
          <RefreshCw size={15} />
        </button>

        {/* Export */}
        {activeModule === 'maintenance' && (
          <button className="btn btn-ghost" onClick={handleExport} style={{ gap: 6 }}>
            <Download size={14} />
            <span>Export</span>
          </button>
        )}

        {/* Theme toggle */}
        <button className="btn btn-ghost btn-icon" onClick={toggleTheme} title="Toggle theme">
          {theme === 'dark' ? <Sun size={15} /> : <Moon size={15} />}
        </button>

        {/* Notifications */}
        <NotificationsPanel />

        {/* Avatar */}
        <div style={{
          width: 34, height: 34, borderRadius: '50%',
          background: 'var(--gradient-primary)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontSize: '0.75rem', fontWeight: 700, color: 'white', cursor: 'pointer'
        }}>
          {role === 'Admin' ? 'AD' : 'TC'}
        </div>
      </div>
    </header>
  )
}
