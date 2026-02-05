import { useParams, Link } from 'react-router-dom'
import { useEffect, useState } from 'react'
import { fetchOffPlanById } from '../services/api'
import type { OffPlan } from '../types'
import ImageLightbox from '../components/ImageLightbox'
import './OffPlanDetail.css'

function formatPrice(price: number, currency = 'AED'): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency,
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(price)
}

export default function OffPlanDetail() {
  const { id } = useParams<{ id: string }>()
  const [item, setItem] = useState<OffPlan | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [selectedImageIndex, setSelectedImageIndex] = useState(0)
  const [lightboxOpen, setLightboxOpen] = useState(false)

  useEffect(() => {
    if (!id) return
    let cancelled = false
    setLoading(true)
    setError(null)
    fetchOffPlanById(id)
      .then((data) => {
        if (!cancelled) setItem(data)
      })
      .catch((e) => {
        if (!cancelled) setError(e.message)
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })
    return () => { cancelled = true }
  }, [id])

  useEffect(() => {
    setSelectedImageIndex(0)
  }, [item?.id])

  if (loading) return <div className="loading">Loading project…</div>
  if (error) return <div className="error-message">{error}</div>
  if (!item) return <div className="error-message">Project not found.</div>

  const images = item.images ?? []
  const mainImage = images[selectedImageIndex] ?? images[0]

  return (
    <div className="page offplan-detail-page">
      <Link to="/off-plan" className="back-link">← Back to off-plan</Link>

      <div className="offplan-detail-gallery">
        {mainImage ? (
          <button
            type="button"
            className="offplan-detail-main-image-btn"
            onClick={() => images.length > 0 && setLightboxOpen(true)}
            aria-label="View full screen"
          >
            <img src={mainImage} alt={item.name} />
          </button>
        ) : (
          <div className="offplan-detail-placeholder">No image</div>
        )}
        {images.length > 1 && (
          <div className="offplan-detail-gallery-thumbs">
            {images.slice(0, 12).map((src, i) => (
              <button
                key={i}
                type="button"
                className={`offplan-detail-thumb ${i === selectedImageIndex ? 'active' : ''}`}
                onClick={() => { setSelectedImageIndex(i); setLightboxOpen(true) }}
                aria-label={`View image ${i + 1}`}
              >
                <img src={src} alt="" />
              </button>
            ))}
          </div>
        )}
      </div>
      {lightboxOpen && images.length > 0 && (
        <ImageLightbox
          images={images}
          currentIndex={selectedImageIndex}
          onClose={() => setLightboxOpen(false)}
          onIndexChange={setSelectedImageIndex}
          alt={item.name}
        />
      )}

      <div className="offplan-detail-content">
        <h1 className="offplan-detail-title">{item.name}</h1>
        {item.developer && (
          <p className="offplan-detail-developer">by {item.developer}</p>
        )}
        {item.location && (
          <p className="offplan-detail-location">{item.location}</p>
        )}
        <div className="offplan-detail-meta">
          {item.startingPrice != null && (
            <span className="offplan-detail-price">
              From {formatPrice(item.startingPrice, item.currency)}
            </span>
          )}
          {item.completionDate && (
            <span>Handover: {item.completionDate}</span>
          )}
          {item.units != null && (
            <span>{item.units} units</span>
          )}
        </div>

        {item.description && (
          <div className="offplan-detail-description">
            <h2>About</h2>
            <div className="offplan-detail-description-body" dangerouslySetInnerHTML={{ __html: item.description }} />
          </div>
        )}

        {item.amenities && item.amenities.length > 0 && (
          <div className="offplan-detail-amenities">
            <h2>Amenities</h2>
            <ul>
              {item.amenities.map((a, i) => (
                <li key={i}>{a}</li>
              ))}
            </ul>
          </div>
        )}

        <div className="offplan-detail-cta">
          <Link to="/contact" className="btn btn-primary">Enquire about this project</Link>
        </div>
      </div>
    </div>
  )
}
