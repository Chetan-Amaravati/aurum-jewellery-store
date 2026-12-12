import axios from 'axios'

const TOKEN_KEY = 'aurum_token'

// Central Axios client so every API call shares the same backend base URL and JWT handling
const axiosClient = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:8080/api',
})

axiosClient.interceptors.request.use((config) => {
  const token = localStorage.getItem(TOKEN_KEY)
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

axiosClient.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error?.response?.status
    const requestUrl = error?.config?.url || ''
    const isAuthEndpoint =
      requestUrl.includes('/auth/login') || requestUrl.includes('/auth/register')

    if (status === 401 && !isAuthEndpoint) {
      localStorage.removeItem(TOKEN_KEY)
      localStorage.removeItem('aurum_user')
      window.dispatchEvent(new Event('aurum:unauthorized'))
    }
    return Promise.reject(error)
  }
)

export { TOKEN_KEY }
export default axiosClient
