import React from 'react'
import { LayoutDashboard, Cpu, Wrench, BarChart3, Users, Brain, Zap } from 'lucide-react'
import useDashboardStore from '../../store/dashboardStore'

const TABS = [
  { id: 'overview',     label: 'Overview',           icon: LayoutDashboard },
  { id: 'equipment',    label: 'Equipment-wise',      icon: Cpu },
  { id: 'maintenance',  label: 'Maintenance-wise',    icon: Wrench },
  { id: 'frequency',    label: 'Frequency-wise',      icon: BarChart3 },
  { id: 'technician',   label: 'Technician-wise',     icon: Users },
  { id: 'predictions',  label: 'AI Predictions',      icon: Zap },
]

export default function TabNav() {
  const { activeTab, setActiveTab } = useDashboardStore()

  return (
    <nav className="tab-nav">
      {TABS.map(({ id, label, icon: Icon }) => (
        <button
          key={id}
          className={`tab-btn ${activeTab === id ? 'active' : ''}`}
          onClick={() => setActiveTab(id)}
        >
          <Icon size={15} />
          {label}
        </button>
      ))}
    </nav>
  )
}
