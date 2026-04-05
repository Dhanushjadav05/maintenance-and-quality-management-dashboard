import axios from 'axios'

import {
  fetchSummary as localFetchSummary,
  fetchData as localFetchData,
  fetchFilters as localFetchFilters,
  fetchPredictions as localFetchPredictions,
  fetchEquipment as localFetchEquipment,
  fetchTechnicians as localFetchTechnicians,
  exportCsv as localExportCsv
} from './localApi'

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || '/api'
const LOCAL_MODE = import.meta.env.VITE_LOCAL_MODE === 'true' || !import.meta.env.VITE_API_BASE_URL

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 30000,
  headers: { 'Content-Type': 'application/json' }
})

api.interceptors.response.use(
  res => res.data,
  err => {
    console.error('API Error:', err.response?.data || err.message)
    return Promise.reject(err)
  }
)

export const fetchSummary = (params) => LOCAL_MODE ? localFetchSummary(params) : api.get('/summary', { params })
export const fetchData = (params) => LOCAL_MODE ? localFetchData(params) : api.get('/data', { params })
export const fetchFilters = () => LOCAL_MODE ? localFetchFilters() : api.get('/filters')
export const fetchPredictions = (params) => LOCAL_MODE ? localFetchPredictions(params) : api.get('/predictions', { params })
export const fetchEquipment = (params) => LOCAL_MODE ? localFetchEquipment(params) : api.get('/equipment', { params })
export const fetchTechnicians = (params) => LOCAL_MODE ? localFetchTechnicians(params) : api.get('/technicians', { params })
export const getExportUrl = (params) => {
  const qs = new URLSearchParams(params).toString()
  return `${API_BASE_URL}/data/export?${qs}`
}

export const exportCsvDownload = async (params) => {
  if (LOCAL_MODE) {
    const { url, revoke } = await localExportCsv(params)
    const a = document.createElement('a')
    a.href = url
    a.download = 'maintenance_data.csv'
    document.body.appendChild(a)
    a.click()
    a.remove()
    revoke()
    return
  }
  window.open(getExportUrl(params), '_blank')
}

export default api
