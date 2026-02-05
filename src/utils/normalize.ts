import type { Property, OffPlan } from '../types'

type Raw = Record<string, unknown>

function toNum(v: unknown): number | undefined {
  if (typeof v === 'number' && !Number.isNaN(v)) return v
  if (typeof v === 'string') {
    const n = parseFloat(v)
    return Number.isNaN(n) ? undefined : n
  }
  return undefined
}

function toStr(v: unknown): string {
  if (v == null) return ''
  if (typeof v === 'string') return v
  if (typeof v === 'number') return String(v)
  return ''
}

/** Extract display string from API field that may be string or object with name. */
function toStringOrName(v: unknown): string {
  if (v == null) return ''
  if (typeof v === 'string') return v
  if (typeof v === 'object' && v !== null && 'name' in v) return toStr((v as Raw).name)
  return ''
}

/** Normalize backend property response to our Property shape (ids/numbers/arrays safe for UI). */
export function normalizeProperty(raw: Raw): Property {
  const propertyType = raw.property_type as Raw | undefined
  const typeTitle = propertyType && typeof propertyType === 'object' && 'title' in propertyType
    ? toStr(propertyType.title)
    : toStr(raw.type ?? raw.property_type)

  const propertyImages = raw.property_images as unknown[] | undefined
  const images: string[] = []
  if (Array.isArray(propertyImages)) {
    for (const img of propertyImages) {
      const o = img as Raw
      const url = toStr(o.large ?? o.medium ?? o.image ?? o.url ?? o.thumb ?? o.thumbnail)
      if (url) images.push(url)
    }
  }
  if (images.length === 0 && raw.thumbnail) images.push(toStr(raw.thumbnail))

  const amenities = raw.amenities as unknown[] | undefined
  const features: string[] = Array.isArray(amenities)
    ? amenities.map((a) => (typeof a === 'object' && a !== null && 'title' in (a as Raw) ? toStr((a as Raw).title) : toStr(a)))
    : []

  const bedroomsNum = toNum(raw.bedrooms)
  const bedroomsLabel = bedroomsNum == null && raw.bedrooms != null
    ? String(raw.bedrooms).replace(/^\w/, (c) => c.toUpperCase())
    : undefined

  let description = toStr(raw.description ?? raw.short_description)
  if (description) {
    description = description.replace(/\bWOW\s+Properties\b/gi, 'Home Crown')
  }

  const listingTypeRaw = toStr(raw.listing_type ?? raw.listingType).toLowerCase()
  const listingType = listingTypeRaw === 'rent' ? 'rent' : listingTypeRaw === 'sale' ? 'sale' : undefined

  return {
    id: toStr(raw.id ?? raw.slug),
    title: toStr(raw.title),
    subTitle: toStr(raw.sub_title) || undefined,
    description: description || undefined,
    price: toNum(raw.price) ?? 0,
    currency: toStr(raw.currency || 'AED'),
    type: typeTitle || undefined,
    listingType: listingType ?? undefined,
    bedrooms: bedroomsNum ?? undefined,
    bedroomsLabel: bedroomsLabel || undefined,
    bathrooms: toNum(raw.bathrooms),
    area: toNum(raw.area),
    location: toStr(raw.location_address ?? raw.state ?? raw.location),
    address: toStr(raw.location_address ?? raw.address),
    images: images.length ? images : undefined,
    features: features.length ? features : undefined,
    status: toStr(raw.status),
    listedAt: toStr(raw.updated_at ?? raw.listedAt),
  }
}

/** Normalize backend off-plan response to our OffPlan shape (developer as string). */
export function normalizeOffPlan(raw: Raw): OffPlan {
  const imgs = raw.images ?? raw.property_images
  const images: string[] = []
  if (Array.isArray(imgs)) {
    for (const img of imgs) {
      const o = typeof img === 'object' && img !== null ? (img as Raw) : null
      const url = o ? toStr(o.image ?? o.url ?? o.large ?? o.thumbnail) : toStr(img)
      if (url) images.push(url)
    }
  }
  if (images.length === 0 && raw.thumbnail) images.push(toStr(raw.thumbnail))

  const developer = raw.developer != null
    ? toStringOrName(raw.developer)
    : ''

  const amenities = raw.amenities as unknown[] | undefined
  const amenitiesList: string[] = Array.isArray(amenities)
    ? amenities.map((a) => (typeof a === 'object' && a !== null && 'title' in (a as Raw) ? toStr((a as Raw).title) : toStr(a)))
    : []

  return {
    id: toStr(raw.id ?? raw.slug),
    name: toStr(raw.name ?? raw.title),
    description: toStr(raw.description),
    developer: developer || undefined,
    location: toStr(raw.location ?? raw.location_address ?? raw.state),
    completionDate: toStr(raw.completion_date ?? raw.completionDate),
    startingPrice: toNum(raw.starting_price ?? raw.startingPrice),
    currency: toStr(raw.currency || 'AED'),
    images: images.length ? images : undefined,
    units: toNum(raw.units),
    amenities: amenitiesList.length ? amenitiesList : undefined,
  }
}

