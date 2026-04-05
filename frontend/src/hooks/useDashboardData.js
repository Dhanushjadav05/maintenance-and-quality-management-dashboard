import { useQuery } from '@tanstack/react-query'
import useDashboardStore from '../store/dashboardStore'
import {
  fetchSummary, fetchData, fetchFilters,
  fetchPredictions, fetchEquipment, fetchTechnicians
} from '../api/client'

export function useSummary() {
  const getFilterParams = useDashboardStore(s => s.getFilterParams)
  const params = getFilterParams()
  return useQuery({
    queryKey: ['summary', params],
    queryFn: () => fetchSummary(params),
    staleTime: 20000
  })
}

export function useTableData(extraParams = {}) {
  const getFilterParams = useDashboardStore(s => s.getFilterParams)
  const params = { ...getFilterParams(), ...extraParams }
  return useQuery({
    queryKey: ['data', params],
    queryFn: () => fetchData(params),
    staleTime: 20000,
    keepPreviousData: true
  })
}

export function useFilters() {
  return useQuery({
    queryKey: ['filters'],
    queryFn: fetchFilters,
    staleTime: 300000
  })
}

export function usePredictions() {
  const getFilterParams = useDashboardStore(s => s.getFilterParams)
  const params = getFilterParams()
  return useQuery({
    queryKey: ['predictions', params],
    queryFn: () => fetchPredictions(params),
    staleTime: 30000
  })
}

export function useEquipment() {
  const getFilterParams = useDashboardStore(s => s.getFilterParams)
  const params = getFilterParams()
  return useQuery({
    queryKey: ['equipment', params],
    queryFn: () => fetchEquipment(params),
    staleTime: 20000
  })
}

export function useTechnicians() {
  const getFilterParams = useDashboardStore(s => s.getFilterParams)
  const params = getFilterParams()
  return useQuery({
    queryKey: ['technicians', params],
    queryFn: () => fetchTechnicians(params),
    staleTime: 20000
  })
}
