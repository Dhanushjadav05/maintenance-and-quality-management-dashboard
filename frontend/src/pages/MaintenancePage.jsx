import React, { useState } from 'react'
import { useSummary, useTableData } from '../hooks/useDashboardData'
import BarChart from '../components/charts/BarChart'
import PieChart from '../components/charts/PieChart'
import DrilldownTable from '../components/tables/DrilldownTable'
import MaintenanceCalendar from '../components/calendar/MaintenanceCalendar'
import { Wrench, AlertTriangle, CheckCircle, DollarSign } from 'lucide-react'

export default function MaintenancePage() {
  const { data: summary, isLoading } = useSummary()
  const [tablePage, setTablePage] = useState(1)
  const [tableSearch, setTableSearch] = useState('')

  const { data: tableData, isLoading: tableLoading } = useTableData({
    page: tablePage, limit: 20,
    search: tableSearch || undefined
  })

  const typeData = summary?.maintenanceTypes || []

  const TYPE_DESCRIPTIONS = {
    TWF: 'Tool Wear Failure',
    HDF: 'Heat Dissipation Failure',
    PWF: 'Power Failure',
    OSF: 'Overstrain Failure',
    RNF: 'Random Failure',
    Routine: 'Routine Maintenance'
  }

  const costPieData = typeData.map(t => ({ name: t.type, value: t.totalCost }))
  const overdueBarData = typeData.map(t => ({
    type: t.type,
    overdue: t.overdue,
    completed: t.completed,
    overduePct: t.overduePct
  }))

  return (
    <div>
      {/* Maintenance Calendar */}
      <MaintenanceCalendar />

      {/* Type Cards */}
      <div className="dashboard-grid-3">
        {typeData.slice(0, 6).map((type, i) => (
          <div key={i} className="glass-card" style={{ padding: 16 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 10 }}>
              <div style={{ width: 8, height: 8, borderRadius: '50%', background: type.overduePct > 20 ? '#f5576c' : '#38ef7d' }} />
              <span style={{ fontWeight: 600, fontSize: '0.85rem' }}>{type.type}</span>
              <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)', marginLeft: 4 }}>
                {TYPE_DESCRIPTIONS[type.type] || ''}
              </span>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
              <div>
                <div style={{ fontSize: '0.65rem', color: 'var(--text-muted)', textTransform: 'uppercase' }}>Total</div>
                <div style={{ fontWeight: 700, fontSize: '1.2rem', color: 'var(--text-primary)' }}>{type.count}</div>
              </div>
              <div>
                <div style={{ fontSize: '0.65rem', color: 'var(--text-muted)', textTransform: 'uppercase' }}>Cost</div>
                <div style={{ fontWeight: 700, fontSize: '1.1rem', color: '#fee140' }}>${(type.totalCost/1000).toFixed(1)}k</div>
              </div>
              <div>
                <div style={{ fontSize: '0.65rem', color: 'var(--text-muted)', textTransform: 'uppercase' }}>Overdue</div>
                <div style={{ fontWeight: 700, color: '#f5576c' }}>{type.overduePct}%</div>
              </div>
              <div>
                <div style={{ fontSize: '0.65rem', color: 'var(--text-muted)', textTransform: 'uppercase' }}>Done</div>
                <div style={{ fontWeight: 700, color: '#38ef7d' }}>{type.completed}</div>
              </div>
            </div>
            <div className="progress-bar-wrapper" style={{ marginTop: 10 }}>
              <div className="progress-bar-fill" style={{
                width: `${100 - type.overduePct}%`,
                background: type.overduePct > 20 ? 'linear-gradient(90deg,#f5576c,#fee140)' : 'linear-gradient(90deg,#11998e,#38ef7d)'
              }} />
            </div>
          </div>
        ))}
      </div>

      {/* Charts */}
      <div className="charts-grid" style={{ gridTemplateColumns: '1fr 1fr' }}>
        <div className="chart-card">
          <div className="chart-header">
            <div className="chart-title">Task Status by Maintenance Type</div>
            <div className="chart-subtitle">Risk exposure per category</div>
          </div>
          <BarChart
            data={overdueBarData} xKey="type" isLoading={isLoading}
            stacked={false}
            bars={[
              { key: 'completed', label: 'Completed', color: '#38ef7d' },
              { key: 'overdue',   label: 'Overdue',   color: '#f5576c' }
            ]}
          />
        </div>

        <div className="chart-card">
          <div className="chart-header">
            <div className="chart-title">Cost Distribution by Type</div>
          </div>
          <PieChart data={costPieData} isLoading={isLoading} nameKey="name" valueKey="value" />
        </div>
      </div>

      <DrilldownTable
        data={tableData?.data || []}
        total={tableData?.pagination?.total || 0}
        page={tablePage}
        pages={tableData?.pagination?.pages || 1}
        onPageChange={setTablePage}
        onSearch={q => { setTableSearch(q); setTablePage(1) }}
        isLoading={tableLoading}
      />
    </div>
  )
}
