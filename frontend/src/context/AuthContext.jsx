import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import * as authApi from '../api/auth'
import { TOKEN_KEY, USER_KEY } from '../api/client'

const AuthContext = createContext(null)

function readStoredUser() {
  try {
    return JSON.parse(localStorage.getItem(USER_KEY))
  } catch {
    return null
  }
}

function storeUser(user) {
  localStorage.setItem(USER_KEY, JSON.stringify(user))
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => (localStorage.getItem(TOKEN_KEY) ? readStoredUser() : null))

  const saveSession = useCallback((data) => {
    localStorage.setItem(TOKEN_KEY, data.access)
    storeUser(data.user)
    setUser(data.user)
  }, [])

  const logout = useCallback(() => {
    localStorage.removeItem(TOKEN_KEY)
    localStorage.removeItem(USER_KEY)
    setUser(null)
  }, [])

  useEffect(() => {
    const handleExpired = () => setUser(null)
    window.addEventListener('auth:logout', handleExpired)
    return () => window.removeEventListener('auth:logout', handleExpired)
  }, [])

  useEffect(() => {
    if (!localStorage.getItem(TOKEN_KEY)) return
    let active = true
    authApi
      .me()
      .then((fresh) => {
        if (active && fresh?.email && localStorage.getItem(TOKEN_KEY)) {
          storeUser(fresh)
          setUser(fresh)
        }
      })
      .catch(() => {})
    return () => {
      active = false
    }
  }, [])

  const login = useCallback(async (credentials) => saveSession(await authApi.login(credentials)), [saveSession])

  const register = useCallback(async (details) => saveSession(await authApi.register(details)), [saveSession])

  const value = useMemo(
    () => ({
      user,
      isAuthenticated: Boolean(user),
      isAdmin: Boolean(user?.is_admin),
      login,
      register,
      logout,
    }),
    [user, login, register, logout],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) throw new Error('useAuth must be used inside AuthProvider')
  return context
}
