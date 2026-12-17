import axios from 'axios'

let accessToken = null

const setAccessToken = (token) => {
  accessToken = token
}

const getAccessToken = () => accessToken

// Central Axios client so every API call shares the same backend base URL and JWT handling
const axiosClient = axios.create({
  baseURL: import.meta.env.PROD ? '/api' : (import.meta.env.VITE_API_URL || 'http://localhost:8080/api'),
  withCredentials: true,
  timeout: 15000,
})

axiosClient.interceptors.request.use((config) => {
  const token = getAccessToken()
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
      setAccessToken(null)
      window.dispatchEvent(new Event('aurum:unauthorized'))
    }
    return Promise.reject(error)
  }
)

export { getAccessToken, setAccessToken }
export default axiosClient
