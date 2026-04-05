import React, { useState } from 'react'
import { useTechnicians, useTableData } from '../hooks/useDashboardData'
import BarChart from '../components/charts/BarChart'
import DrilldownTable from '../components/tables/DrilldownTable'
import { Users, Award, AlertTriangle, TrendingUp } from 'lucide-react'

export default function TechnicianPage() {
  const { data, isLoading } = useTechnicians()
  const [selected, setSelected] = useState(null)
  const [tablePage, setTablePage] = useState(1)
  const [tableSearch, setTableSearch] = useState('')

  const { data: tableData, isLoading: tableLoading } = useTableData({
    page: tablePage, limit: 20,
    search: tableSearch || undefined,
    technician: selected || undefined
  })

  const stats = data?.technicianStats || []
  const sorted = [...stats].sort((a, b) => b.completionRate - a.completionRate)

  const topPerformer = sorted[0]
  const mostActive   = [...stats].sort((a,b) => b.totalCount - a.totalCount)[0]
  const mostOverdue  = [...stats].sort((a,b) => b.overdue - a.overdue)[0]

  return (
    <div>
      {/* Top Summary */}
      <div className="dashboard-grid-4">
        {[
          { label: 'Total Technicians', value: stats.length, icon: Users, color: '#4facfe' },
          { label: 'Top Performer', value: topPerformer?.technician?.split(' ')[0] || '—', icon: Award, color: '#38ef7d', sub: `${topPerformer?.completionRate}% completion` },
          { label: 'Most Active', value: mostActive?.technician?.split(' ')[0] || '—', icon: TrendingUp, color: '#7c93ff', sub: `${mostActive?.totalCount} tasks` },
          { label: 'Most Overdue', value: mostOverdue?.technician?.split(' ')[0] || '—', icon: AlertTriangle, color: '#f5576c', sub: `${mostOverdue?.overdue} overdue` }
        ].map((card, i) => (
          <div key={i} className="glass-card" style={{ padding: 20 }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 }}>
              <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)', textTransform: 'uppercase' }}>{card.label}</span>
              <card.icon size={16} color={card.color} />
            </div>
            <div style={{ fontSize: '1.5rem', fontWeight: 700, color: card.color }}>
              {isLoading ? <div className="skeleton" style={{ height: 28, width: 80 }} /> : card.value}
            </div>
            {card.sub && <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', marginTop: 4 }}>{card.sub}</div>}
          </div>
        ))}
      </div>

      {/* Charts */}
      <div className="charts-grid" style={{ gridTemplateColumns: '1fr 1fr' }}>
        <div className="chart-card">
          <div className="chart-header">
            <div className="chart-title">Task Count by Technician</div>
          </div>
          <BarChart
            data={stats.map(t => ({
              name: t.technician.split(' ')[0],
              completed: t.completed,
              overdue: t.overdue,
              scheduled: t.scheduled
            }))}
            xKey="name" isLoading={isLoading}
            bars={[
              { key: 'completed', label: 'Completed', color: '#38ef7d' },
              { key: 'scheduled', label: 'Scheduled', color: '#4facfe' },
              { key: 'overdue',   label: 'Overdue',   color: '#f5576c' }
            ]}
          />
        </div>

        <div className="chart-card">
          <div className="chart-header">
            <div className="chart-title">Completion Rate by Technician</div>
          </div>
          <BarChart
            data={stats.map(t => ({ name: t.technician.split(' ')[0], completionRate: t.completionRate, overdueRate: t.overdueRate }))}
            xKey="name" isLoading={isLoading}
            bars={[
              { key: 'completionRate', label: 'Completion %', color: '#38ef7d' },
              { key: 'overdueRate',    label: 'Overdue %',    color: '#f5576c' }
            ]}
          />
        </div>
      </div>

      {/* Technician Table */}
      <div className="glass-card" style={{ padding: 0, overflow: 'hidden', marginBottom: 20 }}>
        <div style={{ padding: '16px 20px', borderBottom: '1px solid var(--border-glass)', fontWeight: 600, fontSize: '0.88rem' }}>
          Technician Performance Summary
          <span style={{ color: 'var(--text-muted)', fontWeight: 400, fontSize: '0.75rem', marginLeft: 8 }}>Click row to filter records</span>
        </div>
        <div className="data-table-wrapper" style={{ border: 'none', borderRadius: 0 }}>
          {isLoading ? (
            <div style={{ padding: 24 }}>{[...Array(5)].map((_, i) => <div key={i} className="skeleton" style={{ height: 44, marginBottom: 6 }} />)}</div>
          ) : (
            <table className="data-table">
              <thead>
                <tr>
                  <th>Technician</th><th>Total Tasks</th><th>Completed</th>
                  <th>Overdue</th><th>Completion Rate</th><th>Total Cost</th>
                  <th>Equipment Covered</th>
                </tr>
              </thead>
              <tbody>
                {sorted.map((tech, i) => (
                  <tr key={i} style={{ cursor: 'pointer', background: selected === tech.technician ? 'rgba(124,147,255,0.05)' : '' }}
                    onClick={() => setSelected(s => s === tech.technician ? null : tech.technician)}>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                        <div style={{
                          width: 30, height: 30, borderRadius: '50%',
                          background: `hsl(${i * 45}, 70%, 50%)`,
                          display: 'flex', alignItems: 'center', justifyContent: 'center',
                          fontSize: '0.7rem', fontWeight: 700, color: 'white'
                        }}>
                          {tech.technician.split(' ').map(n => n[0]).join('')}
                        </div>
                        <span style={{ fontWeight: 500 }}>{tech.technician}</span>
                        {i === 0 && <span className="badge badge-completed" style={{ fontSize: '0.6rem' }}>★ Top</span>}
                      </div>
                    </td>
                    <td>{tech.totalCount}</td>
                    <td style={{ color: '#38ef7d', fontWeight: 600 }}>{tech.completed}</td>
                    <td style={{ color: '#f5576c', fontWeight: 600 }}>{tech.overdue}</td>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        <div className="progress-bar-wrapper" style={{ width: 80 }}>
                          <div className="progress-bar-fill" style={{
                            width: `${tech.completionRate}%`,
                            background: tech.completionRate > 70 ? 'linear-gradient(90deg,#11998e,#38ef7d)' : 'linear-gradient(90deg,#f093fb,#f5576c)'
                          }} />
                        </div>
                        <span style={{ fontSize: '0.78rem', fontWeight: 600 }}>{tech.completionRate}%</span>
                      </div>
                    </td>
                    <td style={{ fontWeight: 600 }}>${tech.totalCost?.toLocaleString()}</td>
                    <td style={{ color: 'var(--text-secondary)' }}>{tech.uniqueEquipmentCount} machines</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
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
        title={selected ? `Records: ${selected}` : undefined}
      />
    </div>
  )
}
