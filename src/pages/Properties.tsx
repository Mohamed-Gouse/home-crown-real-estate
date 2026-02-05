import { useEffect, useState, useMemo } from 'react'
import { fetchProperties } from '../services/api'
import type { Property } from '../types'
import PropertyCard from '../components/PropertyCard'
import './Properties.css'

const PAGE_SIZE = 30

type SortOption = 'price-asc' | 'price-desc' | 'newest' | 'area-asc' | 'area-desc'

function sortProperties(list: Property[], sortBy: SortOption): Property[] {
  const arr = [...list]
  switch (sortBy) {
    case 'price-asc':
      return arr.sort((a, b) => (a.price ?? 0) - (b.price ?? 0))
    case 'price-desc':
      return arr.sort((a, b) => (b.price ?? 0) - (a.price ?? 0))
    case 'newest':
      return arr.sort((a, b) => {
        const da = a.listedAt ? new Date(a.listedAt).getTime() : 0
        const db = b.listedAt ? new Date(b.listedAt).getTime() : 0
        return db - da
      })
    case 'area-asc':
      return arr.sort((a, b) => (a.area ?? 0) - (b.area ?? 0))
    case 'area-desc':
      return arr.sort((a, b) => (b.area ?? 0) - (a.area ?? 0))
    default:
      return arr
  }
}

type ListingFilter = 'all' | 'sale' | 'rent'

export default function Properties() {
  const [allProperties, setAllProperties] = useState<Property[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [listingFilter, setListingFilter] = useState<ListingFilter>('all')
  const [typeFilter, setTypeFilter] = useState<string>('')
  const [sortBy, setSortBy] = useState<SortOption>('newest')
  const [page, setPage] = useState(1)

  useEffect(() => {
    let cancelled = false
    setLoading(true)
    setError(null)
    fetchProperties()
      .then((list) => {
        if (!cancelled) setAllProperties(list)
      })
      .catch((e) => {
        if (!cancelled) setError(e.message)
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })
    return () => { cancelled = true }
  }, [])

  const filteredSorted = useMemo(() => {
    let list = allProperties
    if (listingFilter !== 'all') {
      list = list.filter((p) => p.listingType === listingFilter)
    }
    if (typeFilter) {
      list = list.filter((p) => (p.type ?? '').toLowerCase() === typeFilter.toLowerCase())
    }
    return sortProperties(list, sortBy)
  }, [allProperties, listingFilter, typeFilter, sortBy])

  const totalFiltered = filteredSorted.length
  const totalPages = Math.max(1, Math.ceil(totalFiltered / PAGE_SIZE))
  const paginated = useMemo(() => {
    const start = (page - 1) * PAGE_SIZE
    return filteredSorted.slice(start, start + PAGE_SIZE)
  }, [filteredSorted, page])

  useEffect(() => {
    setPage(1)
  }, [listingFilter, typeFilter, sortBy])

  const hasPrev = page > 1
  const hasNext = page < totalPages

  const pageTitle =
    listingFilter === 'sale'
      ? 'Properties for Sale'
      : listingFilter === 'rent'
        ? 'Properties for Rent'
        : 'Properties'
  const pageSubtitle =
    listingFilter === 'sale'
      ? 'Explore our selection of premium properties for sale.'
      : listingFilter === 'rent'
        ? 'Explore our selection of premium properties for rent.'
        : 'Explore our selection of premium properties for sale and rent.'

  return (
    <div className="page properties-page">
      <header className="page-header">
        <h1 className="page-title">{pageTitle}</h1>
        <p className="page-subtitle">{pageSubtitle}</p>
        <div className="filters">
          <select
            value={listingFilter}
            onChange={(e) => setListingFilter(e.target.value as ListingFilter)}
            className="filter-select"
            aria-label="Filter by listing type"
          >
            <option value="all">All listings</option>
            <option value="sale">For Sale</option>
            <option value="rent">For Rent</option>
          </select>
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
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as SortOption)}
            className="filter-select"
            aria-label="Sort by"
          >
            <option value="newest">Newest</option>
            <option value="price-asc">Price: Low to High</option>
            <option value="price-desc">Price: High to Low</option>
            <option value="area-asc">Area: Low to High</option>
            <option value="area-desc">Area: High to Low</option>
          </select>
        </div>
      </header>

      {loading && <div className="loading">Loading properties…</div>}
      {error && (
        <div className="error-message">
          Failed to load properties. Check your API and VITE_API_BASE_URL in .env.
        </div>
      )}
      {!loading && !error && allProperties.length === 0 && (
        <div className="empty-state">
          <p>No properties available.</p>
        </div>
      )}
      {!loading && !error && allProperties.length > 0 && filteredSorted.length === 0 && (
        <div className="empty-state">
          <p>No properties match your criteria.</p>
        </div>
      )}
      {!loading && paginated.length > 0 && (
        <>
          <p className="properties-count">
            Showing {(page - 1) * PAGE_SIZE + 1}–{Math.min(page * PAGE_SIZE, totalFiltered)} of {totalFiltered} properties
          </p>
          <div className="property-grid">
            {paginated.map((p, i) => (
              <PropertyCard key={p.id || `property-${i}`} property={p} />
            ))}
          </div>
          <nav className="pagination" aria-label="Property list pagination">
            <div className="pagination-info">
              Page {page} of {totalPages}
            </div>
            <div className="pagination-buttons">
              <button
                type="button"
                className="btn btn-secondary"
                disabled={!hasPrev}
                onClick={() => setPage((p) => p - 1)}
                aria-label="Previous page"
              >
                Previous
              </button>
              <button
                type="button"
                className="btn btn-primary"
                disabled={!hasNext}
                onClick={() => setPage((p) => p + 1)}
                aria-label="Next page"
              >
                Next
              </button>
            </div>
          </nav>
        </>
      )}
    </div>
  )
}
