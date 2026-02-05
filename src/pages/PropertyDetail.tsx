import { useParams, Link } from 'react-router-dom'
import { useEffect, useState } from 'react'
import { fetchPropertyById } from '../services/api'
import type { Property } from '../types'
import ImageLightbox from '../components/ImageLightbox'
import './PropertyDetail.css'

function formatPrice(price: number, currency = 'AED'): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency,
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(price)
}

export default function PropertyDetail() {
  const { id } = useParams<{ id: string }>()
  const [property, setProperty] = useState<Property | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [selectedImageIndex, setSelectedImageIndex] = useState(0)
  const [lightboxOpen, setLightboxOpen] = useState(false)

  useEffect(() => {
    if (!id) return
    let cancelled = false
    setLoading(true)
    setError(null)
    fetchPropertyById(id)
      .then((data) => {
        if (!cancelled) setProperty(data)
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
  }, [property?.id])

  if (loading) return <div className="loading">Loading property…</div>
  if (error) return <div className="error-message">{error}</div>
  if (!property) return <div className="error-message">Property not found.</div>

  const images = property.images ?? []
  const mainImage = images[selectedImageIndex] ?? images[0]
  const priceStr = formatPrice(property.price, property.currency)
  const bedroomsDisplay = property.bedroomsLabel ?? (property.bedrooms != null ? `${property.bedrooms} Bedrooms` : null)

  return (
    <div className="page property-detail-page">
      <Link to="/properties" className="back-link">← Back to properties</Link>

      <div className="property-detail-gallery">
        {mainImage ? (
          <button
            type="button"
            className="property-detail-main-image-btn"
            onClick={() => images.length > 0 && setLightboxOpen(true)}
            aria-label="View full screen"
          >
            <img src={mainImage} alt={property.title} />
          </button>
        ) : (
          <div className="property-detail-placeholder">No image</div>
        )}
        {images.length > 1 && (
          <div className="property-detail-gallery-thumbs">
            {images.slice(0, 12).map((src, i) => (
              <button
                key={i}
                type="button"
                className={`property-detail-thumb ${i === selectedImageIndex ? 'active' : ''}`}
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
          alt={property.title}
        />
      )}

      <div className="property-detail-content">
        <div className="property-detail-header">
          {property.type && <span className="property-detail-badge">{property.type}</span>}
          <h1 className="property-detail-title">{property.title}</h1>
          {property.subTitle && (
            <p className="property-detail-subtitle">{property.subTitle}</p>
          )}
          {(property.location || property.address) && (
            <p className="property-detail-location">
              {property.address ?? property.location}
            </p>
          )}
          <p className="property-detail-price">{priceStr}</p>
        </div>

        <div className="property-detail-meta">
          {bedroomsDisplay && <span>{bedroomsDisplay}</span>}
          {property.bathrooms != null && <span>{property.bathrooms} Bathrooms</span>}
          {property.area != null && <span>{property.area} m²</span>}
        </div>

        {property.description && (
          <div className="property-detail-description">
            <h2>Description</h2>
            <div className="property-detail-description-body" dangerouslySetInnerHTML={{ __html: property.description }} />
          </div>
        )}

        {property.features && property.features.length > 0 && (
          <div className="property-detail-features">
            <h2>Features</h2>
            <ul>
              {property.features.map((f, i) => (
                <li key={i}>{f}</li>
              ))}
            </ul>
          </div>
        )}

        <div className="property-detail-cta">
          <Link to="/contact" className="btn btn-primary">Enquire about this property</Link>
        </div>
      </div>
    </div>
  )
}
