import React, { useState, useEffect } from 'react'
import { AlertTriangle, TrendingUp, Zap, Award } from 'lucide-react'
import { useSummary, useTableData } from '../hooks/useDashboardData'
import useDashboardStore from '../store/dashboardStore'
import KPICards from '../components/kpi/KPICards'
import GaugeChart from '../components/charts/GaugeChart'
import BarChart from '../components/charts/BarChart'
import LineChart from '../components/charts/LineChart'
import PieChart from '../components/charts/PieChart'
import DrilldownTable from '../components/tables/DrilldownTable'
import PerformanceMetrics from '../components/charts/PerformanceMetrics'

export default function OverviewPage() {
  const { data: summary, isLoading, error } = useSummary()
  const { drilldown, setDrilldown, clearDrilldown, addNotification } = useDashboardStore()
  const [tablePage, setTablePage] = useState(1)
  const [tableSearch, setTableSearch] = useState('')

  const { data: tableData, isLoading: tableLoading } = useTableData({
    page: tablePage, limit: 20,
    search: tableSearch || undefined
  })

  // Generate overdue notifications on data load
  useEffect(() => {
    if (summary?.kpis?.overdueCount > 0) {
      addNotification({
        type: 'overdue',
        title: `${summary.kpis.overdueCount} Overdue Tasks`,
        message: `${summary.kpis.overduePct}% of maintenance is overdue`
      })
    }
  }, [summary?.kpis?.overdueCount])

  if (error) {
    return (
      <div className="error-state">
        <AlertTriangle size={32} />
        <div>Failed to load dashboard data. Make sure the backend is running on port 5000.</div>
      </div>
    )
  }

  const kpis       = summary?.kpis
  const statusDist  = summary?.statusDistribution || []
  const freqData    = summary?.frequencyBreakdown || []
  const monthly     = summary?.monthlyTrend || []
  const typeData    = summary?.maintenanceTypes || []
  const topOverdue  = summary?.topOverdueEquipment || []

  const overdueByType = typeData.map(t => ({
    type: t.type,
    overduePct: t.overduePct,
    completedPct: 100 - t.overduePct
  }))

  return (
    <div>
      {/* Performance Metrics */}
      <PerformanceMetrics />

      {/* KPI Cards */}
      <KPICards kpis={kpis} isLoading={isLoading} />

      {/* Insights Strip */}
      {!isLoading && summary && (
        <div style={{ display: 'flex', gap: 12, marginBottom: 24, flexWrap: 'wrap' }}>
          {topOverdue.slice(0, 3).map((eq, i) => (
            <div key={i} className="insight-item" style={{ flex: 1, minWidth: 200 }}>
              <div className="insight-icon" style={{ background: 'rgba(245,87,108,0.15)' }}>
                <AlertTriangle size={15} color="#f5576c" />
              </div>
              <div>
                <div style={{ fontSize: '0.78rem', fontWeight: 600 }}>{eq.name}</div>
                <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>
                  {eq.overdueCount} overdue · ${eq.totalCost?.toLocaleString()} cost
                </div>
              </div>
            </div>
          ))}
          <div className="insight-item" style={{ flex: 1, minWidth: 200 }}>
            <div className="insight-icon" style={{ background: 'rgba(56,239,125,0.15)' }}>
              <Award size={15} color="#38ef7d" />
            </div>
            <div>
              <div style={{ fontSize: '0.78rem', fontWeight: 600 }}>Completion Rate</div>
              <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>
                {kpis?.completedPct}% tasks completed on time
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Charts Row 1 */}
      <div className="charts-grid" style={{ gridTemplateColumns: '1fr 2fr 1fr' }}>
        {/* Gauge */}
        <div className="chart-card">
          <div className="chart-header">
            <div>
              <div className="chart-title">Completion Rate</div>
              <div className="chart-subtitle">Overall progress</div>
            </div>
          </div>
          <GaugeChart value={kpis?.completedPct} isLoading={isLoading} color="auto" label="Completed" />
        </div>

        {/* Bar: Completed vs Scheduled by Frequency */}
        <div className="chart-card">
          <div className="chart-header">
            <div>
              <div className="chart-title">Completed vs Scheduled by Frequency</div>
              <div className="chart-subtitle">Maintenance count per category</div>
            </div>
          </div>
          <BarChart
            data={freqData}
            xKey="frequency"
            isLoading={isLoading}
            bars={[
              { key: 'completed', label: 'Completed', color: '#38ef7d' },
              { key: 'scheduled', label: 'Scheduled', color: '#4facfe' },
              { key: 'overdue',   label: 'Overdue',   color: '#f5576c' }
            ]}
          />
        </div>

        {/* Pie: Status Distribution */}
        <div className="chart-card">
          <div className="chart-header">
            <div>
              <div className="chart-title">Maintenance by Status</div>
              <div className="chart-subtitle">Overall distribution</div>
            </div>
          </div>
          <PieChart data={statusDist} isLoading={isLoading} nameKey="name" valueKey="value" />
        </div>
      </div>

      {/* Charts Row 2 */}
      <div className="charts-grid" style={{ gridTemplateColumns: '2fr 1fr' }}>
        {/* Line: Monthly Cost Trend */}
        <div className="chart-card">
          <div className="chart-header">
            <div>
              <div className="chart-title">Total Cost by Month</div>
              <div className="chart-subtitle">Last 12 months maintenance spend</div>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <TrendingUp size={14} color="var(--color-completed)" />
              <span style={{ fontSize: '0.72rem', color: 'var(--color-completed)' }}>
                ${monthly.slice(-1)[0]?.totalCost?.toLocaleString() || 0}
              </span>
            </div>
          </div>
          <LineChart
            data={monthly}
            xKey="month"
            isLoading={isLoading}
            area={true}
            lines={[
              { key: 'totalCost', name: 'Total Cost', color: '#7c93ff' },
              { key: 'count',     name: 'Count',      color: '#38ef7d', yAxisId: 'right' }
            ]}
          />
        </div>

        {/* Bar: Overdue % by Type */}
        <div className="chart-card">
          <div className="chart-header">
            <div>
              <div className="chart-title">Overdue % by Type</div>
              <div className="chart-subtitle">Risk by maintenance category</div>
            </div>
          </div>
          <BarChart
            data={overdueByType}
            xKey="type"
            isLoading={isLoading}
            stacked={true}
            bars={[
              { key: 'completedPct', label: 'Completed %', color: '#38ef7d' },
              { key: 'overduePct',   label: 'Overdue %',   color: '#f5576c' }
            ]}
          />
        </div>
      </div>

      {/* Drill-down Table */}
      <DrilldownTable
        data={tableData?.data || []}
        total={tableData?.pagination?.total || 0}
        page={tablePage}
        pages={tableData?.pagination?.pages || 1}
        onPageChange={setTablePage}
        onSearch={(q) => { setTableSearch(q); setTablePage(1) }}
        isLoading={tableLoading}
      />
    </div>
  )
}
