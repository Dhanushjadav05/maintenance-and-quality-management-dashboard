import React, { useState, useEffect } from 'react'
import { LineChart, Line, AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, RadialBarChart, RadialBar } from 'recharts'
import { TrendingUp, TrendingDown, Activity, Zap, Target, AlertCircle } from 'lucide-react'

const PerformanceMetrics = () => {
  const [selectedTimeRange, setSelectedTimeRange] = useState('7d')
  const [animatedValues, setAnimatedValues] = useState({})

  // Sample performance data
  const performanceData = [
    { name: 'Mon', efficiency: 85, availability: 92, quality: 88, oee: 69 },
    { name: 'Tue', efficiency: 88, availability: 89, quality: 91, oee: 71 },
    { name: 'Wed', efficiency: 82, availability: 85, quality: 87, oee: 61 },
    { name: 'Thu', efficiency: 90, availability: 94, quality: 93, oee: 78 },
    { name: 'Fri', efficiency: 87, availability: 88, quality: 90, oee: 69 },
    { name: 'Sat', efficiency: 83, availability: 86, quality: 85, oee: 60 },
    { name: 'Sun', efficiency: 80, availability: 82, quality: 83, oee: 54 }
  ]

  const downtimeData = [
    { name: 'Planned', value: 35, color: '#3b82f6' },
    { name: 'Unplanned', value: 25, color: '#ef4444' },
    { name: 'Setup', value: 20, color: '#f59e0b' },
    { name: 'Breakdown', value: 20, color: '#8b5cf6' }
  ]

  const maintenanceCosts = [
    { month: 'Jan', preventive: 12000, corrective: 8000, emergency: 3000 },
    { month: 'Feb', preventive: 11000, corrective: 9500, emergency: 4500 },
    { month: 'Mar', preventive: 13000, corrective: 7000, emergency: 2000 },
    { month: 'Apr', preventive: 12500, corrective: 8500, emergency: 3500 },
    { month: 'May', preventive: 14000, corrective: 6000, emergency: 1500 },
    { month: 'Jun', preventive: 13500, corrective: 7500, emergency: 2500 }
  ]

  const kpiData = [
    { name: 'OEE', value: 72, fill: '#3b82f6' },
    { name: 'MTBF', value: 85, fill: '#10b981' },
    { name: 'MTTR', value: 68, fill: '#f59e0b' },
    { name: 'Availability', value: 88, fill: '#8b5cf6' }
  ]

  useEffect(() => {
    // Animate KPI values on mount
    const intervals = kpiData.map(kpi => {
      return setInterval(() => {
        setAnimatedValues(prev => ({
          ...prev,
          [kpi.name]: Math.min(kpi.value, (prev[kpi.name] || 0) + 2)
        }))
      }, 30)
    })

    return () => intervals.forEach(clearInterval)
  }, [])

  const timeRanges = [
    { value: '24h', label: '24 Hours' },
    { value: '7d', label: '7 Days' },
    { value: '30d', label: '30 Days' },
    { value: '90d', label: '90 Days' }
  ]

  const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
      return (
        <div style={{
          background: 'rgba(15,22,41,0.95)', border: '1px solid rgba(255,255,255,0.08)',
          borderRadius: 12, padding: '12px 16px', backdropFilter: 'blur(20px)'
        }}>
          <p style={{ fontWeight: 600, color: 'var(--text-primary)', marginBottom: 8, fontSize: '0.85rem', margin: 0 }}>{label}</p>
          {payload.map((entry, index) => (
            <p key={index} style={{ color: entry.color, fontSize: '0.75rem', margin: '4px 0 0' }}>
              {entry.name}: {entry.value}%
            </p>
          ))}
        </div>
      )
    }
    return null
  }

  const KPICard = ({ title, value, unit, trend, icon: Icon, color }) => {
    const trendValue = animatedValues[title] || 0
    const isPositive = trend > 0
    const isNegative = trend < 0

    return (
      <div className="glass-card" style={{ padding: 24, display: 'flex', flexDirection: 'column', gap: 16 }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div style={{ background: `${color}20`, padding: 12, borderRadius: 12 }}>
            <Icon size={24} color={color} />
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
            {isPositive && <TrendingUp size={16} color="#10b981" />}
            {isNegative && <TrendingDown size={16} color="#ef4444" />}
            <span style={{ 
              fontSize: '0.85rem', fontWeight: 600,
              color: isPositive ? '#10b981' : isNegative ? '#ef4444' : 'var(--text-secondary)'
            }}>
              {isPositive ? '+' : ''}{trend}%
            </span>
          </div>
        </div>
        <div>
          <div style={{ display: 'flex', alignItems: 'baseline', gap: 4 }}>
            <span style={{ fontSize: '2rem', fontWeight: 800, color: 'var(--text-primary)', lineHeight: 1 }}>
              {Math.round(trendValue)}
            </span>
            <span style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>{unit}</span>
          </div>
          <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginTop: 4, margin: '8px 0 0' }}>{title}</p>
        </div>
      </div>
    )
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 24, marginBottom: 32 }}>
      {/* Header with Time Range Selector */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 16 }}>
        <div>
          <h2 style={{ fontSize: '1.2rem', fontWeight: 600, color: 'var(--text-primary)', margin: 0 }}>Performance Metrics</h2>
          <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', margin: '4px 0 0' }}>Real-time equipment performance statistics</p>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, background: 'var(--bg-glass)', padding: 4, borderRadius: 8 }}>
          {timeRanges.map(range => (
            <button
              key={range.value}
              onClick={() => setSelectedTimeRange(range.value)}
              style={{
                border: 'none', background: selectedTimeRange === range.value ? 'rgba(79,172,254,0.15)' : 'transparent',
                color: selectedTimeRange === range.value ? '#4facfe' : 'var(--text-secondary)',
                padding: '6px 16px', fontSize: '0.75rem', borderRadius: 6, cursor: 'pointer', fontWeight: 600, transition: 'all 0.2s'
              }}
            >
              {range.label}
            </button>
          ))}
        </div>
      </div>

      {/* KPI Cards */}
      <div className="dashboard-grid-4" style={{ marginBottom: 0 }}>
        <KPICard title="Overall OEE" value={72} unit="%" trend={5.2} icon={Target} color="#3b82f6" />
        <KPICard title="MTBF" value={85} unit="hrs" trend={12.1} icon={Activity} color="#10b981" />
        <KPICard title="MTTR" value={68} unit="min" trend={-8.3} icon={Zap} color="#f59e0b" />
        <KPICard title="Availability" value={88} unit="%" trend={2.7} icon={AlertCircle} color="#8b5cf6" />
      </div>

      {/* Charts Grid */}
      <div className="charts-grid" style={{ gridTemplateColumns: '1fr 1fr', marginBottom: 0 }}>
        {/* Performance Trend Chart */}
        <div className="chart-card">
          <div className="chart-header">
            <h3 className="chart-title">Performance Trends</h3>
          </div>
          <ResponsiveContainer width="100%" height={280}>
            <LineChart data={performanceData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" vertical={false} />
              <XAxis dataKey="name" tick={{ fill: 'var(--text-muted)', fontSize: 11 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: 'var(--text-muted)', fontSize: 11 }} axisLine={false} tickLine={false} />
              <Tooltip content={<CustomTooltip />} />
              <Legend formatter={(value) => <span style={{ color: 'var(--text-secondary)', fontSize: '0.75rem' }}>{value}</span>} iconSize={10} iconType="line" />
              <Line type="monotone" dataKey="efficiency" name="Efficiency" stroke="#3b82f6" strokeWidth={2.5} dot={false} activeDot={{ r: 5, fill: '#3b82f6', strokeWidth: 0 }} />
              <Line type="monotone" dataKey="availability" name="Availability" stroke="#10b981" strokeWidth={2.5} dot={false} activeDot={{ r: 5, fill: '#10b981', strokeWidth: 0 }} />
              <Line type="monotone" dataKey="quality" name="Quality" stroke="#f59e0b" strokeWidth={2.5} dot={false} activeDot={{ r: 5, fill: '#f59e0b', strokeWidth: 0 }} />
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* Downtime Analysis */}
        <div className="chart-card">
          <div className="chart-header">
            <h3 className="chart-title">Downtime Analysis</h3>
          </div>
          <ResponsiveContainer width="100%" height={280}>
            <PieChart>
              <Pie
                data={downtimeData}
                cx="50%" cy="50%"
                innerRadius={70} outerRadius={100}
                paddingAngle={5}
                dataKey="value"
                stroke="none"
              >
                {downtimeData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip content={<CustomTooltip />} />
              <Legend formatter={(value) => <span style={{ color: 'var(--text-secondary)', fontSize: '0.75rem' }}>{value}</span>} iconSize={10} iconType="circle" />
            </PieChart>
          </ResponsiveContainer>
        </div>

        {/* Maintenance Costs */}
        <div className="chart-card">
          <div className="chart-header">
            <h3 className="chart-title">Maintenance Breakdown</h3>
          </div>
          <ResponsiveContainer width="100%" height={280}>
            <BarChart data={maintenanceCosts} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" vertical={false} />
              <XAxis dataKey="month" tick={{ fill: 'var(--text-muted)', fontSize: 11 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: 'var(--text-muted)', fontSize: 11 }} axisLine={false} tickLine={false} tickFormatter={v => v >= 1000 ? `$${(v/1000).toFixed(0)}k` : v} />
              <Tooltip content={<CustomTooltip />} cursor={{ fill: 'rgba(255,255,255,0.03)' }} />
              <Legend formatter={(value) => <span style={{ color: 'var(--text-secondary)', fontSize: '0.75rem' }}>{value}</span>} iconSize={10} iconType="square" />
              <Bar dataKey="preventive" name="Preventive" stackId="a" fill="#10b981" radius={[0,0,0,0]} />
              <Bar dataKey="corrective" name="Corrective" stackId="a" fill="#f59e0b" radius={[0,0,0,0]} />
              <Bar dataKey="emergency" name="Emergency" stackId="a" fill="#ef4444" radius={[4,4,0,0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* KPI Radial Chart */}
        <div className="chart-card">
          <div className="chart-header">
            <h3 className="chart-title">KPI Overview</h3>
          </div>
          <ResponsiveContainer width="100%" height={280}>
            <RadialBarChart cx="50%" cy="50%" innerRadius="25%" outerRadius="100%" barSize={12} data={kpiData}>
              <RadialBar minAngle={15} background clockWise dataKey="value" cornerRadius={10} />
              <Legend formatter={(value) => <span style={{ color: 'var(--text-secondary)', fontSize: '0.75rem' }}>{value}</span>} iconSize={10} iconType="circle" layout="vertical" verticalAlign="middle" wrapperStyle={{ right: 0 }} />
              <Tooltip content={<CustomTooltip />} />
            </RadialBarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Performance Summary */}
      <div className="glass-card" style={{ padding: 24, background: 'linear-gradient(90deg, rgba(59, 130, 246, 0.05), rgba(16, 185, 129, 0.05))' }}>
        <h3 style={{ fontSize: '1.05rem', fontWeight: 600, color: 'var(--text-primary)', margin: '0 0 16px' }}>Performance Summary</h3>
        <div className="dashboard-grid-3" style={{ marginBottom: 0 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <div style={{ width: 8, height: 8, background: '#10b981', borderRadius: '50%', boxShadow: '0 0 10px rgba(16,185,129,0.5)' }} />
            <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
              <strong style={{ color: 'var(--text-primary)' }}>15%</strong> improvement in OEE this month
            </span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <div style={{ width: 8, height: 8, background: '#3b82f6', borderRadius: '50%', boxShadow: '0 0 10px rgba(59,130,246,0.5)' }} />
            <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
              <strong style={{ color: 'var(--text-primary)' }}>23%</strong> reduction in unplanned downtime
            </span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <div style={{ width: 8, height: 8, background: '#f59e0b', borderRadius: '50%', boxShadow: '0 0 10px rgba(245,158,11,0.5)' }} />
            <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
              <strong style={{ color: 'var(--text-primary)' }}>$8,500</strong> saved in maintenance costs
            </span>
          </div>
        </div>
      </div>
    </div>
  )
}

export default PerformanceMetrics
