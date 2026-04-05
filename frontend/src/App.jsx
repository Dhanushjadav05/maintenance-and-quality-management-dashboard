import React, { useEffect } from 'react'
import useDashboardStore from './store/dashboardStore'
import Sidebar from './components/layout/Sidebar'
import Header from './components/layout/Header'
import TabNav from './components/layout/TabNav'
import OverviewPage from './pages/OverviewPage'
import EquipmentPage from './pages/EquipmentPage'
import MaintenancePage from './pages/MaintenancePage'
import FrequencyPage from './pages/FrequencyPage'
import TechnicianPage from './pages/TechnicianPage'
import PredictionsPage from './pages/PredictionsPage'
import QualityPage from './pages/QualityPage'

export default function App() {
  const { activeTab, theme, sidebarCollapsed, activeModule } = useDashboardStore()

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme)
  }, [theme])

  const renderModule = () => {
    if (activeModule === 'quality') return <QualityPage />

    switch (activeTab) {
      case 'overview':    return <OverviewPage />
      case 'equipment':   return <EquipmentPage />
      case 'maintenance': return <MaintenancePage />
      case 'frequency':   return <FrequencyPage />
      case 'technician':  return <TechnicianPage />
      case 'predictions': return <PredictionsPage />
      default:            return <OverviewPage />
    }
  }

  return (
    <div className="app-layout">
      <Sidebar />
      <div className={`main-content ${sidebarCollapsed ? 'sidebar-collapsed' : ''}`}>
        <Header />
        {activeModule === 'maintenance' && <TabNav />}
        <div className="page-content animate-fadeIn">
          {renderModule()}
        </div>
      </div>
    </div>
  )
}
