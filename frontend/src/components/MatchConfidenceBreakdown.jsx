const MatchConfidenceBreakdown = ({ confidence }) => {
  if (!confidence) return null

  const factors = [
    {
      name: 'Waste Similarity',
      score: confidence.waste_similarity || 0,
      weight: confidence.waste_similarity_weight || 0.35,
      color: 'blue',
      icon: 'M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z',
    },
    {
      name: 'Quantity Compatibility',
      score: confidence.quantity_compatible || 0,
      weight: confidence.quantity_compatible_weight || 0.25,
      color: 'purple',
      icon: 'M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z',
    },
    {
      name: 'Location Proximity',
      score: confidence.location_proximity || 0,
      weight: confidence.location_proximity_weight || 0.25,
      color: 'green',
      icon: 'M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z M15 11a3 3 0 11-6 0 3 3 0 016 0z',
    },
    {
      name: 'Hazard Match',
      score: confidence.hazard_match || 0,
      weight: confidence.hazard_match_weight || 0.15,
      color: 'orange',
      icon: 'M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z',
    },
  ]

  const getColorClasses = (color) => {
    const colors = {
      blue: 'from-blue-500 to-blue-600',
      purple: 'from-purple-500 to-indigo-600',
      green: 'from-green-500 to-emerald-600',
      orange: 'from-orange-500 to-amber-600',
    }
    return colors[color] || 'from-gray-500 to-gray-600'
  }

  const getScoreColor = (score) => {
    if (score >= 75) return 'text-green-600'
    if (score >= 50) return 'text-yellow-600'
    return 'text-red-600'
  }

  return (
    <div className="bg-white dark:bg-gray-800 rounded-xl p-6 border border-gray-200 dark:border-gray-700 shadow-sm">
      <h4 className="text-base font-bold text-gray-900 dark:text-white mb-6 flex items-center">
        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center mr-3 shadow-lg">
          <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
          </svg>
        </div>
        Match Confidence Breakdown
      </h4>

      <div className="space-y-5">
        {factors.map((factor, index) => (
          <div key={index} className="group">
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-3">
                <div className={`w-8 h-8 rounded-lg bg-gradient-to-br ${getColorClasses(factor.color)} flex items-center justify-center shadow-md`}>
                  <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={factor.icon} />
                  </svg>
                </div>
                <div>
                  <span className="text-sm font-bold text-gray-900 dark:text-white">{factor.name}</span>
                  <span className="text-xs text-gray-500 dark:text-gray-400 ml-2">({(factor.weight * 100).toFixed(0)}% weight)</span>
                </div>
              </div>
              <span className={`text-lg font-bold ${getScoreColor(factor.score)}`}>
                {factor.score.toFixed(0)}%
              </span>
            </div>
            <div className="relative w-full bg-gray-200 dark:bg-gray-700 rounded-full h-3 overflow-hidden shadow-inner">
              <div
                className={`h-full bg-gradient-to-r ${getColorClasses(factor.color)} transition-all duration-700 ease-out shadow-sm`}
                style={{ width: `${Math.min(factor.score, 100)}%` }}
              >
                <div className="h-full w-full bg-white opacity-20 animate-shimmer"></div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

export default MatchConfidenceBreakdown
