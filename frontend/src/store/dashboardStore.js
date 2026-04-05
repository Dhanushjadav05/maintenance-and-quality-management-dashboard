import { create } from 'zustand'

const useDashboardStore = create((set, get) => ({
  // Active module
  activeModule: 'maintenance',
  setActiveModule: (module) => set({ activeModule: module }),

  // Active tab
  activeTab: 'overview',
  setActiveTab: (tab) => set({ activeTab: tab }),

  // Theme
  theme: 'dark',
  toggleTheme: () => set((s) => ({ theme: s.theme === 'dark' ? 'light' : 'dark' })),

  // Filters
  filters: {
    year: [],
    month: [],
    status: [],
    technician: [],
    frequency: [],
    maintenanceType: [],
    equipment: []
  },
  setFilter: (key, values) => set((s) => ({
    filters: { ...s.filters, [key]: values }
  })),
  clearFilters: () => set({
    filters: { year: [], month: [], status: [], technician: [], frequency: [], maintenanceType: [], equipment: [] }
  }),

  // Build query params from filters
  getFilterParams: () => {
    const { filters } = get()
    const params = {}
    Object.entries(filters).forEach(([key, val]) => {
      if (val && val.length > 0) params[key] = val.join(',')
    })
    return params
  },

  // Drilldown
  drilldown: null,
  setDrilldown: (data) => set({ drilldown: data }),
  clearDrilldown: () => set({ drilldown: null }),

  // Notifications
  notifications: [],
  addNotification: (n) => set((s) => ({ notifications: [n, ...s.notifications].slice(0, 20) })),
  clearNotifications: () => set({ notifications: [] }),

  // Sidebar collapsed
  sidebarCollapsed: false,
  toggleSidebar: () => set((s) => ({ sidebarCollapsed: !s.sidebarCollapsed })),

  // Quality filters
  qualityFilters: {
    timeRange: 'today',
    shift: 'all',
    date: new Date().toISOString().slice(0, 10)
  },
  setQualityFilter: (key, value) => set((s) => ({
    qualityFilters: { ...s.qualityFilters, [key]: value }
  }))
}))

export default useDashboardStore
