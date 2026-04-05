import React, { useState } from 'react'
import { Settings, ChevronDown, ChevronRight, X, Filter, SlidersHorizontal } from 'lucide-react'
import useDashboardStore from '../../store/dashboardStore'
import { useFilters } from '../../hooks/useDashboardData'

const STATUS_COLORS = { Completed: '#38ef7d', Overdue: '#f5576c', Scheduled: '#4facfe' }
const RISK_COLORS = { Low: '#38ef7d', Medium: '#fee140', High: '#f5576c' }
const FREQ_COLORS = { Daily: '#7c93ff', Weekly: '#4facfe', Monthly: '#38ef7d', Quarterly: '#fee140', Yearly: '#f093fb' }

function FilterSection({ label, icon, options, filterKey, colorMap }) {
  const [open, setOpen] = useState(true)
  const { filters, setFilter } = useDashboardStore()
  const active = filters[filterKey] || []

  const toggle = (val) => {
    const next = active.includes(String(val))
      ? active.filter(v => v !== String(val))
      : [...active, String(val)]
    setFilter(filterKey, next)
  }

  return (
    <div className="filter-section">
      <div className="filter-label" onClick={() => setOpen(o => !o)} style={{ cursor: 'pointer' }}>
        {icon}
        {label}
        <span style={{ marginLeft: 'auto', opacity: 0.5 }}>
          {open ? <ChevronDown size={12} /> : <ChevronRight size={12} />}
        </span>
        {active.length > 0 && (
          <span style={{
            background: 'rgba(124,147,255,0.3)', color: '#7c93ff',
            borderRadius: '10px', padding: '1px 6px', fontSize: '0.65rem', fontWeight: 700
          }}>{active.length}</span>
        )}
      </div>
      {open && (
        <div className="filter-options">
          {options.map((opt) => {
            const val = typeof opt === 'object' ? opt.value : opt
            const label = typeof opt === 'object' ? opt.label : opt
            const isActive = active.includes(String(val))
            const color = colorMap?.[val] || '#7c93ff'
            return (
              <div key={val} className={`filter-chip ${isActive ? 'active' : ''}`} onClick={() => toggle(val)}>
                <span className="filter-chip-dot" style={{ background: color }} />
                <span style={{ flex: 1, overflow: 'hidden', textOverflow: 'ellipsis' }}>{label}</span>
                {isActive && <X size={10} style={{ flexShrink: 0 }} />}
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}

export default function Sidebar() {
  const { sidebarCollapsed, toggleSidebar, clearFilters, filters } = useDashboardStore()
  const { data: filterOptions, isLoading } = useFilters()
  const activeFilterCount = Object.values(filters).flat().length

  return (
    <div className={`sidebar ${sidebarCollapsed ? 'collapsed' : ''}`}>
      {/* Logo */}
      <div className="sidebar-logo">
        <div className="sidebar-logo-icon">
          <Settings size={18} color="white" />
        </div>
        {!sidebarCollapsed && (
          <span className="sidebar-logo-text">MaintainPro</span>
        )}
        <button
          className="btn btn-ghost btn-icon"
          style={{ marginLeft: 'auto', padding: '6px' }}
          onClick={toggleSidebar}
          title={sidebarCollapsed ? 'Expand' : 'Collapse'}
        >
          {sidebarCollapsed ? <ChevronRight size={14} /> : <ChevronDown size={14} />}
        </button>
      </div>

      {!sidebarCollapsed && (
        <div className="sidebar-filters">
          {/* Header */}
          <div className="flex items-center justify-between mb-4">
            <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <SlidersHorizontal size={14} color="var(--text-accent)" />
              <span style={{ fontSize: '0.78rem', fontWeight: 600, color: 'var(--text-accent)' }}>
                Filters
              </span>
              {activeFilterCount > 0 && (
                <span style={{
                  background: 'rgba(245,87,108,0.2)', color: '#f5576c',
                  borderRadius: '10px', padding: '1px 6px', fontSize: '0.65rem', fontWeight: 700
                }}>
                  {activeFilterCount} active
                </span>
              )}
            </div>
            {activeFilterCount > 0 && (
              <button className="btn btn-ghost" style={{ padding: '4px 8px', fontSize: '0.7rem' }} onClick={clearFilters}>
                Clear all
              </button>
            )}
          </div>

          {isLoading ? (
            <div>
              {[1,2,3,4].map(i => (
                <div key={i} className="skeleton" style={{ height: 24, marginBottom: 8 }} />
              ))}
            </div>
          ) : filterOptions ? (
            <>
              <FilterSection
                label="Year" filterKey="year"
                options={filterOptions.years || []}
                colorMap={{ 2023: '#7c93ff', 2024: '#4facfe', 2025: '#38ef7d', 2026: '#fee140' }}
              />
              <div className="filter-divider" />
              <FilterSection
                label="Month" filterKey="month"
                options={(filterOptions.months || []).map(m => ({ value: m.value, label: m.label.slice(0, 3) }))}
              />
              <div className="filter-divider" />
              <FilterSection
                label="Status" filterKey="status"
                options={filterOptions.statuses || []}
                colorMap={STATUS_COLORS}
              />
              <div className="filter-divider" />
              <FilterSection
                label="Frequency" filterKey="frequency"
                options={filterOptions.frequencies || []}
                colorMap={FREQ_COLORS}
              />
              <div className="filter-divider" />
              <FilterSection
                label="Maintenance Type" filterKey="maintenanceType"
                options={filterOptions.maintenanceTypes || []}
              />
              <div className="filter-divider" />
              <FilterSection
                label="Technician" filterKey="technician"
                options={(filterOptions.technicians || []).map(t => ({ value: t, label: t.split(' ')[0] + ' ' + t.split(' ')[1]?.[0] + '.' }))}
              />
              <div className="filter-divider" />
              <FilterSection
                label="Equipment" filterKey="equipment"
                options={(filterOptions.equipment || []).slice(0, 15)}
              />
            </>
          ) : (
            <div className="error-state">Failed to load filters</div>
          )}
        </div>
      )}
    </div>
  )
}
