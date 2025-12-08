import { createContext, useContext, useState, useEffect } from 'react'
import { login as loginAPI, register as registerAPI, logout as logoutAPI } from '../services/api'

const AuthContext = createContext(null)

export const useAuth = () => {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null)
  const [isLoading, setIsLoading] = useState(true)
  const [backendAvailable, setBackendAvailable] = useState(null) // null = unknown, true = available, false = unavailable

  useEffect(() => {
    // Check for stored auth token
    const token = localStorage.getItem('auth_token')
    const userData = localStorage.getItem('user_data')
    
    if (token && userData) {
      try {
        setUser(JSON.parse(userData))
      } catch (error) {
        console.error('Error parsing user data:', error)
        localStorage.removeItem('auth_token')
        localStorage.removeItem('user_data')
      }
    }
    
    // Check if backend is available
    checkBackendAvailability()
    setIsLoading(false)
  }, [])

  const checkBackendAvailability = async () => {
    try {
      const response = await fetch('http://localhost:8080/health')
      if (response.ok) {
        setBackendAvailable(true)
      } else {
        setBackendAvailable(false)
      }
    } catch (error) {
      setBackendAvailable(false)
    }
  }

  const login = async (email, password) => {
    try {
      // Try to call the actual API
      const response = await loginAPI(email, password)
      
      // Backend is available if we got a successful response
      setBackendAvailable(true)
      
      // Backend returns: { token, user: { id, email, name, company }, message }
      const userData = {
        id: response.user?.id,
        email: response.user?.email || email,
        name: response.user?.name || email.split('@')[0],
        company: response.user?.company || 'Unknown Company'
      }
      
      localStorage.setItem('auth_token', response.token)
      localStorage.setItem('user_data', JSON.stringify(userData))
      setUser(userData)
      
      return response
    } catch (error) {
      console.log('Login error:', error)
      console.log('Error response:', error.response)
      console.log('Error status:', error.response?.status)
      
      // IMPORTANT: Check authentication errors FIRST (401, 403) - these should NEVER use demo mode
      if (error.response) {
        const status = error.response.status
        
        // Authentication/Authorization errors - user doesn't exist or wrong password
        if (status === 401 || status === 403) {
          const errorMessage = error.response.data?.error || 'Invalid email or password'
          throw new Error(errorMessage)
        }
        
        // Validation errors
        if (status === 400) {
          const errorMessage = error.response.data?.error || 'Invalid input'
          throw new Error(errorMessage)
        }
        
        // If we get any other response status, throw the error (don't use demo mode)
        if (status >= 400) {
          const errorMessage = error.response.data?.error || `Request failed with status ${status}`
          throw new Error(errorMessage)
        }
      }

      // Only use demo mode if there's NO response AND backend is confirmed unavailable
      // This means the backend is completely unavailable
      const isTrueNetworkError = 
        !error.response && (
          error.code === 'ERR_NETWORK' ||
          error.code === 'ECONNREFUSED' ||
          error.message?.includes('Network Error') ||
          error.message?.includes('network') ||
          error.message?.includes('Failed to fetch')
        )

      // Only allow demo mode if backend is confirmed unavailable
      // If backend was available before, don't use demo mode even on network errors
      if (isTrueNetworkError && backendAvailable === false) {
        // Demo mode - only if backend is confirmed unavailable
        console.warn('Backend unavailable, using demo mode. This should only happen in development.')
        const userData = {
          email: email,
          name: email.split('@')[0],
          company: 'Demo Company'
        }
        localStorage.setItem('auth_token', 'demo_token')
        localStorage.setItem('user_data', JSON.stringify(userData))
        setUser(userData)
        return { success: true }
      }
      
      // If backend was available, update status and throw error
      if (isTrueNetworkError && backendAvailable === true) {
        setBackendAvailable(false)
      }
      
      // For any other error, throw it
      throw error
    }
  }

  const register = async (email, password, name, company) => {
    try {
      const response = await registerAPI(email, password, name, company)
      
      // Backend is available if we got a successful response
      setBackendAvailable(true)
      
      // Backend returns: { token, user: { id, email, name, company }, message }
      const userData = {
        id: response.user?.id,
        email: response.user?.email || email,
        name: response.user?.name || name,
        company: response.user?.company || company
      }
      
      localStorage.setItem('auth_token', response.token)
      localStorage.setItem('user_data', JSON.stringify(userData))
      setUser(userData)
      
      return response
    } catch (error) {
      console.log('Register error:', error)
      console.log('Error response:', error.response)
      console.log('Error status:', error.response?.status)
      
      // IMPORTANT: Check all error responses FIRST - these should NEVER use demo mode
      if (error.response) {
        const status = error.response.status
        
        // Conflict error - user already exists
        if (status === 409) {
          const errorMessage = error.response.data?.error || 'User with this email already exists'
          throw new Error(errorMessage)
        }

        // Validation errors
        if (status === 400) {
          const errorMessage = error.response.data?.error || 'Invalid input. Please check your information.'
          throw new Error(errorMessage)
        }
        
        // Authentication errors
        if (status === 401 || status === 403) {
          const errorMessage = error.response.data?.error || 'Authentication failed'
          throw new Error(errorMessage)
        }
        
        // If we get any other response status, throw the error (don't use demo mode)
        if (status >= 400) {
          const errorMessage = error.response.data?.error || `Request failed with status ${status}`
          throw new Error(errorMessage)
        }
      }

      // Only use demo mode if there's NO response AND backend is confirmed unavailable
      // This means the backend is completely unavailable
      const isTrueNetworkError = 
        !error.response && (
          error.code === 'ERR_NETWORK' ||
          error.code === 'ECONNREFUSED' ||
          error.message?.includes('Network Error') ||
          error.message?.includes('network') ||
          error.message?.includes('Failed to fetch')
        )

      // Only allow demo mode if backend is confirmed unavailable
      // If backend was available before, don't use demo mode even on network errors
      if (isTrueNetworkError && backendAvailable === false) {
        // Demo mode - only if backend is confirmed unavailable
        console.warn('Backend unavailable, using demo mode. This should only happen in development.')
        const userData = {
          email: email,
          name: name,
          company: company
        }
        localStorage.setItem('auth_token', 'demo_token')
        localStorage.setItem('user_data', JSON.stringify(userData))
        setUser(userData)
        return { success: true }
      }
      
      // If backend was available, update status and throw error
      if (isTrueNetworkError && backendAvailable === true) {
        setBackendAvailable(false)
      }
      
      // For any other error, throw it
      throw error
    }
  }

  const logout = async () => {
    try {
      await logoutAPI()
    } catch (error) {
      console.error('Logout error:', error)
    } finally {
      localStorage.removeItem('auth_token')
      localStorage.removeItem('user_data')
      setUser(null)
    }
  }

  const value = {
    user,
    login,
    register,
    logout,
    isLoading,
    isAuthenticated: !!user
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

