import React, { useMemo, useState } from 'react'
import EChart from '../components/charts/EChart'

function statusBadgeVariant(kind) {
  if (kind === 'good') return 'badge-low'
  if (kind === 'fair') return 'badge-medium'
  return 'badge-high'
}

function StatusBadge({ kind, children }) {
  return <span className={`badge ${statusBadgeVariant(kind)}`}>{children}</span>
}

export default function QualityPage() {
  const [analysisTab, setAnalysisTab] = useState('technician')

  const kpis = useMemo(() => ([
    { title: 'Total Defects', value: 124, deltaPct: 8.2, rising: true },
    { title: 'Defect Rate %', value: 2.7, target: '< 3%', status: 'good' },
    { title: 'COPQ ($)', value: 48650, note: '1.8% of revenue' },
    { title: 'First Pass Yield %', value: 96.1, target: '> 95%', status: 'good' },
    { title: 'Internal PPM', value: 42, target: '< 50', status: 'good' },
    { title: 'Supplier PPM', value: 245, target: '< 25', status: 'poor', critical: true }
  ]), [])

  const paretoOption = useMemo(() => {
    const processes = ['Welding', 'Assembly', 'Painting', 'Machining', 'Stamping', 'Inspection']
    const counts = [42, 28, 22, 18, 10, 4]
    const total = counts.reduce((a, b) => a + b, 0)

    let running = 0
    const cumulative = counts.map(v => {
      running += v
      return +(running / total * 100).toFixed(1)
    })

    const barColors = counts.map(v => (v >= 30 ? '#ef4444' : v >= 15 ? '#f59e0b' : '#10b981'))

    return {
      grid: { left: 40, right: 50, top: 30, bottom: 40 },
      tooltip: { trigger: 'axis' },
      xAxis: {
        type: 'category',
        data: processes,
        axisLabel: { color: 'rgba(148,163,184,0.9)', fontSize: 11 },
        axisLine: { lineStyle: { color: 'rgba(255,255,255,0.06)' } }
      },
      yAxis: [
        {
          type: 'value',
          name: 'Defects',
          axisLabel: { color: 'rgba(148,163,184,0.9)', fontSize: 11 },
          splitLine: { lineStyle: { color: 'rgba(255,255,255,0.04)' } }
        },
        {
          type: 'value',
          name: 'Cumulative %',
          min: 0,
          max: 100,
          axisLabel: { formatter: '{value}%', color: 'rgba(148,163,184,0.9)', fontSize: 11 },
          splitLine: { show: false }
        }
      ],
      series: [
        {
          name: 'Defects',
          type: 'bar',
          data: counts.map((v, i) => ({ value: v, itemStyle: { color: barColors[i] } })),
          barWidth: 22,
          emphasis: { focus: 'series' }
        },
        {
          name: 'Cumulative',
          type: 'line',
          yAxisIndex: 1,
          data: cumulative,
          smooth: true,
          symbol: 'circle',
          symbolSize: 7,
          lineStyle: { color: '#60a5fa', width: 2 },
          itemStyle: { color: '#60a5fa' }
        }
      ]
    }
  }, [])

  const heatmapOption = useMemo(() => {
    const y = ['Welding', 'Assembly', 'Painting', 'Machining', 'Stamping', 'Finishing']
    const x = ['Dimensional', 'Surface', 'Assembly', 'Material', 'Paint', 'Functional']

    const data = []
    for (let yi = 0; yi < y.length; yi++) {
      for (let xi = 0; xi < x.length; xi++) {
        const v = Math.round(Math.max(0, (Math.sin((yi + 1) * 1.7 + (xi + 1) * 0.8) + 1) * 8 + (yi === 0 && xi === 0 ? 9 : 0)))
        data.push([xi, yi, v])
      }
    }

    return {
      grid: { left: 110, right: 30, top: 20, bottom: 40 },
      tooltip: { position: 'top' },
      xAxis: {
        type: 'category',
        data: x,
        axisLabel: { color: 'rgba(148,163,184,0.9)', fontSize: 11, rotate: 20 },
        axisLine: { lineStyle: { color: 'rgba(255,255,255,0.06)' } }
      },
      yAxis: {
        type: 'category',
        data: y,
        axisLabel: { color: 'rgba(148,163,184,0.9)', fontSize: 11 },
        axisLine: { lineStyle: { color: 'rgba(255,255,255,0.06)' } }
      },
      visualMap: {
        min: 0,
        max: 18,
        calculable: false,
        orient: 'horizontal',
        left: 'center',
        bottom: 0,
        text: ['High', 'Low'],
        textStyle: { color: 'rgba(148,163,184,0.9)' },
        inRange: {
          color: ['#10b981', '#f59e0b', '#ef4444']
        }
      },
      series: [
        {
          name: 'Defects',
          type: 'heatmap',
          data,
          label: { show: true, color: 'rgba(15,23,42,0.8)', fontWeight: 700 },
          itemStyle: { borderColor: 'rgba(255,255,255,0.06)', borderWidth: 1 },
          emphasis: {
            itemStyle: {
              borderColor: 'rgba(255,255,255,0.25)',
              borderWidth: 1
            }
          }
        }
      ]
    }
  }, [])

  const copqDonutOption = useMemo(() => ({
    tooltip: { trigger: 'item' },
    legend: {
      bottom: 0,
      textStyle: { color: 'rgba(148,163,184,0.9)' }
    },
    series: [
      {
        name: 'COPQ',
        type: 'pie',
        radius: ['55%', '78%'],
        avoidLabelOverlap: true,
        itemStyle: { borderRadius: 10, borderColor: 'rgba(10,11,30,0.9)', borderWidth: 2 },
        label: { show: false },
        labelLine: { show: false },
        data: [
          { value: 41, name: 'Scrap', itemStyle: { color: '#ef4444' } },
          { value: 35, name: 'Rework', itemStyle: { color: '#f59e0b' } },
          { value: 19, name: 'Warranty', itemStyle: { color: '#60a5fa' } },
          { value: 5, name: 'Inspection', itemStyle: { color: '#10b981' } }
        ]
      }
    ]
  }), [])

  const copqTrendOption = useMemo(() => {
    const months = ['Nov', 'Dec', 'Jan', 'Feb', 'Mar', 'Apr']
    const values = [52, 49, 44, 46, 41, 39].map(v => v * 1000)
    return {
      grid: { left: 40, right: 18, top: 20, bottom: 30 },
      tooltip: { trigger: 'axis' },
      xAxis: {
        type: 'category',
        data: months,
        axisLabel: { color: 'rgba(148,163,184,0.9)', fontSize: 11 },
        axisLine: { lineStyle: { color: 'rgba(255,255,255,0.06)' } }
      },
      yAxis: {
        type: 'value',
        axisLabel: {
          color: 'rgba(148,163,184,0.9)',
          fontSize: 11,
          formatter: (v) => `$${Math.round(v / 1000)}k`
        },
        splitLine: { lineStyle: { color: 'rgba(255,255,255,0.04)' } }
      },
      series: [
        {
          type: 'line',
          data: values,
          smooth: true,
          showSymbol: false,
          lineStyle: { color: '#f59e0b', width: 2 },
          areaStyle: {
            color: {
              type: 'linear',
              x: 0,
              y: 0,
              x2: 0,
              y2: 1,
              colorStops: [
                { offset: 0, color: 'rgba(245,158,11,0.35)' },
                { offset: 1, color: 'rgba(245,158,11,0.04)' }
              ]
            }
          }
        }
      ]
    }
  }, [])

  const analysis = useMemo(() => {
    const technician = [
      { name: 'A. Singh', units: 860, defects: 14, rate: 1.6 },
      { name: 'R. Kumar', units: 740, defects: 18, rate: 2.4 },
      { name: 'M. Chen', units: 690, defects: 27, rate: 3.9 },
      { name: 'S. Patel', units: 920, defects: 12, rate: 1.3 },
      { name: 'L. Garcia', units: 610, defects: 22, rate: 3.6 }
    ]

    const machine = [
      { id: 'M001', name: 'Press 1', output: 1200, defects: 24, rate: 2.0 },
      { id: 'M002', name: 'CNC 2', output: 980, defects: 31, rate: 3.2 },
      { id: 'M003', name: 'CNC 3', output: 860, defects: 155, rate: 18.0 },
      { id: 'M004', name: 'Paint Booth', output: 760, defects: 26, rate: 3.4 }
    ]

    const material = [
      { material: 'Al 6061', lot: 4800, issues: 12, top: 'Burrs / dimensional variance' },
      { material: 'SS 304', lot: 3200, issues: 19, top: 'Surface scratches' },
      { material: 'ABS Resin', lot: 5400, issues: 9, top: 'Voids / sink marks' },
      { material: 'Paint - Red', lot: 2100, issues: 23, top: 'Orange peel / runs' }
    ]

    const supplier = [
      { supplier: 'S012 - Apex Metals', ppm: 18, otd: 96, score: 92 },
      { supplier: 'S021 - Kinetix Plastics', ppm: 44, otd: 91, score: 84 },
      { supplier: 'S045 - NorthStar Casting', ppm: 245, otd: 78, score: 61 },
      { supplier: 'S060 - Prime Coatings', ppm: 22, otd: 94, score: 89 }
    ]

    return { technician, machine, material, supplier }
  }, [])

  const tabChartOption = useMemo(() => {
    if (analysisTab === 'technician') {
      const names = analysis.technician.map(t => t.name).reverse()
      const rates = analysis.technician.map(t => t.rate).reverse()
      return {
        grid: { left: 70, right: 20, top: 10, bottom: 20 },
        xAxis: { type: 'value', axisLabel: { formatter: '{value}%', color: 'rgba(148,163,184,0.9)', fontSize: 11 }, splitLine: { lineStyle: { color: 'rgba(255,255,255,0.04)' } } },
        yAxis: { type: 'category', data: names, axisLabel: { color: 'rgba(148,163,184,0.9)', fontSize: 11 } },
        series: [{ type: 'bar', data: rates, barWidth: 16, itemStyle: { color: '#60a5fa', borderRadius: [6, 6, 6, 6] } }]
      }
    }

    if (analysisTab === 'machine') {
      const labels = analysis.machine.map(m => m.id)
      const rates = analysis.machine.map(m => m.rate)
      return {
        grid: { left: 45, right: 20, top: 15, bottom: 30 },
        xAxis: { type: 'category', data: labels, axisLabel: { color: 'rgba(148,163,184,0.9)', fontSize: 11 }, axisLine: { lineStyle: { color: 'rgba(255,255,255,0.06)' } } },
        yAxis: { type: 'value', axisLabel: { formatter: '{value}%', color: 'rgba(148,163,184,0.9)', fontSize: 11 }, splitLine: { lineStyle: { color: 'rgba(255,255,255,0.04)' } } },
        series: [
          { type: 'bar', data: rates, barWidth: 22, itemStyle: { color: '#f59e0b', borderRadius: [6, 6, 0, 0] } },
          {
            type: 'line',
            data: new Array(labels.length).fill(3),
            symbol: 'none',
            lineStyle: { type: 'dashed', color: '#10b981', width: 2 },
            tooltip: { show: false }
          }
        ]
      }
    }

    if (analysisTab === 'shift') {
      return {
        tooltip: { trigger: 'item' },
        series: [
          {
            type: 'pie',
            radius: ['55%', '78%'],
            label: { show: false },
            data: [
              { value: 2.1, name: 'Morning', itemStyle: { color: '#10b981' } },
              { value: 3.4, name: 'Afternoon', itemStyle: { color: '#f59e0b' } },
              { value: 4.1, name: 'Night', itemStyle: { color: '#ef4444' } }
            ]
          }
        ]
      }
    }

    if (analysisTab === 'material') {
      const labels = analysis.material.map(m => m.material)
      const vals = analysis.material.map(m => m.issues)
      return {
        grid: { left: 40, right: 20, top: 10, bottom: 70 },
        xAxis: { type: 'category', data: labels, axisLabel: { color: 'rgba(148,163,184,0.9)', fontSize: 11, rotate: 25 } },
        yAxis: { type: 'value', axisLabel: { color: 'rgba(148,163,184,0.9)', fontSize: 11 }, splitLine: { lineStyle: { color: 'rgba(255,255,255,0.04)' } } },
        series: [{ type: 'bar', data: vals, barWidth: 22, itemStyle: { color: '#8b5cf6', borderRadius: [6, 6, 0, 0] } }]
      }
    }

    // supplier
    const labels = analysis.supplier.map(s => s.supplier.split(' - ')[0])
    const vals = analysis.supplier.map(s => s.ppm)
    return {
      grid: { left: 45, right: 20, top: 15, bottom: 40 },
      xAxis: { type: 'category', data: labels, axisLabel: { color: 'rgba(148,163,184,0.9)', fontSize: 11 }, axisLine: { lineStyle: { color: 'rgba(255,255,255,0.06)' } } },
      yAxis: { type: 'value', axisLabel: { color: 'rgba(148,163,184,0.9)', fontSize: 11 }, splitLine: { lineStyle: { color: 'rgba(255,255,255,0.04)' } } },
      series: [
        { type: 'bar', data: vals, barWidth: 22, itemStyle: { color: '#ef4444', borderRadius: [6, 6, 0, 0] } },
        {
          type: 'line',
          data: new Array(labels.length).fill(25),
          symbol: 'none',
          lineStyle: { type: 'dashed', color: '#10b981', width: 2 },
          tooltip: { show: false }
        }
      ]
    }
  }, [analysisTab, analysis])

  const qualityBadge = (value, { good, fair }) => {
    if (value <= good) return <StatusBadge kind="good">Good</StatusBadge>
    if (value <= fair) return <StatusBadge kind="fair">Fair</StatusBadge>
    return <StatusBadge kind="poor">Critical</StatusBadge>
  }

  return (
    <div className="animate-fadeIn">
      {/* Critical alert banner */}
      <div
        className="glass-card"
        style={{
          padding: 14,
          marginBottom: 18,
          background: 'linear-gradient(135deg, rgba(239,68,68,0.22), rgba(244,63,94,0.14))',
          border: '1px solid rgba(239,68,68,0.25)'
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, justifyContent: 'space-between' }}>
          <div style={{ fontWeight: 700, color: 'var(--text-primary)' }}>
            Critical Quality Alerts: <span style={{ fontWeight: 600, color: 'rgba(241,245,249,0.9)' }}>Machine M003 showing 18% defect rate | Supplier S045 PPM at 245</span>
          </div>
          <a href="#" style={{ color: '#ffd1d8', fontWeight: 700, textDecoration: 'none' }}>View Details</a>
        </div>
      </div>

      {/* KPI summary cards */}
      <div className="dashboard-grid-3" style={{ marginBottom: 20 }}>
        {kpis.map((k, idx) => {
          const isSupplier = k.title === 'Supplier PPM'
          return (
            <div key={idx} className="glass-card" style={{ padding: 16, position: 'relative', overflow: 'hidden' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, marginBottom: 10 }}>
                <div style={{ fontWeight: 700, fontSize: '0.85rem' }}>{k.title}</div>
                {k.status && <StatusBadge kind={k.status}>{k.status === 'good' ? 'On Target' : k.status === 'fair' ? 'Near' : 'Critical'}</StatusBadge>}
              </div>

              <div style={{ display: 'flex', alignItems: 'baseline', gap: 10 }}>
                <div style={{ fontWeight: 800, fontSize: '1.6rem', color: 'var(--text-primary)' }}>
                  {k.title.includes('COPQ') ? `$${k.value.toLocaleString()}` : k.value}{k.title.includes('%') ? '%' : ''}
                </div>
                {typeof k.deltaPct === 'number' && (
                  <span
                    className="badge"
                    style={{
                      background: k.rising ? 'rgba(245,87,108,0.2)' : 'rgba(56,239,125,0.15)',
                      color: k.rising ? '#f5576c' : '#38ef7d'
                    }}
                  >
                    {k.rising ? '+' : ''}{k.deltaPct}% vs yesterday
                  </span>
                )}
              </div>

              <div style={{ marginTop: 8, display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                {k.target && (
                  <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
                    Target: <span style={{ color: 'var(--text-primary)', fontWeight: 700 }}>{k.target}</span>
                  </span>
                )}
                {k.note && (
                  <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>{k.note}</span>
                )}
                {isSupplier && k.critical && (
                  <span className="badge badge-high">Exceeded Target</span>
                )}
              </div>
            </div>
          )
        })}
      </div>

      {/* Charts */}
      <div className="charts-grid" style={{ gridTemplateColumns: '1fr 1fr' }}>
        <div className="chart-card">
          <div className="chart-header">
            <div>
              <div className="chart-title">Defects by Process — Pareto</div>
              <div className="chart-subtitle">Defect counts + cumulative contribution</div>
            </div>
          </div>
          <EChart option={paretoOption} style={{ height: 300 }} />
        </div>

        <div className="chart-card">
          <div className="chart-header">
            <div>
              <div className="chart-title">Defect Heatmap — Process × Defect Type</div>
              <div className="chart-subtitle">Green (low) → Yellow (medium) → Red (high)</div>
            </div>
          </div>
          <EChart option={heatmapOption} style={{ height: 300 }} />
        </div>
      </div>

      {/* COPQ Panel */}
      <div className="dashboard-grid-2-1" style={{ marginTop: 20 }}>
        <div className="chart-card">
          <div className="chart-header">
            <div>
              <div className="chart-title">Cost of Poor Quality (COPQ)</div>
              <div className="chart-subtitle">Breakdown by category</div>
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, alignItems: 'center' }}>
            <EChart option={copqDonutOption} style={{ height: 280 }} />

            <div style={{ display: 'grid', gap: 10 }}>
              {[
                { name: 'Scrap', pct: 41, color: '#ef4444', value: 19900 },
                { name: 'Rework', pct: 35, color: '#f59e0b', value: 17030 },
                { name: 'Warranty', pct: 19, color: '#60a5fa', value: 9240 },
                { name: 'Inspection', pct: 5, color: '#10b981', value: 2480 }
              ].map((c) => (
                <div key={c.name} className="glass-card" style={{ padding: 12 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10, justifyContent: 'space-between' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                      <span style={{ width: 10, height: 10, borderRadius: 3, background: c.color }} />
                      <div style={{ fontWeight: 700 }}>{c.name}</div>
                      <span className="badge" style={{ background: 'rgba(255,255,255,0.06)', color: 'var(--text-secondary)' }}>{c.pct}%</span>
                    </div>
                    <div style={{ fontWeight: 800, color: 'var(--text-primary)' }}>${c.value.toLocaleString()}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="chart-card">
          <div className="chart-header">
            <div>
              <div className="chart-title">COPQ Trend (6 months)</div>
              <div className="chart-subtitle">Area-line trend</div>
            </div>
          </div>
          <EChart option={copqTrendOption} style={{ height: 280 }} />
        </div>
      </div>

      {/* Multi-dimensional analysis */}
      <div className="chart-card" style={{ marginTop: 20 }}>
        <div className="chart-header" style={{ justifyContent: 'space-between', gap: 12, flexWrap: 'wrap' }}>
          <div>
            <div className="chart-title">Multi-Dimensional Analysis</div>
            <div className="chart-subtitle">Drill into sources of defects</div>
          </div>

          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
            {[
              { id: 'technician', label: 'By Technician' },
              { id: 'machine', label: 'By Machine' },
              { id: 'shift', label: 'By Shift' },
              { id: 'material', label: 'By Material' },
              { id: 'supplier', label: 'By Supplier' }
            ].map(t => (
              <button
                key={t.id}
                className={`tab-btn ${analysisTab === t.id ? 'active' : ''}`}
                onClick={() => setAnalysisTab(t.id)}
                style={{ borderBottomColor: analysisTab === t.id ? 'var(--text-accent)' : 'transparent' }}
              >
                {t.label}
              </button>
            ))}
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
          <div>
            <EChart option={tabChartOption} style={{ height: 260 }} />

            {analysisTab === 'shift' && (
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 10, marginTop: 12 }}>
                {[
                  { name: 'Morning', time: '06:00–14:00', rate: 2.1, units: 980, defects: 21, kind: 'good' },
                  { name: 'Afternoon', time: '14:00–22:00', rate: 3.4, units: 870, defects: 30, kind: 'fair' },
                  { name: 'Night', time: '22:00–06:00', rate: 4.1, units: 720, defects: 30, kind: 'poor' }
                ].map(s => (
                  <div key={s.name} className="glass-card" style={{ padding: 12 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                      <div>
                        <div style={{ fontWeight: 800 }}>{s.name}</div>
                        <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>{s.time}</div>
                      </div>
                      <StatusBadge kind={s.kind}>{s.kind === 'good' ? 'Good' : s.kind === 'fair' ? 'Fair' : 'Poor'}</StatusBadge>
                    </div>
                    <div style={{ marginTop: 10, display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
                      <div>
                        <div style={{ fontSize: '0.65rem', color: 'var(--text-muted)', textTransform: 'uppercase' }}>Defect Rate</div>
                        <div style={{ fontWeight: 800, color: 'var(--text-primary)' }}>{s.rate}%</div>
                      </div>
                      <div>
                        <div style={{ fontSize: '0.65rem', color: 'var(--text-muted)', textTransform: 'uppercase' }}>Units</div>
                        <div style={{ fontWeight: 800, color: 'var(--text-primary)' }}>{s.units}</div>
                      </div>
                      <div>
                        <div style={{ fontSize: '0.65rem', color: 'var(--text-muted)', textTransform: 'uppercase' }}>Defects</div>
                        <div style={{ fontWeight: 800, color: 'var(--text-primary)' }}>{s.defects}</div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div>
            {/* Table */}
            <div className="data-table-wrapper" style={{ borderRadius: 'var(--radius-lg)' }}>
              {analysisTab === 'technician' && (
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Technician</th>
                      <th>Units Inspected</th>
                      <th>Defects</th>
                      <th>Rate %</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {analysis.technician.map(t => (
                      <tr key={t.name}>
                        <td style={{ fontWeight: 700 }}>{t.name}</td>
                        <td>{t.units}</td>
                        <td>{t.defects}</td>
                        <td>{t.rate.toFixed(1)}%</td>
                        <td>{qualityBadge(t.rate, { good: 2.5, fair: 3.5 })}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}

              {analysisTab === 'machine' && (
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Machine</th>
                      <th>Output</th>
                      <th>Defects</th>
                      <th>Rate %</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {analysis.machine.map(m => {
                      const critical = m.rate > 3
                      return (
                        <tr key={m.id}>
                          <td style={{ fontWeight: 700 }}>
                            {critical ? '⚠ ' : ''}{m.id} — {m.name}
                          </td>
                          <td>{m.output}</td>
                          <td>{m.defects}</td>
                          <td>{m.rate.toFixed(1)}%</td>
                          <td>{qualityBadge(m.rate, { good: 2.0, fair: 3.0 })}</td>
                        </tr>
                      )
                    })}
                  </tbody>
                </table>
              )}

              {analysisTab === 'shift' && (
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Shift</th>
                      <th>Units</th>
                      <th>Defects</th>
                      <th>Rate %</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {[
                      { name: 'Morning (06:00–14:00)', units: 980, defects: 21, rate: 2.1 },
                      { name: 'Afternoon (14:00–22:00)', units: 870, defects: 30, rate: 3.4 },
                      { name: 'Night (22:00–06:00)', units: 720, defects: 30, rate: 4.1 }
                    ].map(s => (
                      <tr key={s.name}>
                        <td style={{ fontWeight: 700 }}>{s.name}</td>
                        <td>{s.units}</td>
                        <td>{s.defects}</td>
                        <td>{s.rate.toFixed(1)}%</td>
                        <td>{qualityBadge(s.rate, { good: 2.5, fair: 3.5 })}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}

              {analysisTab === 'material' && (
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Material</th>
                      <th>Lot Size</th>
                      <th>Issues</th>
                      <th>Top Issues</th>
                    </tr>
                  </thead>
                  <tbody>
                    {analysis.material.map((m) => {
                      const worst = m.issues === Math.max(...analysis.material.map(x => x.issues))
                      return (
                        <tr key={m.material}>
                          <td style={{ fontWeight: 700 }}>{worst ? '⚠ ' : ''}{m.material}</td>
                          <td>{m.lot}</td>
                          <td>{m.issues}</td>
                          <td style={{ maxWidth: 260, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{m.top}</td>
                        </tr>
                      )
                    })}
                  </tbody>
                </table>
              )}

              {analysisTab === 'supplier' && (
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Supplier</th>
                      <th>PPM</th>
                      <th>On-Time Delivery %</th>
                      <th>Quality Score</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {analysis.supplier.map(s => {
                      let status = { label: 'Preferred', kind: 'good' }
                      if (s.ppm > 25 && s.ppm <= 60) status = { label: 'Conditional', kind: 'fair' }
                      if (s.ppm > 60) status = { label: 'At Risk', kind: 'poor' }
                      return (
                        <tr key={s.supplier}>
                          <td style={{ fontWeight: 700 }}>{s.supplier}</td>
                          <td>{s.ppm}</td>
                          <td>{s.otd}%</td>
                          <td>{s.score}</td>
                          <td><StatusBadge kind={status.kind}>{status.label}</StatusBadge></td>
                        </tr>
                      )
                    })}
                  </tbody>
                </table>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
