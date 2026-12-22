import { firebaseAuth } from './firebase'

const API_URL = import.meta.env.VITE_API_URL ?? ''

async function apiRequest(path, options = {}) {
  const token = await firebaseAuth?.currentUser?.getIdToken()
  const isMultipart = typeof FormData !== 'undefined' && options.body instanceof FormData
  let response
  try {
    response = await fetch(`${API_URL}/api${path}`, {
      ...options,
      headers: {
        ...(!isMultipart ? { 'Content-Type': 'application/json' } : {}),
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...options.headers,
      },
    })
  } catch {
    throw new Error('The Mavenlux API is not reachable. Start npm run dev:api and configure SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, FIREBASE_PROJECT_ID, and GOOGLE_APPLICATION_CREDENTIALS in the server .env before using admin features.')
  }
  const payload = await response.json().catch(() => ({}))
  if (!response.ok) {
    if (!payload.error && response.status >= 500) throw new Error('The Mavenlux API did not start correctly. Add SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY to the server .env, then restart npm run dev:api.')
    const requestError = new Error(payload.error ?? 'Mavenlux could not complete that request.')
    requestError.code = payload.code
    throw requestError
  }
  return payload
}

export const storeApi = {
  getProducts: (params = {}) => {
    const query = new URLSearchParams(params).toString()
    return apiRequest(`/products${query ? `?${query}` : ''}`)
  },
  getProduct: (id) => apiRequest(`/products/${encodeURIComponent(id)}`),
  createOrder: (order) => apiRequest('/orders', { method: 'POST', body: JSON.stringify(order) }),
  getMyOrders: () => apiRequest('/orders/mine'),
  saveNotificationToken: (token) => apiRequest('/notifications/token', {
    method: 'POST',
    body: JSON.stringify({ token }),
  }),
  getAdminOverview: () => apiRequest('/admin/overview'),
  uploadProductImage: async (file) => {
    const form = new FormData()
    form.append('image', file)
    const result = await apiRequest('/admin/uploads', { method: 'POST', body: form })
    return result.url
  },
  createProduct: (product) => apiRequest('/admin/products', { method: 'POST', body: JSON.stringify(product) }),
  updateProduct: (id, updates) => apiRequest(`/admin/products/${encodeURIComponent(id)}`, { method: 'PATCH', body: JSON.stringify(updates) }),
  updateOrderStatus: (id, status) => apiRequest(`/admin/orders/${encodeURIComponent(id)}/status`, { method: 'PATCH', body: JSON.stringify({ status }) }),
}
