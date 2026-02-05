import { Link } from 'react-router-dom'
import type { OffPlan } from '../types'
import './OffPlanCard.css'

function formatPrice(price: number, currency = 'AED'): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency,
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(price)
}

interface OffPlanCardProps {
  item: OffPlan
}

export default function OffPlanCard({ item }: OffPlanCardProps) {
  const imageUrl = item.images?.[0]

  return (
    <Link to={`/off-plan/${item.id}`} className="offplan-card card">
      <div className="offplan-card-image">
        {imageUrl ? (
          <img src={imageUrl} alt={item.name || 'Off-plan project'} loading="lazy" />
        ) : (
          <div className="offplan-card-image-placeholder" aria-hidden>No image</div>
        )}
      </div>
      <div className="offplan-card-body">
        <h3 className="offplan-card-title">{item.name}</h3>
        {item.location && (
          <p className="offplan-card-location">{item.location}</p>
        )}
        {item.developer && (
          <p className="offplan-card-developer">by {item.developer}</p>
        )}
        <div className="offplan-card-footer">
          {item.startingPrice != null && (
            <span className="offplan-card-price">
              From {formatPrice(item.startingPrice, item.currency)}
            </span>
          )}
          {item.completionDate && (
            <span className="offplan-card-date">Handover {item.completionDate}</span>
          )}
        </div>
      </div>
    </Link>
  )
}
