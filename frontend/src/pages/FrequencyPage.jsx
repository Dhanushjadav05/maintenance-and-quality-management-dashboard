import React, { useState } from 'react'
import { useSummary, useTableData } from '../hooks/useDashboardData'
import BarChart from '../components/charts/BarChart'
import LineChart from '../components/charts/LineChart'
import PieChart from '../components/charts/PieChart'
import DrilldownTable from '../components/tables/DrilldownTable'

const FREQ_COLORS = {
  Daily: '#7c93ff', Weekly: '#4facfe', Monthly: '#38ef7d',
  Quarterly: '#fee140', Yearly: '#f093fb'
}

export default function FrequencyPage() {
  const { data: summary, isLoading } = useSummary()
  const [tablePage, setTablePage] = useState(1)
  const [tableSearch, setTableSearch] = useState('')

  const { data: tableData, isLoading: tableLoading } = useTableData({
    page: tablePage, limit: 20,
    search: tableSearch || undefined
  })

  const freqData = summary?.frequencyBreakdown || []
  const monthly  = summary?.monthlyTrend || []

  const costByFreq = freqData.map(f => ({
    frequency: f.frequency,
    totalCost: f.totalCost,
    count: f.count
  }))

  const pieCost = freqData.map(f => ({ name: f.frequency, value: f.totalCost }))

  return (
    <div>
      {/* Frequency Summary Cards */}
      <div className="dashboard-grid-5">
        {freqData.map((f, i) => {
          const color = FREQ_COLORS[f.frequency] || '#7c93ff'
          const completedPct = f.count ? Math.round((f.completed / f.count) * 100) : 0
          return (
            <div key={i} className="glass-card" style={{ padding: 18, borderTop: `2px solid ${color}` }}>
              <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 8 }}>
                {f.frequency}
              </div>
              <div style={{ fontSize: '1.6rem', fontWeight: 800, color, marginBottom: 6 }}>{f.count}</div>
              <div style={{ fontSize: '0.72rem', color: 'var(--text-secondary)', marginBottom: 2 }}>
                ✓ {f.completed} completed
              </div>
              <div style={{ fontSize: '0.72rem', color: '#f5576c' }}>
                ⚠ {f.overdue} overdue
              </div>
              <div className="progress-bar-wrapper" style={{ marginTop: 8 }}>
                <div className="progress-bar-fill" style={{ width: `${completedPct}%`, background: color }} />
              </div>
              <div style={{ fontSize: '0.68rem', color: 'var(--text-muted)', marginTop: 4 }}>{completedPct}% done</div>
            </div>
          )
        })}
      </div>

      {/* Charts */}
      <div className="charts-grid" style={{ gridTemplateColumns: '2fr 1fr' }}>
        <div className="chart-card">
          <div className="chart-header">
            <div className="chart-title">Status by Frequency</div>
          </div>
          <BarChart
            data={freqData} xKey="frequency" isLoading={isLoading}
            bars={[
              { key: 'completed', label: 'Completed', color: '#38ef7d' },
              { key: 'scheduled', label: 'Scheduled', color: '#4facfe' },
              { key: 'overdue',   label: 'Overdue',   color: '#f5576c' }
            ]}
          />
        </div>

        <div className="chart-card">
          <div className="chart-header">
            <div className="chart-title">Cost by Frequency</div>
          </div>
          <PieChart data={pieCost} isLoading={isLoading} nameKey="name" valueKey="value" />
        </div>
      </div>

      <div className="chart-card" style={{ marginBottom: 24 }}>
        <div className="chart-header">
          <div className="chart-title">Monthly Maintenance Count Trend</div>
          <div className="chart-subtitle">Last 12 months</div>
        </div>
        <LineChart
          data={monthly} xKey="month" isLoading={isLoading}
          area={true}
          lines={[
            { key: 'count',     name: 'Total Count', color: '#7c93ff' },
            { key: 'completed', name: 'Completed',   color: '#38ef7d' },
            { key: 'overdue',   name: 'Overdue',     color: '#f5576c' }
          ]}
        />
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
