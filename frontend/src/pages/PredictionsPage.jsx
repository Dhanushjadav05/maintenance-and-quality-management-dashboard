import React from 'react'
import PredictionPanel from '../components/charts/PredictionPanel'
import { Brain } from 'lucide-react'

export default function PredictionsPage() {
  return (
    <div>
      {/* Page Header */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 24 }}>
        <div style={{
          width: 40, height: 40, borderRadius: 'var(--radius-md)',
          background: 'linear-gradient(135deg, #f093fb, #f5576c)',
          display: 'flex', alignItems: 'center', justifyContent: 'center'
        }}>
          <Brain size={20} color="white" />
        </div>
        <div>
          <h1 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: 2 }}>AI Predictive Analytics</h1>
          <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
            Machine learning predictions for equipment failure and maintenance scheduling
          </p>
        </div>
        <div style={{ marginLeft: 'auto', display: 'flex', alignItems: 'center', gap: 6,
          padding: '6px 12px', borderRadius: 'var(--radius-sm)',
          background: 'rgba(240,147,251,0.1)', border: '1px solid rgba(240,147,251,0.2)'
        }}>
          <div style={{ width: 8, height: 8, borderRadius: '50%', background: '#f093fb', animation: 'pulse 2s infinite' }} />
          <span style={{ fontSize: '0.72rem', color: '#f093fb', fontWeight: 600 }}>Model Active</span>
        </div>
      </div>

      <PredictionPanel />
    </div>
  )
}
