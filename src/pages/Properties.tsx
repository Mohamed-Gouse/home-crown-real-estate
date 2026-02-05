import { useEffect, useState } from 'react'
import { fetchProperties } from '../services/api'
import type { Property } from '../types'
import PropertyCard from '../components/PropertyCard'
import './Properties.css'

export default function Properties() {
  const [properties, setProperties] = useState<Property[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [typeFilter, setTypeFilter] = useState<string>('')

  useEffect(() => {
    let cancelled = false
    setLoading(true)
    setError(null)
    const params: { limit?: number; type?: string } = { limit: 50 }
    if (typeFilter) params.type = typeFilter
    fetchProperties(params)
      .then((res) => {
        if (!cancelled) setProperties(res)
      })
      .catch((e) => {
        if (!cancelled) setError(e.message)
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })
    return () => { cancelled = true }
  }, [typeFilter])

  return (
    <div className="page properties-page">
      <header className="page-header">
        <h1 className="page-title">Properties</h1>
        <p className="page-subtitle">
          Explore our selection of premium properties for sale and rent.
        </p>
        <div className="filters">
          <select
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
            className="filter-select"
            aria-label="Filter by type"
          >
            <option value="">All types</option>
            <option value="villa">Villa</option>
            <option value="apartment">Apartment</option>
            <option value="townhouse">Townhouse</option>
            <option value="land">Land</option>
          </select>
        </div>
      </header>

      {loading && <div className="loading">Loading properties…</div>}
      {error && (
        <div className="error-message">
          Failed to load properties. Check your API and VITE_API_BASE_URL in .env.
        </div>
      )}
      {!loading && !error && properties.length === 0 && (
        <div className="empty-state">
          <p>No properties match your criteria.</p>
        </div>
      )}
      {!loading && properties.length > 0 && (
        <div className="property-grid">
          {properties.map((p, i) => (
            <PropertyCard key={p.id || `property-${i}`} property={p} />
          ))}
        </div>
      )}
    </div>
  )
}
