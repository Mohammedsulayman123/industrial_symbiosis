import { useEffect, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { getMatches, getProfile } from '../services/api'
import MatchCard from '../components/MatchCard'

const Matches = () => {
  const { id } = useParams()
  const [matches, setMatches] = useState([])
  const [profile, setProfile] = useState(null)
  const [loading, setLoading] = useState(true)
  const [sortBy, setSortBy] = useState('score') // score, date, confirmed

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [matchesData, profileData] = await Promise.all([
          getMatches(id),
          getProfile(id).catch(() => null),
        ])
        setMatches(matchesData.matches || [])
        setProfile(profileData)
      } catch (error) {
        console.error('Failed to fetch matches:', error)
      } finally {
        setLoading(false)
      }
    }

    fetchData()
  }, [id])

  const handleMatchConfirm = (matchId) => {
    // Update local state
    setMatches(prevMatches =>
      prevMatches.map(match =>
        match.id === matchId ? { ...match, confirmed: true, confirmed_at: new Date().toISOString() } : match
      )
    )
  }

  const sortedMatches = [...matches].sort((a, b) => {
    switch (sortBy) {
      case 'score':
        // Handle both 0-1 and 0-100 score formats
        const scoreA = a.score > 1 ? a.score : a.score * 100
        const scoreB = b.score > 1 ? b.score : b.score * 100
        return scoreB - scoreA
      case 'date':
        return new Date(b.created_at) - new Date(a.created_at)
      case 'confirmed':
        return (b.confirmed ? 1 : 0) - (a.confirmed ? 1 : 0)
      default:
        return 0
    }
  })

  const confirmedCount = matches.filter(m => m.confirmed).length
  const averageScore = matches.length > 0
    ? matches.reduce((sum, m) => {
        const score = m.score > 1 ? m.score : m.score * 100
        return sum + score
      }, 0) / matches.length
    : 0

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="relative">
          <div className="animate-spin rounded-full h-16 w-16 border-4 border-primary-200 border-t-primary-600"></div>
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="h-8 w-8 rounded-full bg-primary-100"></div>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="animate-fade-in">
      {/* Enhanced Header */}
      <div className="mb-8">
        <Link 
          to={`/profiles/${id}`} 
          className="inline-flex items-center gap-2 text-primary-600 dark:text-primary-400 hover:text-primary-700 dark:hover:text-primary-300 text-sm font-semibold mb-4 transition-colors group"
        >
          <svg className="w-4 h-4 group-hover:-translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
          Back to Profile
        </Link>
        <div className="flex items-start justify-between">
          <div>
            <h1 className="text-4xl lg:text-5xl font-bold bg-gradient-to-r from-gray-900 via-gray-800 to-gray-900 dark:from-white dark:via-gray-100 dark:to-white bg-clip-text text-transparent mb-2">
              Matches for {profile?.name || 'Profile'}
            </h1>
            <p className="text-lg text-gray-600 dark:text-gray-400 mt-2">
              {matches.length} potential symbiosis {matches.length === 1 ? 'match' : 'matches'} found
            </p>
          </div>
        </div>
      </div>

      {/* Enhanced Stats Card */}
      <div className="bg-gradient-to-br from-white via-gray-50 to-white dark:from-gray-800 dark:via-gray-800 dark:to-gray-800 rounded-2xl shadow-xl dark:shadow-2xl border border-gray-200 dark:border-gray-700 p-6 lg:p-8 mb-8 relative overflow-hidden">
        {/* Decorative background elements */}
        <div className="absolute top-0 right-0 w-64 h-64 bg-gradient-to-br from-primary-100 to-blue-100 dark:from-primary-900/30 dark:to-blue-900/30 rounded-full -mr-32 -mt-32 opacity-30 blur-3xl"></div>
        <div className="absolute bottom-0 left-0 w-48 h-48 bg-gradient-to-tr from-green-100 to-emerald-100 dark:from-green-900/30 dark:to-emerald-900/30 rounded-full -ml-24 -mb-24 opacity-20 blur-3xl"></div>
        
        <div className="relative">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 flex-1">
              <div className="bg-white/80 dark:bg-gray-700/80 backdrop-blur-sm rounded-xl p-5 border border-gray-200 dark:border-gray-600 shadow-sm hover:shadow-md transition-shadow">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wide">Total Matches</span>
                  <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-blue-500 to-blue-600 flex items-center justify-center shadow-lg">
                    <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                    </svg>
                  </div>
                </div>
                <p className="text-3xl font-bold text-gray-900 dark:text-white">{matches.length}</p>
              </div>

              <div className="bg-white/80 dark:bg-gray-700/80 backdrop-blur-sm rounded-xl p-5 border border-gray-200 dark:border-gray-600 shadow-sm hover:shadow-md transition-shadow">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wide">Confirmed</span>
                  <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-emerald-500 to-green-600 flex items-center justify-center shadow-lg">
                    <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                  </div>
                </div>
                <p className="text-3xl font-bold text-green-600 dark:text-green-400">{confirmedCount}</p>
              </div>

              {matches.length > 0 && (
                <div className="bg-white/80 dark:bg-gray-700/80 backdrop-blur-sm rounded-xl p-5 border border-gray-200 dark:border-gray-600 shadow-sm hover:shadow-md transition-shadow">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wide">Avg Score</span>
                    <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-purple-500 to-indigo-600 flex items-center justify-center shadow-lg">
                      <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
                      </svg>
                    </div>
                  </div>
                  <p className="text-3xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                    {averageScore.toFixed(1)}
                  </p>
                </div>
              )}
            </div>
            
            <div className="flex items-center gap-3">
              <label className="text-sm font-semibold text-gray-700 dark:text-gray-300 whitespace-nowrap">Sort by:</label>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="px-4 py-2.5 text-sm font-medium text-gray-700 dark:text-gray-200 bg-white dark:bg-gray-700 border-2 border-gray-300 dark:border-gray-600 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500 transition-all shadow-sm hover:shadow-md"
              >
                <option value="score">Match Score</option>
                <option value="date">Date</option>
                <option value="confirmed">Confirmed Status</option>
              </select>
            </div>
          </div>
        </div>
      </div>

      {/* Matches List */}
      {sortedMatches.length === 0 ? (
        <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg dark:shadow-xl p-16 text-center border border-gray-200 dark:border-gray-700">
          <div className="w-20 h-20 mx-auto mb-6 bg-gradient-to-br from-gray-100 to-gray-200 dark:from-gray-700 dark:to-gray-600 rounded-full flex items-center justify-center">
            <svg className="w-10 h-10 text-gray-400 dark:text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
            </svg>
          </div>
          <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">No matches found</h3>
          <p className="text-gray-500 dark:text-gray-400 max-w-md mx-auto">
            No potential symbiosis matches have been identified yet. Upload more profiles to find matches.
          </p>
        </div>
      ) : (
        <div className="space-y-6">
          {sortedMatches.map((match, index) => (
            <div
              key={match.id}
              className="animate-slide-up"
              style={{ animationDelay: `${index * 0.1}s` }}
            >
              <MatchCard match={match} onConfirm={handleMatchConfirm} />
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

export default Matches
