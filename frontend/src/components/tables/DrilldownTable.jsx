import React, { useState } from 'react'
import { Search, ChevronUp, ChevronDown, Download, ArrowLeft, X } from 'lucide-react'
import { exportCsvDownload } from '../../api/client'
import useDashboardStore from '../../store/dashboardStore'

const STATUS_BADGE = {
  Completed: 'badge-completed',
  Overdue:   'badge-overdue',
  Scheduled: 'badge-scheduled'
}

const RISK_BADGE = {
  Low:    'badge-low',
  Medium: 'badge-medium',
  High:   'badge-high'
}

function SortIcon({ col, sortCol, sortDir }) {
  if (sortCol !== col) return <span style={{ opacity: 0.3 }}><ChevronUp size={12} /></span>
  return sortDir === 'asc' ? <ChevronUp size={12} color="var(--text-accent)" /> : <ChevronDown size={12} color="var(--text-accent)" />
}

export default function DrilldownTable({ data = [], total = 0, page = 1, pages = 1, onPageChange, onSearch, isLoading, title }) {
  const [search, setSearch] = useState('')
  const [sortCol, setSortCol] = useState('scheduledDate')
  const [sortDir, setSortDir] = useState('desc')
  const { clearDrilldown, getFilterParams } = useDashboardStore()

  const handleSearch = (e) => {
    setSearch(e.target.value)
    onSearch?.(e.target.value)
  }

  const toggleSort = (col) => {
    if (sortCol === col) setSortDir(d => d === 'asc' ? 'desc' : 'asc')
    else { setSortCol(col); setSortDir('asc') }
  }

  const handleExport = () => {
    const params = getFilterParams()
    exportCsvDownload(params)
  }

  const COLS = [
    { key: 'equipmentName',   label: 'Equipment',   sortable: true },
    { key: 'maintenanceType', label: 'Type',        sortable: true },
    { key: 'status',          label: 'Status',      sortable: true },
    { key: 'technician',      label: 'Technician',  sortable: true },
    { key: 'frequency',       label: 'Frequency',   sortable: false },
    { key: 'scheduledDate',   label: 'Scheduled',   sortable: true },
    { key: 'cost',            label: 'Cost',        sortable: true },
    { key: 'riskLevel',       label: 'Risk',        sortable: true },
  ]

  const formatDate = (d) => d ? new Date(d).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: '2-digit' }) : '—'

  return (
    <div className="glass-card" style={{ padding: 0, overflow: 'hidden' }}>
      {/* Table Header */}
      <div style={{
        padding: '16px 20px', borderBottom: '1px solid var(--border-glass)',
        display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap'
      }}>
        {title && (
          <button className="btn btn-ghost btn-icon" onClick={clearDrilldown} title="Back">
            <ArrowLeft size={15} />
          </button>
        )}
        <div style={{ fontWeight: 600, fontSize: '0.88rem', flex: 1 }}>
          {title || 'Maintenance Records'}
          <span style={{ color: 'var(--text-muted)', fontWeight: 400, fontSize: '0.78rem', marginLeft: 8 }}>
            ({total?.toLocaleString()} records)
          </span>
        </div>

        <div className="search-wrapper">
          <Search size={13} className="search-icon" />
          <input
            className="search-input"
            placeholder="Search records..."
            value={search}
            onChange={handleSearch}
          />
          {search && (
            <button
              style={{ position: 'absolute', right: 8, top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)' }}
              onClick={() => { setSearch(''); onSearch?.('') }}
            >
              <X size={12} />
            </button>
          )}
        </div>

        <button className="btn btn-ghost" onClick={handleExport}>
          <Download size={13} />
          CSV
        </button>
      </div>

      {/* Table */}
      <div className="data-table-wrapper" style={{ border: 'none', borderRadius: 0 }}>
        {isLoading ? (
          <div style={{ padding: 24 }}>
            {[...Array(5)].map((_, i) => (
              <div key={i} className="skeleton" style={{ height: 44, marginBottom: 6 }} />
            ))}
          </div>
        ) : data.length === 0 ? (
          <div className="empty-state">
            <span className="empty-state-icon">📋</span>
            <span className="empty-state-text">No records found for current filters</span>
          </div>
        ) : (
          <table className="data-table">
            <thead>
              <tr>
                {COLS.map(col => (
                  <th key={col.key} onClick={() => col.sortable && toggleSort(col.key)}>
                    <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                      {col.label}
                      {col.sortable && <SortIcon col={col.key} sortCol={sortCol} sortDir={sortDir} />}
                    </span>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {data.map((row, i) => (
                <tr key={row._id || i}>
                  <td>
                    <div style={{ fontWeight: 500 }}>{row.equipmentName}</div>
                    <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>{row.equipmentId}</div>
                  </td>
                  <td>
                    <span style={{ fontSize: '0.78rem', padding: '2px 8px', borderRadius: 4, background: 'var(--bg-glass)' }}>
                      {row.maintenanceType}
                    </span>
                  </td>
                  <td>
                    <span className={`badge ${STATUS_BADGE[row.status] || ''}`}>
                      <span style={{ width: 6, height: 6, borderRadius: '50%', background: 'currentColor', display: 'inline-block' }} />
                      {row.status}
                    </span>
                  </td>
                  <td style={{ color: 'var(--text-secondary)' }}>{row.technician}</td>
                  <td style={{ color: 'var(--text-secondary)' }}>{row.frequency}</td>
                  <td style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: '0.78rem' }}>{formatDate(row.scheduledDate)}</td>
                  <td style={{ fontWeight: 600, color: 'var(--color-gold, #fee140)' }}>${row.cost?.toLocaleString()}</td>
                  <td>
                    <span className={`badge ${RISK_BADGE[row.riskLevel] || ''}`}>
                      {row.riskLevel}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Pagination */}
      {pages > 1 && (
        <div style={{ padding: '12px 20px', borderTop: '1px solid var(--border-glass)' }}>
          <div className="pagination">
            <span style={{ color: 'var(--text-muted)', fontSize: '0.75rem', marginRight: 8 }}>
              Page {page} of {pages}
            </span>
            <button className="pagination-btn" onClick={() => onPageChange?.(page - 1)} disabled={page <= 1}>
              <ChevronDown size={13} style={{ transform: 'rotate(90deg)' }} />
            </button>
            {[...Array(Math.min(5, pages))].map((_, i) => {
              const p = Math.max(1, page - 2) + i
              if (p > pages) return null
              return (
                <button key={p} className={`pagination-btn ${p === page ? 'active' : ''}`} onClick={() => onPageChange?.(p)}>
                  {p}
                </button>
              )
            })}
            <button className="pagination-btn" onClick={() => onPageChange?.(page + 1)} disabled={page >= pages}>
              <ChevronDown size={13} style={{ transform: 'rotate(-90deg)' }} />
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
