import { createContext, useCallback, useContext, useEffect, useState } from 'react'
import axiosClient, { TOKEN_KEY } from '../api/axiosClient'

const USER_KEY = 'aurum_user'
const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem(TOKEN_KEY))
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem(USER_KEY)
    try {
      return saved ? JSON.parse(saved) : null
    } catch {
      return null
    }
  })
  const [loading, setLoading] = useState(() => Boolean(localStorage.getItem(TOKEN_KEY)))

  const clearSession = useCallback(() => {
    localStorage.removeItem(TOKEN_KEY)
    localStorage.removeItem(USER_KEY)
    setToken(null)
    setUser(null)
  }, [])

  const saveSession = useCallback((nextToken, nextUser) => {
    localStorage.setItem(TOKEN_KEY, nextToken)
    localStorage.setItem(USER_KEY, JSON.stringify(nextUser))
    setToken(nextToken)
    setUser(nextUser)
  }, [])

  // Re-verify stored JWT on page load so login persists safely across refreshes
  useEffect(() => {
    if (!token) {
      setLoading(false)
      return
    }
    let active = true
    axiosClient
      .get('/auth/me')
      .then((res) => {
        if (!active) return
        setUser(res.data)
        localStorage.setItem(USER_KEY, JSON.stringify(res.data))
      })
      .catch(() => {
        if (active) clearSession()
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [token, clearSession])

  useEffect(() => {
    const handleUnauthorized = () => clearSession()
    window.addEventListener('aurum:unauthorized', handleUnauthorized)
    return () => window.removeEventListener('aurum:unauthorized', handleUnauthorized)
  }, [clearSession])

  const login = async (credentials) => {
    const res = await axiosClient.post('/auth/login', credentials)
    saveSession(res.data.token, res.data.user)
    return res.data.user
  }

  const register = async (payload) => {
    const res = await axiosClient.post('/auth/register', payload)
    saveSession(res.data.token, res.data.user)
    return res.data.user
  }

  const logout = () => {
    clearSession()
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        loading,
        isAuthenticated: Boolean(user && token),
        isAdmin: user?.role === 'ADMIN',
        login,
        register,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) {
    throw new Error('useAuth must be used inside AuthProvider')
  }
  return ctx
}
