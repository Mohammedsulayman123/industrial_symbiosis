import axios from 'axios'

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8080/api/v1'

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
})

// Upload document
export const uploadDocument = async (file) => {
  const formData = new FormData()
  formData.append('file', file)
  
  const response = await api.post('/upload', formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  })
  return response.data
}

// Get task status
export const getTaskStatus = async (taskId) => {
  const response = await api.get(`/tasks/${taskId}`)
  return response.data
}

// Get all profiles
export const getProfiles = async () => {
  const response = await api.get('/profiles')
  return response.data
}

// Get profile by ID
export const getProfile = async (profileId) => {
  const response = await api.get(`/profiles/${profileId}`)
  return response.data
}

// Get matches for a profile
export const getMatches = async (profileId) => {
  const response = await api.get(`/profiles/${profileId}/matches`)
  return response.data
}

// Confirm a match
export const confirmMatch = async (matchId) => {
  const response = await api.post(`/matches/${matchId}/confirm`)
  return response.data
}

// Generate test matches
export const generateMatches = async () => {
  const response = await api.post('/matches/generate')
  return response.data
}

// Get match statistics
export const getMatchesStats = async () => {
  const response = await api.get('/matches/stats')
  return response.data
}

// Remove duplicate matches
export const removeDuplicateMatches = async () => {
  const response = await api.post('/matches/remove-duplicates')
  return response.data
}

// Health check
export const healthCheck = async () => {
  const response = await axios.get('http://localhost:8080/health')
  return response.data
}

// Authentication
export const login = async (email, password) => {
  try {
    const response = await api.post('/auth/login', { email, password })
    return response.data
  } catch (error) {
    // If endpoint doesn't exist, throw error for demo mode fallback
    throw error
  }
}

export const register = async (email, password, name, company) => {
  try {
    const response = await api.post('/auth/register', { email, password, name, company })
    return response.data
  } catch (error) {
    // If endpoint doesn't exist, throw error for demo mode fallback
    throw error
  }
}

export const logout = async () => {
  try {
    const response = await api.post('/auth/logout')
    return response.data
  } catch (error) {
    // If endpoint doesn't exist, just return success
    return { success: true }
  }
}

// Add token to requests if available
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('auth_token')
  if (token && token !== 'demo_token') {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

// Handle 401 errors globally - token expired or invalid
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Clear invalid token
      const token = localStorage.getItem('auth_token')
      if (token && token !== 'demo_token') {
        console.warn('Authentication token expired or invalid. Please log in again.')
        localStorage.removeItem('auth_token')
        localStorage.removeItem('user_data')
        // Redirect to login if not already there
        if (window.location.pathname !== '/login' && window.location.pathname !== '/register') {
          window.location.href = '/login'
        }
      }
    }
    return Promise.reject(error)
  }
)

export default api

