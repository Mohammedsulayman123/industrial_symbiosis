const ComparisonPanel = ({ match }) => {
  if (!match) return null

  const comparisonData = [
    {
      feature: 'Waste/Input Type',
      producer: match.waste_mapping?.producer_waste?.name || 'N/A',
      consumer: match.waste_mapping?.consumer_input?.name || 'N/A',
    },
    {
      feature: 'Quantity',
      producer: match.waste_mapping?.producer_waste?.quantity || 'N/A',
      consumer: match.waste_mapping?.consumer_input?.quantity || 'N/A',
    },
    {
      feature: 'State',
      producer: match.waste_mapping?.producer_waste?.state || 'N/A',
      consumer: match.waste_mapping?.consumer_input?.state || 'N/A',
    },
    {
      feature: 'Hazard',
      producer: match.waste_mapping?.producer_waste?.hazard || 'None',
      consumer: match.waste_mapping?.consumer_input?.hazard || 'None',
    },
    {
      feature: 'Distance',
      producer: `${match.producer_name || 'Producer'}`,
      consumer: `${match.consumer_name || 'Consumer'} (${match.distance?.toFixed(1) || 0} km away)`,
    },
  ]

  return (
    <div className="bg-white dark:bg-gray-800 rounded-xl p-6 border border-gray-200 dark:border-gray-700 shadow-sm">
      <h4 className="text-base font-bold text-gray-900 dark:text-white mb-6 flex items-center">
        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-cyan-500 to-blue-600 flex items-center justify-center mr-3 shadow-lg">
          <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 17v-2m3 2v-4m3 4v-6m2 10H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
          </svg>
        </div>
        Side-by-Side Comparison
      </h4>

      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b-2 border-gray-200 dark:border-gray-700">
              <th className="text-left py-3 px-4 font-bold text-gray-700 dark:text-gray-300 bg-gray-50 dark:bg-gray-700 rounded-tl-lg">Feature</th>
              <th className="text-left py-3 px-4 font-bold text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-900/20">Producer</th>
              <th className="text-left py-3 px-4 font-bold text-green-600 dark:text-green-400 bg-green-50 dark:bg-green-900/20 rounded-tr-lg">Consumer</th>
            </tr>
          </thead>
          <tbody>
            {comparisonData.map((row, index) => (
              <tr 
                key={index} 
                className={`border-b border-gray-100 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors ${
                  index === comparisonData.length - 1 ? 'border-b-0' : ''
                }`}
              >
                <td className="py-3 px-4 font-semibold text-gray-700 dark:text-gray-300 bg-gray-50 dark:bg-gray-700/50">{row.feature}</td>
                <td className="py-3 px-4 text-gray-600 dark:text-gray-400 capitalize">{row.producer}</td>
                <td className="py-3 px-4 text-gray-600 dark:text-gray-400 capitalize">{row.consumer}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}

export default ComparisonPanel
