const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8080/api'
const BACKEND_ORIGIN = API_URL.replace(/\/api\/?$/, '')

/**
 * Formats a numeric INR price cleanly using Indian numbering (e.g. ₹1,48,500).
 */
export function formatInr(amount) {
  const num = Number(amount || 0)
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(num)
}

/**
 * Resolves relative backend upload paths (/uploads/...) against the API server origin.
 */
export function resolveAssetUrl(path) {
  if (!path) return ''
  if (path.startsWith('http://') || path.startsWith('https://')) {
    return path
  }
  return `${BACKEND_ORIGIN}${path.startsWith('/') ? path : `/${path}`}`
}

/**
 * Extracts a human-friendly message from an Axios error response.
 */
export function getErrorMessage(error, fallback = 'Something went wrong. Please try again.') {
  const data = error?.response?.data
  if (data?.errors && typeof data.errors === 'object') {
    const firstFieldError = Object.values(data.errors)[0]
    if (firstFieldError) return String(firstFieldError)
  }
  if (data?.message) return data.message
  return error?.message || fallback
}
