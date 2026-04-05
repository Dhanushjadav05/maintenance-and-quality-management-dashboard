import React, { useState, useMemo } from 'react'
import { ChevronLeft, ChevronRight, Calendar, Clock, Wrench, AlertTriangle, CheckCircle, Info } from 'lucide-react'
import { useTableData } from '../../hooks/useDashboardData'

const MaintenanceCalendar = () => {
  const [currentDate, setCurrentDate] = useState(new Date())
  const [selectedDate, setSelectedDate] = useState(null)
  const [viewMode, setViewMode] = useState('month')

  // Fetch larger dataset for Calendar items
  const { data: tableData, isLoading } = useTableData({ limit: 400 })
  const maintenanceTasks = useMemo(() => tableData?.data || [], [tableData])

  const monthNames = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ]

  const daysOfWeek = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']

  const getDaysInMonth = (date) => new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate()
  const getFirstDayOfMonth = (date) => new Date(date.getFullYear(), date.getMonth(), 1).getDay()

  const getTasksForDate = (date) => {
    return maintenanceTasks.filter(task => {
      if (!task.scheduledDate) return false
      const taskDate = new Date(task.scheduledDate)
      return taskDate.toDateString() === date.toDateString()
    })
  }

  const getTaskTypeColor = (type) => {
    const colors = {
      Routine: '#3b82f6',
      TWF: '#f5576c',
      RNF: '#f59e0b',
      HDF: '#10b981',
      PWF: '#8b5cf6',
      OSF: '#0ea5e9'
    }
    return colors[type] || '#6b7280'
  }

  const getStatusColor = (status) => {
    const colors = {
      Scheduled: '#4facfe',
      Completed: '#38ef7d',
      Overdue: '#f5576c'
    }
    return colors[status] || '#6b7280'
  }

  const getStatusIcon = (status) => {
    if (status === 'Completed') return CheckCircle
    if (status === 'Overdue') return AlertTriangle
    return Clock
  }

  const navigateMonth = (direction) => {
    setCurrentDate(prev => {
      const newDate = new Date(prev)
      if (direction === 'prev') {
        newDate.setMonth(prev.getMonth() - 1)
      } else {
        newDate.setMonth(prev.getMonth() + 1)
      }
      return newDate
    })
  }

  const renderCalendarDays = () => {
    const daysInMonth = getDaysInMonth(currentDate)
    const firstDay = getFirstDayOfMonth(currentDate)
    const days = []

    for (let i = 0; i < firstDay; i++) {
      days.push(<div key={`empty-${i}`} className="calendar-day-empty" style={{ minHeight: 90, borderBottom: '1px solid var(--border-glass)' }} />)
    }

    for (let day = 1; day <= daysInMonth; day++) {
      const date = new Date(currentDate.getFullYear(), currentDate.getMonth(), day)
      const tasks = getTasksForDate(date)
      const isSelected = selectedDate && date.toDateString() === selectedDate.toDateString()
      const isToday = date.toDateString() === new Date().toDateString()

      days.push(
        <div
          key={day}
          onClick={() => setSelectedDate(date)}
          className={`calendar-day ${isSelected ? 'selected' : ''} ${isToday ? 'today' : ''}`}
          style={{
            minHeight: 100, padding: 8, cursor: 'pointer', borderRight: '1px solid var(--border-glass)',
            borderBottom: '1px solid var(--border-glass)', transition: 'all 0.2s',
            background: isSelected ? 'rgba(124,147,255,0.08)' : isToday ? 'var(--bg-glass)' : 'transparent'
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 }}>
            <span style={{ fontSize: '0.85rem', fontWeight: isToday ? 700 : 500, color: isToday ? '#4facfe' : 'var(--text-primary)' }}>
              {day}
            </span>
            {tasks.length > 0 && (
              <span style={{ fontSize: '0.65rem', background: 'rgba(79,172,254,0.15)', color: '#4facfe', padding: '2px 6px', borderRadius: 4, fontWeight: 600 }}>
                {tasks.length}
              </span>
            )}
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
            {isLoading ? null : tasks.slice(0, 3).map((task) => {
              const Icon = getStatusIcon(task.status)
              const color = getStatusColor(task.status)
              return (
                <div key={task._id} style={{
                  display: 'flex', alignItems: 'center', gap: 4, fontSize: '0.65rem',
                  background: 'rgba(255,255,255,0.03)', padding: '3px 6px', borderRadius: 4,
                  borderLeft: `2px solid ${color}`, color: 'var(--text-secondary)'
                }}>
                  <Icon size={10} color={color} />
                  <span style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                    {task.equipmentName}
                  </span>
                </div>
              )
            })}
            {tasks.length > 3 && (
              <div style={{ fontSize: '0.6rem', color: 'var(--text-muted)', textAlign: 'center', marginTop: 2 }}>
                +{tasks.length - 3} more
              </div>
            )}
          </div>
        </div>
      )
    }
    return days
  }

  const selectedDateTasks = selectedDate ? getTasksForDate(selectedDate) : []

  return (
    <div className="glass-card" style={{ padding: 24, marginBottom: 24 }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
          <h2 style={{ fontSize: '1.2rem', fontWeight: 600, margin: 0 }}>Maintenance Calendar</h2>
          <div style={{ display: 'flex', gap: 4, background: 'var(--bg-glass)', padding: 4, borderRadius: 8 }}>
            <button
              onClick={() => setViewMode('month')}
              style={{
                border: 'none', background: viewMode === 'month' ? 'rgba(79,172,254,0.15)' : 'transparent',
                color: viewMode === 'month' ? '#4facfe' : 'var(--text-secondary)',
                padding: '4px 12px', fontSize: '0.75rem', borderRadius: 6, cursor: 'pointer', fontWeight: 600
              }}
            >
              Month
            </button>
            <button
              onClick={() => setViewMode('week')}
              style={{
                border: 'none', background: viewMode === 'week' ? 'rgba(79,172,254,0.15)' : 'transparent',
                color: viewMode === 'week' ? '#4facfe' : 'var(--text-secondary)',
                padding: '4px 12px', fontSize: '0.75rem', borderRadius: 6, cursor: 'pointer', fontWeight: 600
              }}
            >
              Week
            </button>
          </div>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <button onClick={() => navigateMonth('prev')} className="btn btn-ghost btn-icon">
            <ChevronLeft size={16} />
          </button>
          <span style={{ fontSize: '0.95rem', fontWeight: 600, minWidth: 120, textAlign: 'center' }}>
            {monthNames[currentDate.getMonth()]} {currentDate.getFullYear()}
          </span>
          <button onClick={() => navigateMonth('next')} className="btn btn-ghost btn-icon">
            <ChevronRight size={16} />
          </button>
        </div>
      </div>

      <div style={{ border: '1px solid var(--border-glass)', borderRadius: 12, overflow: 'hidden' }}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', background: 'var(--bg-glass)', borderBottom: '1px solid var(--border-glass)' }}>
          {daysOfWeek.map(day => (
            <div key={day} style={{ padding: '10px', textAlign: 'center', fontSize: '0.75rem', fontWeight: 600, color: 'var(--text-muted)' }}>
              {day}
            </div>
          ))}
        </div>
        
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)' }}>
          {renderCalendarDays()}
        </div>
      </div>

      {/* Selected Date Details */}
      {selectedDate && (
        <div style={{ marginTop: 24, padding: 20, background: 'rgba(255,255,255,0.02)', border: '1px solid var(--border-glass)', borderRadius: 12 }}>
          <h3 style={{ margin: '0 0 16px', fontSize: '1rem', display: 'flex', alignItems: 'center', gap: 8 }}>
            <Calendar size={18} color="#4facfe" />
            {selectedDate.toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
            <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 400 }}>
              ({selectedDateTasks.length} tasks scheduled)
            </span>
          </h3>
          
          {selectedDateTasks.length === 0 ? (
            <div style={{ textAlign: 'center', padding: 24, color: 'var(--text-muted)', fontSize: '0.85rem' }}>
              No maintenance tasks scheduled for this day.
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {selectedDateTasks.map(task => {
                const StatusIcon = getStatusIcon(task.status)
                const statusColor = getStatusColor(task.status)
                const typeColor = getTaskTypeColor(task.maintenanceType)
                return (
                  <div key={task._id} style={{
                    display: 'flex', alignItems: 'center', padding: 16,
                    background: 'var(--bg-glass)', borderRadius: 10,
                    border: '1px solid var(--border-glass)'
                  }}>
                    <div style={{ flexShrink: 0, padding: 12, borderRadius: 8, background: `rgba(255,255,255,0.05)`, outline: `1px solid ${statusColor}40`, marginRight: 16 }}>
                      <StatusIcon size={20} color={statusColor} />
                    </div>
                    <div style={{ flex: 1 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
                        <span style={{ fontWeight: 600, fontSize: '0.95rem' }}>{task.equipmentName}</span>
                        <span style={{ fontSize: '0.65rem', padding: '2px 6px', borderRadius: 4, background: `${typeColor}20`, color: typeColor, fontWeight: 600 }}>
                          {task.maintenanceType}
                        </span>
                        <span style={{ fontSize: '0.65rem', padding: '2px 6px', borderRadius: 4, background: `${statusColor}20`, color: statusColor, fontWeight: 600 }}>
                          {task.status}
                        </span>
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 16, fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}><Info size={12} /> {task.frequency} Routine</div>
                        <div>Assigned to: <strong style={{color: 'var(--text-primary)'}}>{task.technician}</strong></div>
                        {task.cost > 0 && <div>Est. Cost: <strong style={{color: '#fee140'}}>${task.cost}</strong></div>}
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </div>
      )}
    </div>
  )
}

export default MaintenanceCalendar

