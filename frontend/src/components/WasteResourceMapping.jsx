const WasteResourceMapping = ({ wasteMapping }) => {
  if (!wasteMapping) return null

  return (
    <div className="relative bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 dark:from-blue-900/20 dark:via-indigo-900/20 dark:to-purple-900/20 rounded-2xl p-6 border-2 border-blue-200 dark:border-blue-800 shadow-lg dark:shadow-xl overflow-hidden">
      {/* Decorative background */}
      <div className="absolute top-0 right-0 w-40 h-40 bg-blue-200 dark:bg-blue-800 rounded-full -mr-20 -mt-20 opacity-20 blur-2xl"></div>
      <div className="absolute bottom-0 left-0 w-32 h-32 bg-purple-200 dark:bg-purple-800 rounded-full -ml-16 -mb-16 opacity-20 blur-2xl"></div>
      
      <div className="relative">
        <h4 className="text-base font-bold text-gray-900 dark:text-white mb-5 flex items-center">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center mr-3 shadow-lg">
            <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7h12m0 0l-4-4m4 4l-4 4m0 6H4m0 0l4 4m-4-4l4-4" />
            </svg>
          </div>
          Waste → Resource Mapping
        </h4>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
          {/* Producer Waste */}
          <div className="bg-white dark:bg-gray-800 rounded-xl p-5 border-2 border-red-200 dark:border-red-800 shadow-md hover:shadow-lg transition-shadow">
            <div className="flex items-center mb-3">
              <div className="w-3 h-3 rounded-full bg-red-500 mr-2 animate-pulse"></div>
              <span className="text-xs font-bold text-gray-600 dark:text-gray-400 uppercase tracking-wider">Producer Waste</span>
            </div>
            <div className="space-y-2">
              <p className="text-lg font-bold text-gray-900 dark:text-white">{wasteMapping.producer_waste?.name || 'N/A'}</p>
              <div className="flex flex-wrap gap-2">
                <span className="px-3 py-1 bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 text-xs font-semibold rounded-lg border border-gray-200 dark:border-gray-600">
                  {wasteMapping.producer_waste?.quantity || 'N/A'}
                </span>
                <span className="px-3 py-1 bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 text-xs font-semibold rounded-lg border border-gray-200 dark:border-gray-600 capitalize">
                  {wasteMapping.producer_waste?.state || 'N/A'}
                </span>
                {wasteMapping.producer_waste?.hazard && (
                  <span className="px-3 py-1 bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-400 text-xs font-semibold rounded-lg border border-red-200 dark:border-red-800">
                    ⚠ {wasteMapping.producer_waste.hazard}
                  </span>
                )}
              </div>
            </div>
          </div>

          {/* Consumer Input */}
          <div className="bg-white dark:bg-gray-800 rounded-xl p-5 border-2 border-green-200 dark:border-green-800 shadow-md hover:shadow-lg transition-shadow">
            <div className="flex items-center mb-3">
              <div className="w-3 h-3 rounded-full bg-green-500 mr-2 animate-pulse"></div>
              <span className="text-xs font-bold text-gray-600 dark:text-gray-400 uppercase tracking-wider">Consumer Input</span>
            </div>
            <div className="space-y-2">
              <p className="text-lg font-bold text-gray-900 dark:text-white">{wasteMapping.consumer_input?.name || 'N/A'}</p>
              <div className="flex flex-wrap gap-2">
                <span className="px-3 py-1 bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 text-xs font-semibold rounded-lg border border-gray-200 dark:border-gray-600">
                  {wasteMapping.consumer_input?.quantity || 'N/A'}
                </span>
                <span className="px-3 py-1 bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 text-xs font-semibold rounded-lg border border-gray-200 dark:border-gray-600 capitalize">
                  {wasteMapping.consumer_input?.state || 'N/A'}
                </span>
                {wasteMapping.consumer_input?.hazard && (
                  <span className="px-3 py-1 bg-yellow-100 dark:bg-yellow-900/30 text-yellow-700 dark:text-yellow-400 text-xs font-semibold rounded-lg border border-yellow-200 dark:border-yellow-800">
                    ⚠ {wasteMapping.consumer_input.hazard}
                  </span>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Enhanced Arrow indicator */}
        <div className="flex justify-center">
          <div className="flex items-center gap-2 bg-white dark:bg-gray-800 rounded-full px-6 py-3 shadow-lg border-2 border-blue-300 dark:border-blue-700">
            <div className="w-2 h-2 rounded-full bg-blue-500 animate-pulse"></div>
            <svg className="w-6 h-6 text-blue-600 dark:text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M13 7l5 5m0 0l-5 5m5-5H6" />
            </svg>
            <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default WasteResourceMapping
