import React, { useEffect, useMemo, useRef } from 'react'

export default function EChart({ option, style, className, onEvents, isLoading }) {
  const containerRef = useRef(null)
  const chartRef = useRef(null)

  const events = useMemo(() => onEvents || {}, [onEvents])

  useEffect(() => {
    const el = containerRef.current
    if (!el) return

    const echarts = window.echarts
    if (!echarts) return

    chartRef.current = echarts.init(el)

    Object.entries(events).forEach(([evt, handler]) => {
      if (typeof handler === 'function') chartRef.current.on(evt, handler)
    })

    const handleResize = () => {
      if (chartRef.current) chartRef.current.resize()
    }

    window.addEventListener('resize', handleResize)

    return () => {
      window.removeEventListener('resize', handleResize)
      try {
        if (chartRef.current) {
          chartRef.current.dispose()
          chartRef.current = null
        }
      } catch (_) {
        // ignore dispose errors
      }
    }
  }, [events])

  useEffect(() => {
    if (!chartRef.current) return
    if (!option) return
    chartRef.current.setOption(option, { notMerge: true, lazyUpdate: true })
  }, [option])

  if (isLoading) return <div className="skeleton skeleton-chart" />

  return (
    <div
      ref={containerRef}
      className={className}
      style={{ width: '100%', height: 280, ...(style || {}) }}
    />
  )
}
