import React, { useState, useEffect } from 'react'
import { Bell, X, AlertTriangle, CheckCircle, Clock, Wrench, TrendingUp } from 'lucide-react'

const NotificationsPanel = () => {
  const [isOpen, setIsOpen] = useState(false)
  const [notifications, setNotifications] = useState([
    {
      id: 1,
      type: 'critical',
      title: 'Critical Equipment Failure',
      message: 'Machine L-003 requires immediate attention - Temperature sensor failure detected',
      time: '2 min ago',
      icon: AlertTriangle,
      color: '#ef4444'
    },
    {
      id: 2,
      type: 'warning',
      title: 'Maintenance Due',
      message: 'Scheduled maintenance for 5 machines overdue by 3 days',
      time: '15 min ago',
      icon: Clock,
      color: '#f59e0b'
    },
    {
      id: 3,
      type: 'success',
      title: 'Maintenance Completed',
      message: 'Routine maintenance completed for Machine H-007',
      time: '1 hour ago',
      icon: CheckCircle,
      color: '#10b981'
    },
    {
      id: 4,
      type: 'info',
      title: 'Performance Alert',
      message: 'Equipment efficiency improved by 12% this week',
      time: '3 hours ago',
      icon: TrendingUp,
      color: '#3b82f6'
    },
    {
      id: 5,
      type: 'maintenance',
      title: 'Scheduled Maintenance',
      message: 'Preventive maintenance scheduled for Machine M-012 tomorrow',
      time: '5 hours ago',
      icon: Wrench,
      color: '#8b5cf6'
    }
  ])

  const [unreadCount, setUnreadCount] = useState(3)

  useEffect(() => {
    // Simulate real-time notifications
    const interval = setInterval(() => {
      const newNotification = {
        id: Date.now(),
        type: ['critical', 'warning', 'success', 'info'][Math.floor(Math.random() * 4)],
        title: 'Real-time Alert',
        message: 'New system update available',
        time: 'Just now',
        icon: Bell,
        color: '#60a5fa'
      }
      
      setNotifications(prev => [newNotification, ...prev].slice(0, 10))
      setUnreadCount(prev => prev + 1)
    }, 30000)

    return () => clearInterval(interval)
  }, [])

  const markAsRead = (id) => {
    setNotifications(prev => 
      prev.map(notif => 
        notif.id === id ? { ...notif, read: true } : notif
      )
    )
    setUnreadCount(prev => Math.max(0, prev - 1))
  }

  const markAllAsRead = () => {
    setNotifications(prev => prev.map(notif => ({ ...notif, read: true })))
    setUnreadCount(0)
  }

  const clearNotification = (id) => {
    const isUnread = !notifications.find(n => n.id === id)?.read
    setNotifications(prev => prev.filter(notif => notif.id !== id))
    if (isUnread) {
      setUnreadCount(prev => Math.max(0, prev - 1))
    }
  }

  return (
    <div style={{ position: 'relative' }}>
      {/* Notification Bell Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="btn-icon"
        style={{
          position: 'relative',
          background: isOpen ? 'var(--bg-glass-strong)' : 'var(--bg-glass)',
          border: '1px solid var(--border-glass)',
          borderRadius: '50%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          cursor: 'pointer',
          width: 40,
          height: 40,
          transition: 'all 0.2s',
          flexShrink: 0
        }}
      >
        <Bell size={20} color={isOpen ? 'var(--text-primary)' : 'var(--text-secondary)'} />
        {unreadCount > 0 && (
          <span className="notif-badge">
            {unreadCount > 9 ? '9+' : unreadCount}
          </span>
        )}
      </button>

      {/* Notifications Panel */}
      {isOpen && (
        <>
          {/* Backdrop */}
          <div 
            style={{ position: 'fixed', inset: 0, zIndex: 40 }}
            onClick={() => setIsOpen(false)}
          />
          
          {/* Panel Dropdown */}
          <div 
            className="glass-card" 
            style={{ 
              position: 'absolute', 
              top: '120%', 
              right: 0, 
              width: 360, 
              maxHeight: 500, 
              zIndex: 50, 
              display: 'flex', 
              flexDirection: 'column',
              boxShadow: '0 10px 40px rgba(0,0,0,0.5)',
              padding: 0
            }}
          >
            {/* Header */}
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '16px 20px', borderBottom: '1px solid var(--border-glass)', background: 'var(--bg-glass)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <Bell size={18} color="#4facfe" />
                <h3 style={{ margin: 0, fontSize: '1rem', fontWeight: 600, color: 'var(--text-primary)' }}>Notifications</h3>
                {unreadCount > 0 && (
                  <span style={{ padding: '2px 8px', background: 'rgba(79,172,254,0.15)', color: '#4facfe', fontSize: '0.7rem', fontWeight: 600, borderRadius: 12 }}>
                    {unreadCount} new
                  </span>
                )}
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                {unreadCount > 0 && (
                  <button
                    onClick={markAllAsRead}
                    style={{ border: 'none', background: 'none', cursor: 'pointer', fontSize: '0.75rem', color: '#4facfe', fontWeight: 500 }}
                  >
                    Mark all read
                  </button>
                )}
              </div>
            </div>

            {/* Notifications List */}
            <div style={{ overflowY: 'auto', flex: 1, maxHeight: 400 }}>
              {notifications.length === 0 ? (
                <div style={{ padding: '40px 20px', textAlign: 'center', color: 'var(--text-muted)' }}>
                  <Bell size={40} style={{ margin: '0 auto 12px', opacity: 0.3 }} />
                  <p style={{ margin: 0, fontSize: '0.9rem' }}>No notifications</p>
                </div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column' }}>
                  {notifications.map((notification) => {
                    const Icon = notification.icon
                    const isRead = notification.read
                    return (
                      <div
                        key={notification.id}
                        style={{
                          padding: '16px 20px',
                          borderBottom: '1px solid var(--border-glass)',
                          borderLeft: `3px solid ${notification.color}`,
                          background: isRead ? 'transparent' : 'rgba(255,255,255,0.03)',
                          cursor: 'pointer',
                          display: 'flex',
                          alignItems: 'flex-start',
                          gap: 12,
                          transition: 'background 0.2s',
                          position: 'relative'
                        }}
                        onClick={() => markAsRead(notification.id)}
                        onMouseEnter={(e) => e.currentTarget.style.background = 'var(--bg-glass-strong)'}
                        onMouseLeave={(e) => e.currentTarget.style.background = isRead ? 'transparent' : 'rgba(255,255,255,0.03)'}
                      >
                        <div style={{ padding: 8, borderRadius: 8, background: `${notification.color}20`, flexShrink: 0 }}>
                          <Icon size={16} color={notification.color} />
                        </div>
                        <div style={{ flex: 1, minWidth: 0 }}>
                          <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 8 }}>
                            <div>
                              <h4 style={{ margin: '0 0 4px', fontSize: '0.85rem', fontWeight: isRead ? 500 : 600, color: 'var(--text-primary)' }}>
                                {notification.title}
                              </h4>
                              <p style={{ margin: 0, fontSize: '0.75rem', color: 'var(--text-secondary)', lineHeight: 1.4 }}>
                                {notification.message}
                              </p>
                              <p style={{ margin: '6px 0 0', fontSize: '0.7rem', color: 'var(--text-muted)' }}>
                                {notification.time}
                              </p>
                            </div>
                            <button
                              onClick={(e) => {
                                e.stopPropagation()
                                clearNotification(notification.id)
                              }}
                              style={{ 
                                padding: 4, background: 'none', border: 'none', cursor: 'pointer', flexShrink: 0,
                                opacity: 0.5, transition: 'opacity 0.2s'
                              }}
                              onMouseEnter={(e) => e.currentTarget.style.opacity = 1}
                              onMouseLeave={(e) => e.currentTarget.style.opacity = 0.5}
                            >
                              <X size={14} color="var(--text-muted)" />
                            </button>
                          </div>
                        </div>
                      </div>
                    )
                  })}
                </div>
              )}
            </div>

            {/* Footer */}
            <div style={{ padding: '12px', borderTop: '1px solid var(--border-glass)', background: 'var(--bg-glass)', textAlign: 'center' }}>
              <button style={{ border: 'none', background: 'none', cursor: 'pointer', fontSize: '0.75rem', color: '#4facfe', fontWeight: 600 }}>
                View all history
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  )
}

export default NotificationsPanel