/** Collect image URLs from Remapp detail `images` object (feature, interior, general, exterior, other). */
function imagesFromRemappImagesObj(imagesObj: unknown): string[] {
  const out: string[] = []
  if (!imagesObj || typeof imagesObj !== 'object') return out
  const o = imagesObj as Record<string, unknown>
  const feature = toStr(o.feature)
  if (feature) out.push(feature)
  const keys = ['interior', 'general', 'exterior', 'other'] as const
  for (const key of keys) {
    const arr = o[key]
    if (Array.isArray(arr)) {
      for (const img of arr) {
        const url = typeof img === 'string' ? img : toStr((img as Raw)?.url ?? (img as Raw)?.image)
        if (url && !out.includes(url)) out.push(url)
      }
    }
  }
  return out
}

/** Normalize Remapp API project (websites_project_list / websites_project_detail) to OffPlan. */
export function normalizeRemappProject(raw: Raw): OffPlan {
  const images: string[] = []

  // Detail API: all_images is full array of URLs
  const allImages = raw.all_images as string[] | undefined
  if (Array.isArray(allImages)) {
    for (const url of allImages) {
      const s = toStr(url)
      if (s) images.push(s)
    }
  }

  if (images.length === 0) {
    // Detail API: images object with feature, interior, general, exterior, other
    const imagesObj = raw.images
    if (imagesObj && typeof imagesObj === 'object' && !Array.isArray(imagesObj)) {
      const fromObj = imagesFromRemappImagesObj(imagesObj)
      fromObj.forEach((url) => { if (url && !images.includes(url)) images.push(url) })
    }
  }

  if (images.length === 0) {
    const featureImage = toStr(raw.feature_image)
    if (featureImage) images.push(featureImage)
    const imgs = raw.property_images ?? raw.gallery ?? raw.project_images
    if (Array.isArray(imgs)) {
      for (const img of imgs) {
        const o = typeof img === 'object' && img !== null ? (img as Raw) : null
        const url = o ? toStr(o.image ?? o.url ?? o.large ?? o.thumbnail ?? o.path) : toStr(img)
        if (url && !images.includes(url)) images.push(url)
      }
    }
    const singleImage = toStr(raw.image ?? raw.thumbnail ?? raw.main_image ?? raw.cover_image)
    if (singleImage) images.push(singleImage)
  }

  const developer = raw.developer != null
    ? toStringOrName(raw.developer)
    : toStr(raw.developer_name)

  // Detail API: amenities_and_features.features_names, amenities; or facilities[].name
  let amenitiesList: string[] = []
  const af = raw.amenities_and_features as Raw | undefined
  if (af && typeof af === 'object') {
    const featuresNames = af.features_names as unknown[]
    if (Array.isArray(featuresNames)) amenitiesList = featuresNames.map((x) => toStr(x))
    if (amenitiesList.length === 0 && Array.isArray(af.amenities)) {
      amenitiesList = (af.amenities as unknown[]).map((a) =>
        typeof a === 'object' && a !== null && (a as Raw).name != null ? toStr((a as Raw).name) : toStr(a))
    }
  }
  if (amenitiesList.length === 0) {
    const amenities = raw.amenities as unknown[] | undefined
    if (Array.isArray(amenities)) {
      amenitiesList = amenities.map((a) => (typeof a === 'object' && a !== null && 'title' in (a as Raw) ? toStr((a as Raw).title) : typeof a === 'object' && a !== null && 'name' in (a as Raw) ? toStr((a as Raw).name) : toStr(a)))
    }
  }
  if (amenitiesList.length === 0 && Array.isArray(raw.facilities)) {
    amenitiesList = (raw.facilities as Raw[]).map((f) => toStr(f.name ?? f.title))
  }

  // Detail: expected_completion_date; list: expected_delivery_date
  const completionDate = raw.expected_completion_date ?? raw.expected_delivery_date ?? raw.completion_date ?? raw.completionDate ?? raw.expected_completion
  const dateStr = typeof completionDate === 'string' ? completionDate : completionDate != null && typeof (completionDate as Raw) === 'object' ? toStr((completionDate as Raw).date ?? (completionDate as Raw).value) : ''

  // Detail: project_location, price_start; list: location, min_price
  return {
    id: toStr(raw.id ?? raw.pk_project_id ?? raw.fk_project_id ?? raw.slug),
    name: toStr(raw.title ?? raw.name ?? raw.project_name),
    description: toStr(raw.description ?? raw.short_description),
    developer: developer || undefined,
    location: toStr(raw.project_location ?? raw.location ?? raw.district_name ?? raw.city_name ?? raw.city ?? raw.district ?? raw.address),
    completionDate: dateStr || undefined,
    startingPrice: toNum(raw.price_start ?? raw.min_price ?? raw.price ?? raw.starting_price ?? raw.price_min),
    currency: toStr(raw.currency || 'AED'),
    images: images.length ? images : undefined,
    units: toNum(raw.units ?? raw.total_units ?? raw.total_properties),
    amenities: amenitiesList.length ? amenitiesList : undefined,
  }
}
