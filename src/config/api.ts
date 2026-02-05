/**
 * API configuration for Home Crown Real Estate.
 * Set VITE_API_BASE_URL in .env (e.g. https://api.example.com or /api).
 * Set VITE_WOW_SECRET_KEY if your API requires X-INTERNAL-KEY.
 *
 * Off-plan uses Remapp API (POST, Bearer token):
 * Set VITE_REMAPP_BASE_URL (default https://my.remapp.ae/api/public) and VITE_REMAPP_TOKEN.
 */
export const API_CONFIG = {
  baseURL: (import.meta.env.VITE_API_BASE_URL ?? '/api').replace(/\/$/, ''),
  headers: {
    'Content-Type': 'application/json',
    ...(import.meta.env.VITE_WOW_SECRET_KEY && {
      'X-INTERNAL-KEY': import.meta.env.VITE_WOW_SECRET_KEY,
    }),
  },
  endpoints: {
    properties: 'api/properties',
    offPlan: 'api/projects',
  },
} as const

/** Remapp off-plan API (POST, Bearer auth). */
export const REMAPP_CONFIG = {
  baseURL: (import.meta.env.VITE_REMAPP_BASE_URL ?? 'https://my.remapp.ae/api/public').replace(/\/$/, ''),
  token: import.meta.env.VITE_REMAPP_TOKEN ?? '',
  endpoints: {
    projectList: 'websites_project_list',
    projectDetail: 'websites_project_detail',
    filters: 'project/filters',
  },
} as const

export function getRemappProjectListUrl(): string {
  return `${REMAPP_CONFIG.baseURL}/${REMAPP_CONFIG.endpoints.projectList}`
}

export function getRemappProjectDetailUrl(): string {
  return `${REMAPP_CONFIG.baseURL}/${REMAPP_CONFIG.endpoints.projectDetail}`
}

export function getRemappFiltersUrl(): string {
  return `${REMAPP_CONFIG.baseURL}/${REMAPP_CONFIG.endpoints.filters}`
}

/** Join baseURL + path with a single slash (avoids /apiapi/ or missing slash). */
function joinPath(base: string, path: string): string {
  const p = path.replace(/^\//, '')
  return base ? `${base}/${p}` : `/${p}`
}

export function getPropertiesUrl(): string {
  return joinPath(API_CONFIG.baseURL, API_CONFIG.endpoints.properties)
}

export function getPropertyByIdUrl(id: string): string {
  return joinPath(API_CONFIG.baseURL, `${API_CONFIG.endpoints.properties}/${id}`)
}

export function getOffPlanUrl(): string {
  return joinPath(API_CONFIG.baseURL, API_CONFIG.endpoints.offPlan)
}

export function getOffPlanByIdUrl(id: string): string {
  return joinPath(API_CONFIG.baseURL, `${API_CONFIG.endpoints.offPlan}/${id}`)
}
