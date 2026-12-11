import { useCallback, useEffect, useMemo, useState } from 'react'
import * as authApi from '../services/authApi.js'
import { getErrorMessage } from '../utils/ticketUtils.js'
import AuthContext from './authContext.js'

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const refreshUser = useCallback(async () => {
    setLoading(true)
    try {
      const response = await authApi.getCurrentUser()
      setUser(response.data.user)
      setError('')
      return response.data.user
    } catch (requestError) {
      if (requestError.response?.status === 401) {
        setUser(null)
        setError('')
        return null
      }
      setError(requestError.response?.data?.message || 'Unable to verify your session.')
      throw requestError
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    let active = true
    authApi.getCurrentUser()
      .then((response) => {
        if (!active) return
        setUser(response.data.user)
        setError('')
      })
      .catch((requestError) => {
        if (!active) return
        if (requestError.response?.status === 401) {
          setUser(null)
          setError('')
        } else {
          setError(getErrorMessage(requestError))
        }
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => { active = false }
  }, [])

  const establishSession = useCallback(async (action, credentials) => {
    setError('')
    const response = await action(credentials)
    setUser(response.data.user)
    return response.data.user
  }, [])

  const login = useCallback((credentials) => establishSession(authApi.login, credentials), [establishSession])
  const register = useCallback((credentials) => establishSession(authApi.register, credentials), [establishSession])

  const logout = useCallback(async () => {
    await authApi.logout()
    setUser(null)
    setError('')
  }, [])

  const value = useMemo(() => ({
    user,
    loading,
    error,
    login,
    register,
    logout,
    refreshUser,
  }), [user, loading, error, login, register, logout, refreshUser])

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
