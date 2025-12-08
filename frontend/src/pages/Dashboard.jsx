import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { getProfiles, healthCheck, generateMatches, getMatchesStats, removeDuplicateMatches } from '../services/api'

const Dashboard = () => {
  const [stats, setStats] = useState({
    totalProfiles: 0,
    totalMatches: 0,
    confirmedMatches: 0,
    isHealthy: false,
  })
  const [loading, setLoading] = useState(true)
  const [generatingMatches, setGeneratingMatches] = useState(false)
  const [removingDuplicates, setRemovingDuplicates] = useState(false)
  const [apiErrors, setApiErrors] = useState([])

  const refreshStats = async () => {
    try {
      const profilesData = await getProfiles()
      const profiles = profilesData.profiles || []
      const matchStats = await getMatchesStats()
      setStats(prev => ({
        totalProfiles: profiles.length,
        totalMatches: matchStats.total_matches || 0,
        confirmedMatches: matchStats.confirmed_matches || 0,
        isHealthy: prev.isHealthy,
      }))
    } catch (error) {
      console.error('Failed to refresh stats:', error)
    }
  }

  useEffect(() => {
    const fetchData = async () => {
      // Check backend health separately - this should not fail due to auth
      let healthStatus = false
      try {
        const health = await healthCheck()
        healthStatus = health.status === 'healthy'
      } catch (error) {
        console.error('Health check failed:', error)
        healthStatus = false
      }

      // Get profiles (may fail if not authenticated, but that's okay)
      let profiles = []
      const errors = []
      try {
        const profilesData = await getProfiles()
        profiles = profilesData.profiles || []
        console.log('Profiles loaded:', profiles.length)
      } catch (error) {
        console.error('Failed to fetch profiles:', error)
        console.error('Error details:', error.response?.data, error.response?.status)
        const status = error.response?.status
        if (status === 401 || status === 403) {
          errors.push('Authentication failed. Please log out and log back in.')
        } else if (status) {
          errors.push(`Failed to load profiles (${status}). Check console for details.`)
        } else {
          errors.push('Network error loading profiles. Is the backend running?')
        }
      }
      
      // Get match statistics
      let totalMatches = 0
      let confirmedMatches = 0
      try {
        const matchStats = await getMatchesStats()
        totalMatches = matchStats.total_matches || 0
        confirmedMatches = matchStats.confirmed_matches || 0
        console.log('Match stats loaded:', { totalMatches, confirmedMatches })
      } catch (error) {
        console.error('Failed to fetch match stats:', error)
        console.error('Error details:', error.response?.data, error.response?.status)
        const status = error.response?.status
        if (status === 401 || status === 403) {
          if (!errors.some(e => e.includes('Authentication'))) {
            errors.push('Authentication failed. Please log out and log back in.')
          }
        } else if (status) {
          errors.push(`Failed to load match stats (${status}). Check console for details.`)
        } else {
          errors.push('Network error loading match stats. Is the backend running?')
        }
      }
      
      setApiErrors(errors)
      
      setStats({
        totalProfiles: profiles.length,
        totalMatches,
        confirmedMatches,
        isHealthy: healthStatus,
      })
      
      setLoading(false)
    }

    fetchData()
  }, [])

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="relative">
          <div className="animate-spin rounded-full h-16 w-16 border-4 border-primary-200 dark:border-gray-700 border-t-primary-600 dark:border-t-primary-500"></div>
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="h-8 w-8 rounded-full bg-primary-100 dark:bg-primary-900/30"></div>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="animate-fade-in">
      <div className="mb-8">
        <h1 className="text-4xl font-bold gradient-text mb-2">Dashboard</h1>
        <p className="text-lg text-gray-600 dark:text-gray-400">Overview of your Industrial Symbiosis platform</p>
      </div>

      {/* Status Badge */}
      <div className="mb-8 animate-slide-up">
        <div className={`inline-flex items-center px-5 py-2.5 rounded-full shadow-md backdrop-blur-sm ${
          stats.isHealthy 
            ? 'bg-gradient-to-r from-green-500 to-emerald-500 text-white' 
            : 'bg-gradient-to-r from-red-500 to-rose-500 text-white'
        }`}>
          <div className={`w-2.5 h-2.5 rounded-full mr-3 ${
            stats.isHealthy ? 'bg-white animate-pulse-slow' : 'bg-white'
          }`}></div>
          <span className="text-sm font-semibold">
            {stats.isHealthy ? 'System Healthy' : 'System Unavailable'}
          </span>
        </div>
      </div>

      {/* API Errors */}
      {apiErrors.length > 0 && (
        <div className="mb-6 p-4 bg-yellow-50 dark:bg-yellow-900/20 border-2 border-yellow-200 dark:border-yellow-800 rounded-xl animate-slide-up">
          <div className="flex items-start">
            <svg className="w-5 h-5 text-yellow-600 dark:text-yellow-400 mr-3 flex-shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
            </svg>
            <div className="flex-1">
              <h3 className="text-sm font-semibold text-yellow-800 dark:text-yellow-200 mb-1">Data Loading Issues</h3>
              <ul className="text-sm text-yellow-700 dark:text-yellow-300 space-y-1">
                {apiErrors.map((error, idx) => (
                  <li key={idx}>• {error}</li>
                ))}
              </ul>
              <p className="text-xs text-yellow-600 dark:text-yellow-400 mt-2">Check the browser console (F12) for more details.</p>
            </div>
          </div>
        </div>
      )}

        {/* Stats Grid */}
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4 mb-8">
          <div className="stat-card animate-slide-up" style={{ animationDelay: '0.1s' }}>
            <div className="flex items-center justify-between">
              <div className="flex-1">
                <p className="text-sm font-medium text-gray-500 dark:text-gray-400 mb-1">Total Profiles</p>
                <p className="text-3xl font-bold text-gray-900 dark:text-white">{stats.totalProfiles}</p>
              </div>
              <div className="flex-shrink-0 bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl p-4 shadow-lg shadow-blue-500/25">
                <svg className="w-7 h-7 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                </svg>
              </div>
            </div>
          </div>

          <div className="stat-card animate-slide-up" style={{ animationDelay: '0.2s' }}>
            <div className="flex items-center justify-between">
              <div className="flex-1">
                <p className="text-sm font-medium text-gray-500 dark:text-gray-400 mb-1">Total Matches</p>
                <p className="text-3xl font-bold text-gray-900 dark:text-white">{stats.totalMatches}</p>
              </div>
              <div className="flex-shrink-0 bg-gradient-to-br from-primary-500 to-primary-600 rounded-xl p-4 shadow-lg shadow-primary-500/25">
                <svg className="w-7 h-7 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                </svg>
              </div>
            </div>
          </div>

          <div className="stat-card animate-slide-up" style={{ animationDelay: '0.3s' }}>
            <div className="flex items-center justify-between">
              <div className="flex-1">
                <p className="text-sm font-medium text-gray-500 dark:text-gray-400 mb-1">Confirmed</p>
                <p className="text-3xl font-bold text-gray-900 dark:text-white">{stats.confirmedMatches}</p>
              </div>
              <div className="flex-shrink-0 bg-gradient-to-br from-emerald-500 to-green-600 rounded-xl p-4 shadow-lg shadow-emerald-500/25">
                <svg className="w-7 h-7 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
            </div>
          </div>

          <div className="stat-card animate-slide-up" style={{ animationDelay: '0.4s' }}>
            <div className="flex items-center justify-between">
              <div className="flex-1">
                <p className="text-sm font-medium text-gray-500 dark:text-gray-400 mb-1">Success Rate</p>
                <p className="text-3xl font-bold text-gray-900 dark:text-white">
                  {stats.totalMatches > 0 
                    ? ((stats.confirmedMatches / stats.totalMatches) * 100).toFixed(0)
                    : 0}%
                </p>
              </div>
              <div className="flex-shrink-0 bg-gradient-to-br from-purple-500 to-indigo-600 rounded-xl p-4 shadow-lg shadow-purple-500/25">
                <svg className="w-7 h-7 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
                </svg>
              </div>
            </div>
          </div>
        </div>

      {/* Quick Actions */}
      <div className="card-modern p-8 animate-slide-up" style={{ animationDelay: '0.5s' }}>
        <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-6">Quick Actions</h2>
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          <Link
            to="/upload"
            className="group flex items-center p-6 bg-gradient-to-br from-white to-gray-50 dark:from-gray-800 dark:to-gray-700 border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-xl hover:border-primary-400 dark:hover:border-primary-500 hover:from-primary-50 hover:to-primary-100/50 dark:hover:from-primary-900/20 dark:hover:to-primary-800/20 transition-all duration-300 hover:shadow-lg hover:scale-[1.02]"
          >
            <div className="flex-shrink-0 w-14 h-14 bg-gradient-to-br from-primary-500 to-primary-600 rounded-xl flex items-center justify-center shadow-lg shadow-primary-500/25 group-hover:shadow-xl group-hover:shadow-primary-500/30 group-hover:scale-110 transition-all duration-300 mr-5">
              <svg className="w-7 h-7 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
              </svg>
            </div>
            <div>
              <p className="font-bold text-gray-900 dark:text-white group-hover:text-primary-700 dark:group-hover:text-primary-400 transition-colors">Upload Document</p>
              <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">Add a new company profile</p>
            </div>
          </Link>

          <Link
            to="/profiles"
            className="group flex items-center p-6 bg-gradient-to-br from-white to-gray-50 dark:from-gray-800 dark:to-gray-700 border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-xl hover:border-primary-400 dark:hover:border-primary-500 hover:from-primary-50 hover:to-primary-100/50 dark:hover:from-primary-900/20 dark:hover:to-primary-800/20 transition-all duration-300 hover:shadow-lg hover:scale-[1.02]"
          >
            <div className="flex-shrink-0 w-14 h-14 bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl flex items-center justify-center shadow-lg shadow-blue-500/25 group-hover:shadow-xl group-hover:shadow-blue-500/30 group-hover:scale-110 transition-all duration-300 mr-5">
              <svg className="w-7 h-7 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
              </svg>
            </div>
            <div>
              <p className="font-bold text-gray-900 dark:text-white group-hover:text-primary-700 dark:group-hover:text-primary-400 transition-colors">View Profiles</p>
              <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">Browse all company profiles</p>
            </div>
          </Link>

          <button
            onClick={async () => {
              setGeneratingMatches(true)
              try {
                const result = await generateMatches()
                alert(result.message || 'Match generation started! Check profiles for matches.')
                // Refresh all stats after a short delay to allow matches to be created
                setTimeout(() => {
                  refreshStats()
                }, 2000) // Wait 2 seconds for matches to be created
              } catch (error) {
                console.error('Failed to generate matches:', error)
                const errorMsg = error.response?.data?.error || error.message || 'Failed to generate matches. Check backend logs for details.'
                const details = error.response?.data
                if (details) {
                  alert(`${errorMsg}\n\nDetails:\n- Total Profiles: ${details.total_profiles || 'N/A'}\n- Profiles with Outputs: ${details.profiles_with_outputs || 'N/A'}\n- Profiles with Inputs: ${details.profiles_with_inputs || 'N/A'}`)
                } else {
                  alert(errorMsg)
                }
              } finally {
                setGeneratingMatches(false)
              }
            }}
            disabled={generatingMatches}
            className="group flex items-center p-6 bg-gradient-to-br from-white to-gray-50 dark:from-gray-800 dark:to-gray-700 border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-xl hover:border-green-400 dark:hover:border-green-500 hover:from-green-50 hover:to-green-100/50 dark:hover:from-green-900/20 dark:hover:to-green-800/20 transition-all duration-300 hover:shadow-lg hover:scale-[1.02] disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <div className="flex-shrink-0 w-14 h-14 bg-gradient-to-br from-green-500 to-emerald-600 rounded-xl flex items-center justify-center shadow-lg shadow-green-500/25 group-hover:shadow-xl group-hover:shadow-green-500/30 group-hover:scale-110 transition-all duration-300 mr-5">
              <svg className="w-7 h-7 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
              </svg>
            </div>
            <div>
              <p className="font-bold text-gray-900 dark:text-white group-hover:text-green-700 dark:group-hover:text-green-400 transition-colors">
                {generatingMatches ? 'Generating...' : 'Generate Matches'}
              </p>
              <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">Create matches between profiles</p>
            </div>
          </button>

          <button
            onClick={async () => {
              setRemovingDuplicates(true)
              try {
                const result = await removeDuplicateMatches()
                alert(`Removed ${result.deleted_count || 0} duplicate matches.`)
                // Refresh stats immediately
                refreshStats()
              } catch (error) {
                console.error('Failed to remove duplicates:', error)
                alert(error.response?.data?.error || 'Failed to remove duplicate matches.')
              } finally {
                setRemovingDuplicates(false)
              }
            }}
            disabled={removingDuplicates}
            className="group flex items-center p-6 bg-gradient-to-br from-white to-gray-50 dark:from-gray-800 dark:to-gray-700 border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-xl hover:border-orange-400 dark:hover:border-orange-500 hover:from-orange-50 hover:to-orange-100/50 dark:hover:from-orange-900/20 dark:hover:to-orange-800/20 transition-all duration-300 hover:shadow-lg hover:scale-[1.02] disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <div className="flex-shrink-0 w-14 h-14 bg-gradient-to-br from-orange-500 to-red-600 rounded-xl flex items-center justify-center shadow-lg shadow-orange-500/25 group-hover:shadow-xl group-hover:shadow-orange-500/30 group-hover:scale-110 transition-all duration-300 mr-5">
              <svg className="w-7 h-7 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
              </svg>
            </div>
            <div>
              <p className="font-bold text-gray-900 dark:text-white group-hover:text-orange-700 dark:group-hover:text-orange-400 transition-colors">
                {removingDuplicates ? 'Removing...' : 'Remove Duplicates'}
              </p>
              <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">Clean up duplicate matches</p>
            </div>
          </button>
        </div>
      </div>
    </div>
  )
}

export default Dashboard

