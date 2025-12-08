import { useState } from 'react'
import { confirmMatch } from '../services/api'
import CircularScoreMeter from './CircularScoreMeter'
import WasteResourceMapping from './WasteResourceMapping'
import MatchConfidenceBreakdown from './MatchConfidenceBreakdown'
import ComparisonPanel from './ComparisonPanel'

const MatchCard = ({ match, onConfirm }) => {
  const [isConfirming, setIsConfirming] = useState(false)
  const [isConfirmed, setIsConfirmed] = useState(match.confirmed)
  const [showFullReasoning, setShowFullReasoning] = useState(false)
  const [expanded, setExpanded] = useState(false)

  const handleConfirm = async () => {
    setIsConfirming(true)
    try {
      await confirmMatch(match.id)
      setIsConfirmed(true)
      if (onConfirm) onConfirm(match.id)
    } catch (error) {
      console.error('Failed to confirm match:', error)
      alert('Failed to confirm match. Please try again.')
    } finally {
      setIsConfirming(false)
    }
  }

  // Convert score from 0-1 to 0-100 if needed
  const score = match.score > 1 ? match.score : match.score * 100

  // Get score color class
  const getScoreColor = () => {
    if (score >= 75) return 'from-emerald-500 to-green-600'
    if (score >= 50) return 'from-yellow-400 to-orange-500'
    return 'from-red-400 to-rose-500'
  }

  // Get conversion difficulty color
  const getDifficultyColor = (difficulty) => {
    switch (difficulty?.toLowerCase()) {
      case 'easy':
        return 'bg-emerald-100 text-emerald-800 border-emerald-200'
      case 'medium':
        return 'bg-amber-100 text-amber-800 border-amber-200'
      case 'hard':
        return 'bg-red-100 text-red-800 border-red-200'
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200'
    }
  }

  return (
    <div className="group relative bg-white dark:bg-gray-800 rounded-2xl shadow-lg dark:shadow-xl hover:shadow-2xl dark:hover:shadow-2xl transition-all duration-300 overflow-hidden border border-gray-100 dark:border-gray-700">
      {/* Gradient Header Bar */}
      <div className={`h-2 bg-gradient-to-r ${getScoreColor()}`}></div>

      <div className="p-6 lg:p-8">
        {/* Header Section */}
        <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-6 mb-6">
          <div className="flex-1">
            <div className="flex items-start justify-between mb-3">
              <div className="flex-1">
                <div className="flex items-center gap-3 mb-2">
                  <div className="flex items-center gap-2">
                    <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500 to-blue-600 flex items-center justify-center shadow-lg">
                      <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                      </svg>
                    </div>
                    <div>
                      <h3 className="text-xl lg:text-2xl font-bold text-gray-900 dark:text-white leading-tight">
                        {match.producer_name || 'Producer'}
                      </h3>
                      <p className="text-sm text-gray-500 dark:text-gray-400">Producer</p>
                    </div>
                  </div>
                  
                  <div className="flex items-center mx-2 lg:mx-4">
                    <div className="w-8 h-8 rounded-full bg-gradient-to-r from-primary-500 to-primary-600 flex items-center justify-center shadow-md">
                      <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
                      </svg>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-green-500 to-emerald-600 flex items-center justify-center shadow-lg">
                      <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                    </div>
                    <div>
                      <h3 className="text-xl lg:text-2xl font-bold text-gray-900 dark:text-white leading-tight">
                        {match.consumer_name || 'Consumer'}
                      </h3>
                      <p className="text-sm text-gray-500 dark:text-gray-400">Consumer</p>
                    </div>
                  </div>
                </div>
                
                {isConfirmed && (
                  <div className="inline-flex items-center gap-2 px-4 py-1.5 bg-gradient-to-r from-emerald-500 to-green-600 text-white text-xs font-semibold rounded-full shadow-md mt-2">
                    <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                    </svg>
                    Confirmed Match
                  </div>
                )}
              </div>
            </div>
            
            <div className="flex items-center gap-4 text-xs text-gray-500 dark:text-gray-400 mt-3">
              <span className="flex items-center gap-1">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z" />
                </svg>
                ID: {match.id.substring(0, 8)}...
              </span>
              <span className="flex items-center gap-1">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                </svg>
                {new Date(match.created_at).toLocaleDateString()}
              </span>
            </div>
          </div>

          {/* Score Meter - Larger and more prominent */}
          <div className="flex-shrink-0">
            <div className="relative">
              <CircularScoreMeter score={score} size={140} strokeWidth={14} />
              <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                <div className="text-center -mt-2">
                  <div className={`text-3xl font-bold bg-gradient-to-r ${getScoreColor()} bg-clip-text text-transparent`}>
                    {Math.round(score)}
                  </div>
                  <div className="text-xs text-gray-500 dark:text-gray-400 font-medium">Score</div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Waste → Resource Mapping - Enhanced */}
        <div className="mb-6">
          <WasteResourceMapping wasteMapping={match.waste_mapping} />
        </div>

        {/* Compatibility Tags - Enhanced */}
        {match.compatibility_tags && match.compatibility_tags.length > 0 && (
          <div className="flex flex-wrap gap-2 mb-6">
            {match.compatibility_tags.map((tag, index) => (
              <span
                key={index}
                className="px-4 py-1.5 bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-blue-900/30 dark:to-indigo-900/30 text-blue-700 dark:text-blue-300 text-xs font-semibold rounded-full border border-blue-200 dark:border-blue-700 shadow-sm hover:shadow-md transition-shadow"
              >
                {tag}
              </span>
            ))}
          </div>
        )}

        {/* Expandable Section Toggle */}
        <button
          onClick={() => setExpanded(!expanded)}
          className="w-full flex items-center justify-between p-4 bg-gradient-to-r from-gray-50 to-gray-100 dark:from-gray-700 dark:to-gray-800 rounded-xl hover:from-gray-100 hover:to-gray-200 dark:hover:from-gray-600 dark:hover:to-gray-700 transition-all duration-200 mb-6 group border border-gray-200 dark:border-gray-600"
        >
          <span className="text-sm font-semibold text-gray-700 dark:text-gray-200">
            {expanded ? 'Hide' : 'Show'} Detailed Analysis
          </span>
            <svg
            className={`w-5 h-5 text-gray-600 dark:text-gray-300 transition-transform duration-200 ${expanded ? 'rotate-180' : ''}`}
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
          </svg>
        </button>

        {/* Expandable Content */}
        {expanded && (
          <div className="space-y-6 animate-fade-in">
            {/* AI Reasoning Summary - Enhanced */}
            <div className="relative bg-gradient-to-br from-purple-50 via-indigo-50 to-blue-50 dark:from-purple-900/20 dark:via-indigo-900/20 dark:to-blue-900/20 rounded-xl p-6 border border-purple-200 dark:border-purple-800 shadow-sm">
              <div className="absolute top-0 right-0 w-32 h-32 bg-purple-200 dark:bg-purple-800 rounded-full -mr-16 -mt-16 opacity-20 blur-2xl"></div>
              <div className="relative">
                <h4 className="text-base font-bold text-gray-900 dark:text-white mb-3 flex items-center">
                  <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-purple-500 to-indigo-600 flex items-center justify-center mr-3 shadow-lg">
                    <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
                    </svg>
                  </div>
                  AI Reasoning Summary
                </h4>
                <p className="text-sm text-gray-700 dark:text-gray-300 leading-relaxed mb-3">
                  {match.reasoning_summary || match.reasoning || 'No reasoning available.'}
                </p>
                {match.full_reasoning && match.full_reasoning !== match.reasoning_summary && (
                  <button
                    onClick={() => setShowFullReasoning(!showFullReasoning)}
                    className="text-xs text-purple-600 dark:text-purple-400 hover:text-purple-700 dark:hover:text-purple-300 font-semibold flex items-center gap-1 transition-colors"
                  >
                    {showFullReasoning ? 'Show Less' : 'Read Full Analysis'}
                    <svg
                      className={`w-3 h-3 transition-transform ${showFullReasoning ? 'rotate-180' : ''}`}
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                    </svg>
                  </button>
                )}
                {showFullReasoning && match.full_reasoning && (
                  <div className="mt-4 p-4 bg-white dark:bg-gray-800 rounded-lg border border-purple-200 dark:border-purple-800 shadow-sm">
                    <p className="text-sm text-gray-700 dark:text-gray-300 leading-relaxed whitespace-pre-wrap">{match.full_reasoning}</p>
                  </div>
                )}
              </div>
            </div>

            {/* Conversion Needed - Enhanced */}
            {match.conversion && match.conversion.needed && (
              <div className="bg-gradient-to-br from-amber-50 to-orange-50 dark:from-amber-900/20 dark:to-orange-900/20 rounded-xl p-6 border border-amber-200 dark:border-amber-800 shadow-sm">
                <div className="flex items-center justify-between mb-4">
                  <h4 className="text-base font-bold text-amber-900 dark:text-amber-200 flex items-center">
                    <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-amber-500 to-orange-600 flex items-center justify-center mr-3 shadow-lg">
                      <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7h12m0 0l-4-4m4 4l-4 4m0 6H4m0 0l4 4m-4-4l4-4" />
                      </svg>
                    </div>
                    Conversion Required
                  </h4>
                  <span className={`px-4 py-1.5 rounded-full text-xs font-bold border shadow-sm ${getDifficultyColor(match.conversion.difficulty)}`}>
                    {match.conversion.difficulty ? match.conversion.difficulty.toUpperCase() : 'N/A'}
                  </span>
                </div>
                <div className="space-y-2">
                  {match.conversion.type && (
                    <div className="flex items-start gap-2">
                      <span className="text-sm font-semibold text-amber-800 dark:text-amber-300 min-w-[80px]">Type:</span>
                      <span className="text-sm text-amber-700 dark:text-amber-200">{match.conversion.type}</span>
                    </div>
                  )}
                  {match.conversion.cost && (
                    <div className="flex items-start gap-2">
                      <span className="text-sm font-semibold text-amber-800 dark:text-amber-300 min-w-[80px]">Cost:</span>
                      <span className="text-sm text-amber-700 dark:text-amber-200">{match.conversion.cost}</span>
                    </div>
                  )}
                  {match.recommended_converter && (
                    <div className="flex items-start gap-2">
                      <span className="text-sm font-semibold text-amber-800 dark:text-amber-300 min-w-[80px]">Converter:</span>
                      <span className="text-sm text-amber-700 dark:text-amber-200 capitalize">{match.recommended_converter}</span>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Distance - Enhanced */}
            <div className="bg-gradient-to-br from-blue-50 to-cyan-50 dark:from-blue-900/20 dark:to-cyan-900/20 rounded-xl p-6 border border-blue-200 dark:border-blue-800 shadow-sm">
              <div className="flex items-center justify-between">
                <div className="flex-1">
                  <h4 className="text-base font-bold text-gray-900 dark:text-white mb-2 flex items-center">
                    <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-blue-500 to-cyan-600 flex items-center justify-center mr-3 shadow-lg">
                      <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                      </svg>
                    </div>
                    Distance
                  </h4>
                  <p className="text-4xl font-bold bg-gradient-to-r from-blue-600 to-cyan-600 bg-clip-text text-transparent mb-1">
                    {match.distance ? match.distance.toFixed(1) : '0.0'} km
                  </p>
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    {match.producer_name} → {match.consumer_name}
                  </p>
                </div>
                <div className="w-20 h-20 bg-gradient-to-br from-blue-100 to-cyan-100 dark:from-blue-900/30 dark:to-cyan-900/30 rounded-xl border-2 border-blue-200 dark:border-blue-800 flex items-center justify-center shadow-inner">
                  <svg className="w-10 h-10 text-blue-400 dark:text-blue-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 20l-5.447-2.724A1 1 0 013 16.382V5.618a1 1 0 011.447-.894L9 7m0 13l6-3m-6 3V7m6 10l4.553 2.276A1 1 0 0021 18.382V7.618a1 1 0 00-.553-.894L15 4m0 13V4m0 0L9 7" />
                  </svg>
                </div>
              </div>
            </div>

            {/* Match Confidence Breakdown */}
            <MatchConfidenceBreakdown confidence={match.confidence} />

            {/* Side-by-Side Comparison Panel */}
            <ComparisonPanel match={match} />
          </div>
        )}

        {/* Action Buttons - Enhanced */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4 pt-6 mt-6 border-t border-gray-200 dark:border-gray-700">
          <div className="flex gap-3">
            <button
              onClick={() => {
                console.log('View details for match:', match.id)
              }}
              className="px-5 py-2.5 text-sm font-semibold text-gray-700 dark:text-gray-200 bg-white dark:bg-gray-800 border-2 border-gray-300 dark:border-gray-600 rounded-xl hover:bg-gray-50 dark:hover:bg-gray-700 hover:border-gray-400 dark:hover:border-gray-500 transition-all duration-200 shadow-sm hover:shadow-md"
            >
              View Details
            </button>
            <button
              className="px-5 py-2.5 text-sm font-semibold text-gray-400 dark:text-gray-500 bg-gray-50 dark:bg-gray-800 border-2 border-gray-200 dark:border-gray-700 rounded-xl cursor-not-allowed opacity-60"
              disabled
              title="Coming soon"
            >
              Contact
            </button>
          </div>
          {!isConfirmed ? (
            <button
              onClick={handleConfirm}
              disabled={isConfirming}
              className={`px-6 py-2.5 text-sm font-bold text-white rounded-xl shadow-lg hover:shadow-xl transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed bg-gradient-to-r ${getScoreColor()} hover:scale-105 active:scale-95`}
            >
              {isConfirming ? (
                <span className="flex items-center gap-2">
                  <svg className="animate-spin h-4 w-4" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  Confirming...
                </span>
              ) : (
                <span className="flex items-center gap-2">
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                  </svg>
                  Confirm Match
                </span>
              )}
            </button>
          ) : (
            <div className="flex items-center gap-3 px-6 py-2.5 bg-gradient-to-r from-emerald-500 to-green-600 text-white rounded-xl shadow-lg">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <div>
                <div className="font-bold text-sm">Match Confirmed</div>
                {match.confirmed_at && (
                  <div className="text-xs opacity-90">
                    {new Date(match.confirmed_at).toLocaleDateString()}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default MatchCard
