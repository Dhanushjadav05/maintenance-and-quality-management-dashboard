import React, { useState } from 'react'
import { Cpu, AlertTriangle, DollarSign, Activity } from 'lucide-react'
import { useEquipment, useTableData } from '../hooks/useDashboardData'
import BarChart from '../components/charts/BarChart'
import LineChart from '../components/charts/LineChart'
import DrilldownTable from '../components/tables/DrilldownTable'
import HealthScoreCard from '../components/kpi/HealthScoreCard'

export default function EquipmentPage() {
  const { data, isLoading, error } = useEquipment()
  const [selected, setSelected] = useState(null)
  const [tablePage, setTablePage] = useState(1)
  const [tableSearch, setTableSearch] = useState('')

  const { data: tableData, isLoading: tableLoading } = useTableData({
    page: tablePage, limit: 20,
    search: tableSearch || undefined,
    equipment: selected || undefined
  })

  const stats   = data?.equipmentStats || []
  const top10   = stats.slice(0, 10)

  const costData  = top10.map(e => ({ name: e.equipmentName.replace('Machine ', ''), totalCost: e.totalCost, avgCost: e.avgCost }))
  const riskData  = top10.map(e => ({ name: e.equipmentName.replace('Machine ', ''), overdue: e.overdue, completed: e.completed }))

  if (error) return <div className="error-state"><AlertTriangle size={24} /> Failed to load equipment data</div>

  return (
    <div>
      {/* Summary Cards */}
      <div className="dashboard-grid-4">
        {[
          { label: 'Total Equipment', value: stats.length, icon: Cpu, color: '#4facfe' },
          { label: 'High Cost Equipment', value: top10[0]?.equipmentName || '—', icon: DollarSign, color: '#fee140', small: true },
          { label: 'Most Overdue', value: [...stats].sort((a,b) => b.overdue - a.overdue)[0]?.equipmentName || '—', icon: AlertTriangle, color: '#f5576c', small: true },
          { label: 'Avg Cost/Equipment', value: stats.length ? `$${Math.round(stats.reduce((s,e) => s+e.avgCost, 0)/stats.length).toLocaleString()}` : '—', icon: Activity, color: '#38ef7d' }
        ].map((card, i) => (
          <div key={i} className="glass-card" style={{ padding: 20 }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 }}>
              <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.08em' }}>{card.label}</span>
              <card.icon size={16} color={card.color} />
            </div>
            <div style={{ fontSize: card.small ? '1rem' : '1.8rem', fontWeight: 700, color: card.color }}>
              {isLoading ? <div className="skeleton" style={{ height: 28, width: 80 }} /> : (card.value || '—')}
            </div>
          </div>
        ))}
      </div>

      {/* Equipment Health Scores */}
      <div className="glass-card" style={{ padding: 20, marginBottom: 24 }}>
        <div style={{ marginBottom: 16 }}>
          <h3 style={{ fontSize: '1.1rem', fontWeight: 600, color: 'var(--text-primary)', marginBottom: 4 }}>
            Equipment Health Monitoring
          </h3>
          <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
            Real-time health scores and performance metrics for critical equipment
          </p>
        </div>
        <style dangerouslySetInnerHTML={{ __html: `
          .health-slider::-webkit-scrollbar {
            height: 8px;
          }
          .health-slider::-webkit-scrollbar-track {
            background: rgba(255,255,255,0.02);
            border-radius: 4px;
          }
          .health-slider::-webkit-scrollbar-thumb {
            background: rgba(79,172,254,0.3);
            border-radius: 4px;
          }
          .health-slider::-webkit-scrollbar-thumb:hover {
            background: rgba(79,172,254,0.5);
          }
        `}} />
        <div className="health-slider" style={{ 
          display: 'flex', gap: 20, overflowX: 'auto', paddingBottom: 16, 
          scrollSnapType: 'x mandatory', width: '100%' 
        }}>
          <div style={{ minWidth: 380, flex: '0 0 auto', scrollSnapAlign: 'start' }}>
            <HealthScoreCard equipmentId="L-001" equipmentName="Machine L-001" initialScore={85} />
          </div>
          <div style={{ minWidth: 380, flex: '0 0 auto', scrollSnapAlign: 'start' }}>
            <HealthScoreCard equipmentId="H-007" equipmentName="Machine H-007" initialScore={72} />
          </div>
          <div style={{ minWidth: 380, flex: '0 0 auto', scrollSnapAlign: 'start' }}>
            <HealthScoreCard equipmentId="M-012" equipmentName="Machine M-012" initialScore={91} />
          </div>
          <div style={{ minWidth: 380, flex: '0 0 auto', scrollSnapAlign: 'start' }}>
            <HealthScoreCard equipmentId="C-003" equipmentName="Machine C-003" initialScore={58} />
          </div>
        </div>
      </div>

      {/* Charts */}
      <div className="charts-grid" style={{ gridTemplateColumns: '1fr 1fr' }}>
        <div className="chart-card">
          <div className="chart-header">
            <div>
              <div className="chart-title">Total Cost by Equipment (Top 10)</div>
              <div className="chart-subtitle">Click a bar to drill down</div>
            </div>
          </div>
          <BarChart
            data={costData} xKey="name" isLoading={isLoading}
            bars={[
              { key: 'totalCost', label: 'Total Cost', color: '#7c93ff' },
              { key: 'avgCost',   label: 'Avg Cost',   color: '#fee140', yAxisId: 'right' }
            ]}
          />
        </div>

        <div className="chart-card">
          <div className="chart-header">
            <div>
              <div className="chart-title">Overdue vs Completed (Top 10)</div>
              <div className="chart-subtitle">Status breakdown per machine</div>
            </div>
          </div>
          <BarChart
            data={riskData} xKey="name" isLoading={isLoading}
            stacked={false}
            bars={[
              { key: 'completed', label: 'Completed', color: '#38ef7d' },
              { key: 'overdue',   label: 'Overdue',   color: '#f5576c' }
            ]}
          />
        </div>
      </div>

      {/* Equipment Stats Table */}
      <div className="glass-card" style={{ padding: 0, overflow: 'hidden', marginBottom: 20 }}>
        <div style={{ padding: '16px 20px', borderBottom: '1px solid var(--border-glass)', fontWeight: 600, fontSize: '0.88rem' }}>
          Equipment Performance Summary
        </div>
        <div className="data-table-wrapper" style={{ border: 'none', borderRadius: 0 }}>
          {isLoading ? (
            <div style={{ padding: 24 }}>{[...Array(5)].map((_, i) => <div key={i} className="skeleton" style={{ height: 40, marginBottom: 6 }} />)}</div>
          ) : (
            <table className="data-table">
              <thead>
                <tr>
                  <th>Equipment</th><th>Type</th><th>Total</th>
                  <th>Completed</th><th>Overdue</th><th>Completed %</th>
                  <th>Total Cost</th><th>Avg Tool Wear</th><th>Avg Prob</th>
                </tr>
              </thead>
              <tbody>
                {stats.slice(0, 20).map((eq, i) => (
                  <tr key={i} style={{ cursor: 'pointer' }} onClick={() => setSelected(eq.equipmentName)}>
                    <td style={{ fontWeight: 500 }}>{eq.equipmentName}</td>
                    <td><span style={{ padding: '2px 8px', borderRadius: 4, background: 'var(--bg-glass)', fontSize: '0.72rem' }}>{eq.equipmentType}</span></td>
                    <td>{eq.totalCount}</td>
                    <td style={{ color: '#38ef7d' }}>{eq.completed}</td>
                    <td style={{ color: '#f5576c' }}>{eq.overdue}</td>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        <div className="progress-bar-wrapper" style={{ width: 60 }}>
                          <div className="progress-bar-fill" style={{ width: `${eq.completedPct}%`, background: 'linear-gradient(90deg,#11998e,#38ef7d)' }} />
                        </div>
                        <span style={{ fontSize: '0.75rem' }}>{eq.completedPct}%</span>
                      </div>
                    </td>
                    <td style={{ fontWeight: 600 }}>${eq.totalCost?.toLocaleString()}</td>
                    <td style={{ color: 'var(--text-secondary)' }}>{eq.avgToolWear}</td>
                    <td>
                      <span className={`badge ${eq.avgFailureProb > 0.6 ? 'badge-high' : eq.avgFailureProb > 0.3 ? 'badge-medium' : 'badge-low'}`}>
                        {(eq.avgFailureProb * 100).toFixed(0)}%
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {/* Drill-down table */}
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
