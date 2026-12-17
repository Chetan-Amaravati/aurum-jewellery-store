import { createContext, useCallback, useContext, useEffect, useState } from 'react'
import axiosClient, { setAccessToken } from '../api/axiosClient'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [token, setToken] = useState(null)
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)

  const clearSession = useCallback(() => {
    setAccessToken(null)
    setToken(null)
    setUser(null)
  }, [])

  const saveSession = useCallback((nextToken, nextUser) => {
    setAccessToken(nextToken)
    setToken(nextToken)
    setUser(nextUser)
  }, [])

  // A refresh cookie restores the short-lived access token after a page reload.
  useEffect(() => {
    let active = true
    axiosClient
      .post('/auth/refresh')
      .then(({ data }) => {
        if (!active) return
        saveSession(data.token, data.user)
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
  }, [clearSession, saveSession])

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

  const logout = async () => {
    try {
      await axiosClient.post('/auth/logout')
    } finally {
      clearSession()
    }
  }

  const updateProfile = async (payload) => {
    const res = await axiosClient.put('/auth/me', payload)
    setUser(res.data)
    return res.data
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
        updateProfile,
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
