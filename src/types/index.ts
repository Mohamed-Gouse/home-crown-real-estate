export interface Property {
  id: string
  title: string
  subTitle?: string
  description?: string
  price: number
  currency?: string
  type?: string // e.g. villa, apartment, land
  listingType?: 'sale' | 'rent' // sale or rent
  bedrooms?: number
  bedroomsLabel?: string // e.g. "Studio" when bedrooms is not numeric
  bathrooms?: number
  area?: number // sqm
  location?: string
  address?: string
  images?: string[]
  features?: string[]
  status?: string
  listedAt?: string
  [key: string]: unknown
}

export interface OffPlan {
  id: string
  name: string
  description?: string
  developer?: string
  location?: string
  completionDate?: string
  startingPrice?: number
  currency?: string
  images?: string[]
  units?: number
  amenities?: string[]
  [key: string]: unknown
}

export interface ApiListResponse<T> {
  data: T[]
  total?: number
  page?: number
  limit?: number
}

export interface ApiSingleResponse<T> {
  data: T
}
