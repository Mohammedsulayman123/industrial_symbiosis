// Get available models from the API (using gemini-2.5-flash - latest stable)
const getAvailableModel = async (apiKey) => {
  // Use gemini-2.5-flash - confirmed available with free tier
  console.log('Using gemini-2.5-flash (latest stable flash model)')
  return { model: 'gemini-2.5-flash', version: 'v1beta' }
}

const buildPrompt = ({ prompt, profiles, stats, matches }) => {
  const profileSummary = (profiles || []).slice(0, 5).map((profile) => ({
    id: profile.id,
    name: profile.company_name || profile.name || 'Profile',
    location:
      typeof profile.location === 'string'
        ? profile.location
        : profile.location?.lat !== undefined && profile.location?.lng !== undefined
          ? `${profile.location.lat},${profile.location.lng}`
          : 'Unknown',
    inputs: profile.inputs?.slice(0, 6),
    outputs: profile.outputs?.slice(0, 6),
  }))

  const matchSummary = (matches || []).slice(0, 5).map((match) => ({
    id: match.id,
    producer: match.producer_name,
    consumer: match.consumer_name,
    score: match.score > 1 ? match.score : match.score * 100,
    distance: match.distance,
    reasoning: match.reasoning_summary || match.reasoning,
  }))

  return `
You are SynBio AI, an industrial symbiosis assistant. Use the provided structured data to answer the user's question with concise, actionable insights.

Industrial Stats: ${JSON.stringify(stats || {}, null, 2)}

Profiles:
${JSON.stringify(profileSummary, null, 2)}

Recent Matches:
${JSON.stringify(matchSummary, null, 2)}

User Question: ${prompt}

Respond with grounded recommendations referencing the data where possible. Mention uncertainties if the data is incomplete.`
}

// Cache the model info to avoid querying on every request
// Clear cache on quota errors to allow model switching
let cachedModelInfo = null

export const askSynBioAI = async ({ prompt, profiles, stats, matches }) => {
  const apiKey = import.meta.env.VITE_GEMINI_API_KEY
  if (!apiKey) {
    throw new Error('Gemini API key missing (VITE_GEMINI_API_KEY).')
  }

  // Validate cached model - clear if it's experimental or invalid
  if (cachedModelInfo) {
    const { model } = cachedModelInfo
    if (model.includes('-exp') || model.includes('experimental') || model.includes('2.5-pro-exp')) {
      console.warn('Clearing cached experimental model, switching to gemini-1.5-flash')
      cachedModelInfo = null
    }
  }

  // Get available model (cache after first call)
  if (!cachedModelInfo) {
    cachedModelInfo = await getAvailableModel(apiKey)
    console.log('Using Gemini model:', cachedModelInfo)
  }

  const { model, version } = cachedModelInfo

  const body = {
    contents: [
      {
        role: 'user',
        parts: [{ text: buildPrompt({ prompt, profiles, stats, matches }) }],
      },
    ],
  }

  const response = await fetch(
    `https://generativelanguage.googleapis.com/${version}/models/${model}:generateContent?key=${apiKey}`,
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(body),
    },
  )

  if (!response.ok) {
    const errorBody = await response.json().catch(() => ({}))
    const errorMessage = errorBody.error?.message || 'Gemini request failed.'

    // Clear cache if quota exceeded or if using experimental model
    if (errorMessage.includes('quota') || errorMessage.includes('Quota exceeded') || model.includes('-exp')) {
      console.warn('Clearing model cache due to error, will retry with gemini-1.5-flash')
      cachedModelInfo = null
      throw new Error(`Quota exceeded: ${errorMessage}`)
    }

    throw new Error(errorMessage)
  }

  const data = await response.json()
  const text = data.candidates
    ?.flatMap((candidate) => candidate.content?.parts || [])
    .map((part) => part.text?.trim())
    .filter(Boolean)
    .join('\n')

  if (!text) {
    throw new Error('Gemini returned an empty response.')
  }

  return text
}

export const isGeminiAvailable = Boolean(import.meta.env.VITE_GEMINI_API_KEY)

// Export function to manually clear model cache (useful for debugging)
export const clearModelCache = () => {
  cachedModelInfo = null
  console.log('Model cache cleared')
}

