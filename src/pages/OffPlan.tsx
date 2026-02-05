import { useEffect, useState } from 'react'
import { fetchOffPlan } from '../services/api'
import type { OffPlan } from '../types'
import OffPlanCard from '../components/OffPlanCard'
import './OffPlan.css'

export default function OffPlan() {
  const [items, setItems] = useState<OffPlan[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let cancelled = false
    setLoading(true)
    setError(null)
    fetchOffPlan({ limit: 50 })
      .then((res) => {
        if (!cancelled) setItems(res)
      })
      .catch((e) => {
        if (!cancelled) setError(e.message)
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })
    return () => { cancelled = true }
  }, [])

  return (
    <div className="page offplan-page">
      <header className="page-header">
        <h1 className="page-title">Off-Plan Developments</h1>
        <p className="page-subtitle">
          New projects from trusted developers. Secure your unit before completion.
        </p>
      </header>

      {loading && <div className="loading">Loading off-plan projects…</div>}
      {error && (
        <div className="error-message">
          {error}
        </div>
      )}
      {!loading && !error && items.length === 0 && (
        <div className="empty-state">
          <p>No off-plan projects listed yet.</p>
        </div>
      )}
      {!loading && items.length > 0 && (
        <div className="offplan-grid">
          {items.map((item, i) => (
            <OffPlanCard key={item.id || `offplan-${i}`} item={item} />
          ))}
        </div>
      )}
    </div>
  )
}
