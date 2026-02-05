import type { Property, OffPlan, ApiListResponse, ApiSingleResponse } from '../types'
import {
  API_CONFIG,
  REMAPP_CONFIG,
  getPropertiesUrl,
  getPropertyByIdUrl,
  getRemappProjectListUrl,
  getRemappProjectDetailUrl,
  getRemappFiltersUrl,
} from '../config/api'
import { normalizeProperty, normalizeRemappProject } from '../utils/normalize'

/** Build full URL so we can safely add search params (works for relative or absolute baseURL). */
function toAbsoluteUrl(pathUrl: string): string {
  if (pathUrl.startsWith('http')) return pathUrl
  const base = typeof window !== 'undefined' ? window.location.origin : ''
  return `${base}${pathUrl.startsWith('/') ? pathUrl : `/${pathUrl}`}`
}

async function fetchApi<T>(url: string, options?: RequestInit): Promise<T> {
  const res = await fetch(url, {
    ...options,
    headers: {
      ...API_CONFIG.headers,
      ...options?.headers,
    },
  })
  if (!res.ok) {
    throw new Error(`API error: ${res.status} ${res.statusText}`)
  }
  return res.json() as Promise<T>
}

export async function fetchProperties(params?: {
  page?: number
  limit?: number
  type?: string
  minPrice?: number
  maxPrice?: number
}): Promise<Property[]> {
  const fullUrl = toAbsoluteUrl(getPropertiesUrl())
  const url = new URL(fullUrl)
  if (params?.page != null) url.searchParams.set('page', String(params.page))
  if (params?.limit != null) url.searchParams.set('limit', String(params.limit))
  if (params?.type) url.searchParams.set('type', params.type)
  if (params?.minPrice != null) url.searchParams.set('minPrice', String(params.minPrice))
  if (params?.maxPrice != null) url.searchParams.set('maxPrice', String(params.maxPrice))
  const data = await fetchApi<ApiListResponse<Record<string, unknown>> | Record<string, unknown>[]>(url.toString())
  const list = Array.isArray(data) ? data : data.data ?? []
  return list.map((item) => normalizeProperty(item as Record<string, unknown>))
}

export async function fetchPropertyById(id: string): Promise<Property> {
  const res = await fetchApi<ApiSingleResponse<Record<string, unknown>> | Record<string, unknown>>(getPropertyByIdUrl(id))
  console.log(res);
  const raw = ('data' in res ? res.data : res) as Record<string, unknown>
  return normalizeProperty(raw)
}

/** Remapp off-plan: POST with Bearer token. Returns list from response (data, data.projects, or projects). */
function fetchRemapp<T>(url: string, body: Record<string, unknown>): Promise<T> {
  const token = REMAPP_CONFIG.token
  if (!token) {
    return Promise.reject(new Error('VITE_REMAPP_TOKEN is required for off-plan. Set it in .env'))
  }
  return fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(body),
  }).then(async (res) => {
    const text = await res.text()
    if (!res.ok) {
      throw new Error(`Remapp API error: ${res.status} ${res.statusText}. ${text.slice(0, 200)}`)
    }
    try {
      return JSON.parse(text) as T
    } catch {
      throw new Error('Remapp API returned non-JSON response')
    }
  })
}

/** Try to get an array of projects from various response shapes. */
function getArray(obj: unknown): Record<string, unknown>[] | null {
  if (!Array.isArray(obj)) return null
  return obj as unknown as Record<string, unknown>[]
}

/** Extract project list from Remapp response (handles multiple response shapes). */
function extractRemappProjectList(res: Record<string, unknown>): Record<string, unknown>[] {
  if (Array.isArray(res)) return res as Record<string, unknown>[]

  const data = res.data
  if (Array.isArray(data)) return data as unknown as Record<string, unknown>[]

  const dataObj = data && typeof data === 'object' ? (data as Record<string, unknown>) : null
  if (dataObj) {
    const fromData =
      getArray(dataObj.projects) ??
      getArray(dataObj.data) ??
      getArray(dataObj.items) ??
      getArray(dataObj.results) ??
      getArray(dataObj.list) ??
      getArray(dataObj.records)
    if (fromData?.length) return fromData
  }

  const topLevel =
    getArray(res.projects) ??
    getArray(res.items) ??
    getArray(res.results) ??
    getArray(res.list) ??
    getArray(res.records)
  if (topLevel?.length) return topLevel

  return []
}

export async function fetchOffPlan(params?: {
  page?: number
  limit?: number
  title?: string
  completion_date?: string
  price_min?: number
  price_max?: number
  area_min?: number
  area_max?: number
  property_type?: string | string[]
  status?: string
  beds?: number
  baths?: number
  city_id?: string
  district_id?: number
  developer_id?: number
  developer_name?: string
  city_name?: string
  district_name?: string
}): Promise<OffPlan[]> {
  const body: Record<string, unknown> = {
    per_page: params?.limit ?? 'all',
  }
  if (params?.title != null) body.title = params.title
  if (params?.completion_date != null) body.completion_date = params.completion_date
  if (params?.price_min != null) body.price_min = params.price_min
  if (params?.price_max != null) body.price_max = params.price_max
  if (params?.area_min != null) body.area_min = params.area_min
  if (params?.area_max != null) body.area_max = params.area_max
  if (params?.property_type != null) body.property_type = params.property_type
  if (params?.status != null) body.status = params.status
  if (params?.beds != null) body.beds = params.beds
  if (params?.baths != null) body.baths = params.baths
  if (params?.city_id != null) body.city_id = params.city_id
  if (params?.district_id != null) body.district_id = params.district_id
  if (params?.developer_id != null) body.developer_id = params.developer_id
  if (params?.developer_name != null) body.developer_name = params.developer_name
  if (params?.city_name != null) body.city_name = params.city_name
  if (params?.district_name != null) body.district_name = params.district_name

  const res = await fetchRemapp<Record<string, unknown>>(getRemappProjectListUrl(), body)
  const list = extractRemappProjectList(res)
  if (list.length === 0 && import.meta.env.DEV) {
    console.debug('[Remapp] No projects in response. Response keys:', Object.keys(res), 'Sample:', JSON.stringify(res).slice(0, 500))
  }
  return list.map((item) => normalizeRemappProject(item))
}

export async function fetchOffPlanById(id: string): Promise<OffPlan> {
  const res = await fetchRemapp<Record<string, unknown>>(getRemappProjectDetailUrl(), {
    fk_project_id: id,
  })
  console.log(res);
  const raw = (res.data ?? res.project ?? res) as Record<string, unknown>
  return normalizeRemappProject(raw)
}

/** Remapp project filters (for filter dropdowns). POST with auth, optional body. */
export async function fetchOffPlanFilters(): Promise<Record<string, unknown>> {
  return fetchRemapp<Record<string, unknown>>(getRemappFiltersUrl(), {})
}
