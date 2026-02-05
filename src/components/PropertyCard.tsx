import { Link } from 'react-router-dom'
import type { Property } from '../types'
import './PropertyCard.css'

function formatPrice(price: number, currency = 'AED'): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency,
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(price)
}

interface PropertyCardProps {
  property: Property
}

export default function PropertyCard({ property }: PropertyCardProps) {
  const imageUrl = property.images?.[0]
  const priceStr = formatPrice(property.price, property.currency)

  return (
    <Link to={`/properties/${property.id}`} className="property-card card">
      <div className="property-card-image">
        {imageUrl ? (
          <img src={imageUrl} alt={property.title} loading="lazy" />
        ) : (
          <div className="property-card-image-placeholder" aria-hidden>No image</div>
        )}
        {property.type && (
          <span className="property-card-badge">{property.type}</span>
        )}
      </div>
      <div className="property-card-body">
        <h3 className="property-card-title">{property.title}</h3>
        {property.location && (
          <p className="property-card-location">{property.location}</p>
        )}
        <div className="property-card-meta">
          {(property.bedroomsLabel ?? property.bedrooms != null) && (
            <span>{property.bedroomsLabel ?? `${property.bedrooms} Beds`}</span>
          )}
          {property.bathrooms != null && (
            <span>{property.bathrooms} Baths</span>
          )}
          {property.area != null && (
            <span>{property.area} m²</span>
          )}
        </div>
        <p className="property-card-price">{priceStr}</p>
      </div>
    </Link>
  )
}
