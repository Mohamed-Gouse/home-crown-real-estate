import { Link } from 'react-router-dom'
import { useEffect, useState } from 'react'
import { fetchProperties } from '../services/api'
import { fetchOffPlan } from '../services/api'
import type { Property, OffPlan } from '../types'
import PropertyCard from '../components/PropertyCard'
import OffPlanCard from '../components/OffPlanCard'
import './Home.css'

export default function Home() {
  const [featuredProperties, setFeaturedProperties] = useState<Property[]>([])
  const [offPlanItems, setOffPlanItems] = useState<OffPlan[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let cancelled = false
    setLoading(true)
    setError(null)
    Promise.all([
      fetchProperties().catch((e) => e),
      fetchOffPlan({ limit: 3 }).catch((e) => e),
    ]).then(([propsRes, offPlanRes]) => {
      if (cancelled) return
      if (propsRes instanceof Error) {
        setError(propsRes.message)
        setFeaturedProperties([])
      } else {
        setFeaturedProperties(propsRes.slice(0, 6))
      }
      if (offPlanRes instanceof Error) {
        setOffPlanItems([])
      } else {
        setOffPlanItems(offPlanRes)
      }
      setLoading(false)
    })
    return () => { cancelled = true }
  }, [])

  return (
    <>
      <section className="hero">
        <div className="hero-bg" />
        <div className="hero-content">
          <h1 className="hero-title">
            Find Your <em>Crown</em> Home
          </h1>
          <p className="hero-subtitle">
            Premium properties and off-plan developments. Your trusted partner in real estate.
          </p>
          <div className="hero-actions">
            <Link to="/properties" className="btn btn-primary">
              Browse Properties
            </Link>
            <Link to="/off-plan" className="btn btn-secondary">
              Off-Plan Projects
            </Link>
          </div>
        </div>
      </section>

      <section className="section">
        <h2 className="section-title">Featured Properties</h2>
        <p className="section-subtitle">
          Handpicked listings for sale and rent across prime locations.
        </p>
        {loading && <div className="loading">Loading properties…</div>}
        {error && !loading && (
          <div className="error-message">
            Could not load properties. Make sure your API is running and VITE_API_BASE_URL is set in .env if needed.
          </div>
        )}
        {!loading && !error && featuredProperties.length === 0 && (
          <div className="empty-state">
            <p>No properties listed yet.</p>
            <Link to="/contact" className="btn btn-primary">Get in touch</Link>
          </div>
        )}
        {!loading && featuredProperties.length > 0 && (
          <div className="property-grid">
            {featuredProperties.map((p, i) => (
              <PropertyCard key={p.id || `property-${i}`} property={p} />
            ))}
          </div>
        )}
        {featuredProperties.length > 0 && (
          <div className="section-cta">
            <Link to="/properties" className="btn btn-secondary">View all properties</Link>
          </div>
        )}
      </section>

      <section className="section section-alt section-offplan">
        <h2 className="section-title">Off-Plan Developments</h2>
        <p className="section-subtitle">
          New projects from leading developers. Invest early and secure the best units.
        </p>
        {!loading && offPlanItems.length > 0 && (
          <div className="offplan-grid">
            {offPlanItems.map((item, i) => (
              <OffPlanCard key={item.id || `offplan-${i}`} item={item} />
            ))}
          </div>
        )}
        {!loading && offPlanItems.length > 0 && (
          <div className="section-cta">
            <Link to="/off-plan" className="btn btn-secondary">View all off-plan</Link>
          </div>
        )}
      </section>

      <section className="section cta-section">
        <div className="cta-box">
          <h2 className="section-title">Ready to find your home?</h2>
          <p className="section-subtitle">
            Our team is here to help you every step of the way.
          </p>
          <Link to="/contact" className="btn btn-primary">Contact us</Link>
        </div>
      </section>
    </>
  )
}
