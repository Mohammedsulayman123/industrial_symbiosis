const CircularScoreMeter = ({ score, size = 120, strokeWidth = 12 }) => {
  const normalizedScore = Math.min(Math.max(score, 0), 100) / 100
  const radius = (size - strokeWidth) / 2
  const circumference = 2 * Math.PI * radius
  const offset = circumference * (1 - normalizedScore)

  // Determine color based on score
  let color
  if (normalizedScore < 0.5) {
    color = '#ef4444' // red
  } else if (normalizedScore < 0.75) {
    color = '#eab308' // yellow
  } else {
    color = '#22c55e' // green
  }

  return (
    <div className="relative" style={{ width: size, height: size }}>
      <svg
        width={size}
        height={size}
        className="transform -rotate-90"
        style={{ filter: 'drop-shadow(0 2px 4px rgba(0,0,0,0.1))' }}
      >
        {/* Background circle */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="#e5e7eb"
          strokeWidth={strokeWidth}
        />
        {/* Score arc */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={color}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          className="transition-all duration-700 ease-out"
        />
      </svg>
    </div>
  )
}

export default CircularScoreMeter

