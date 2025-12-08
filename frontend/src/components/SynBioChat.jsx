import { useEffect, useMemo, useRef, useState } from 'react'
import { getProfiles, getMatchesStats, getMatches } from '../services/api'
import { askSynBioAI, isGeminiAvailable } from '../services/ai'
import '../styles/synbio-chat.css'

const initialMessage = {
  id: 'welcome',
  role: 'assistant',
  content:
    'Hi, I’m SynBio AI. Ask me about waste streams, inputs/outputs, or which matches to review next.',
}

const quickPrompts = [
  'Show recent matches',
  'Which profiles need attention?',
  'Summarize waste streams for the top profile',
]

const SynBioChat = () => {
  const [isOpen, setIsOpen] = useState(false)
  const [messages, setMessages] = useState([initialMessage])
  const [input, setInput] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState('')
  const [profiles, setProfiles] = useState([])
  const [stats, setStats] = useState(null)
  const [matchCache, setMatchCache] = useState({})
  const chatEndRef = useRef(null)

  useEffect(() => {
    if (isOpen && profiles.length === 0 && !isLoading) {
      bootstrapContext()
    }
  }, [isOpen])

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  const bootstrapContext = async () => {
    try {
      setIsLoading(true)
      setError('')
      const [profileResp, statsResp] = await Promise.all([getProfiles(), getMatchesStats()])
      setProfiles(profileResp?.profiles || [])
      setStats(statsResp || {})
    } catch (err) {
      setError(err.response?.data?.error || err.message || 'Unable to reach SynBio AI.')
    } finally {
      setIsLoading(false)
    }
  }

  const contextSummary = useMemo(() => {
    if (!stats) return null
    const total = stats.total_matches || 0
    const confirmed = stats.confirmed_matches || 0
    const pending = Math.max(total - confirmed, 0)
    const successRate = total ? Math.round((confirmed / total) * 100) : 0
    return { total, confirmed, pending, successRate }
  }, [stats])

  const ensureMatchesForProfile = async (profileId) => {
    if (!profileId || matchCache[profileId]) return matchCache[profileId]
    try {
      const matchResp = await getMatches(profileId)
      setMatchCache((prev) => ({ ...prev, [profileId]: matchResp?.matches || [] }))
      return matchResp?.matches || []
    } catch (err) {
      setError(err.response?.data?.error || err.message || 'Failed to load matches.')
      return []
    }
  }

  const buildAssistantReply = async (prompt) => {
    if (!profiles.length) {
      await bootstrapContext()
    }

    const normalized = prompt.toLowerCase()
    const targetProfile = profiles[0]
    const matches = targetProfile?.id ? await ensureMatchesForProfile(targetProfile.id) : []

    if (isGeminiAvailable && profiles.length) {
      try {
        return await askSynBioAI({
          prompt,
          profiles,
          stats,
          matches,
        })
      } catch (err) {
        console.error('Gemini error:', err)
        const errorMsg = err.message || ''
        // Check for quota errors
        if (errorMsg.includes('quota') || errorMsg.includes('Quota exceeded')) {
          setError('Gemini API quota exceeded. Using rule-based responses. Please check your API usage or wait a moment.')
        } else {
          setError('Gemini request failed. Falling back to rule-based responses.')
        }
        // Fall through to rule-based responses
      }
    }

    let reply = ''

    if (normalized.includes('match')) {
      if (matches.length === 0) {
        reply += `I couldn’t find matches for ${targetProfile?.company_name || 'the first profile'} yet.`
      } else {
        const topMatches = matches.slice(0, 3).map((match) => {
          const score = Math.round(match.score > 1 ? match.score : match.score * 100)
          return `• ${match.producer_name || 'Producer'} → ${match.consumer_name || 'Consumer'} (${score}% confidence)`
        })
        reply += `Here are the latest matches for ${targetProfile?.company_name || 'the top profile'}:\n${topMatches.join('\n')}`
        if (matches[0]?.reasoning_summary) {
          reply += `\nReasoning: ${matches[0].reasoning_summary}`
        }
      }
    } else if (normalized.includes('profile') || normalized.includes('waste')) {
      const highlights = profiles.slice(0, 3).map((profile) => {
        const outputs = profile.outputs?.length || 0
        const inputs = profile.inputs?.length || 0
        const location = formatLocation(profile.location)
        return `• ${profile.company_name || profile.name || 'Profile'} — ${outputs} outputs / ${inputs} inputs (${location})`
      })
      reply += highlights.length
        ? `Here are key profiles SynBio AI is tracking:\n${highlights.join('\n')}`
        : 'I don’t have any profiles loaded yet. Try uploading a document first.'
    } else if (contextSummary) {
      reply += `We have ${contextSummary.total} total matches with a ${contextSummary.successRate}% success rate. `
      if (contextSummary.pending > 0) {
        reply += `${contextSummary.pending} matches still need review. SynBio AI suggests confirming the high-confidence pairs next.`
      } else {
        reply += 'All generated matches have been reviewed.'
      }
    } else {
      reply += 'SynBio AI is connected, but I need more data. Try generating matches or uploading profiles.'
    }

    return reply
  }

  const handleSend = async (prompt) => {
    if (!prompt.trim()) return
    const newMessage = { id: crypto.randomUUID(), role: 'user', content: prompt.trim() }
    setMessages((prev) => [...prev, newMessage])
    setInput('')
    setIsLoading(true)
    setError('')
    try {
      const reply = await buildAssistantReply(prompt.trim())
      setMessages((prev) => [
        ...prev,
        {
          id: crypto.randomUUID(),
          role: 'assistant',
          content: reply,
        },
      ])
    } catch (err) {
      setError(err.message || 'SynBio AI ran into a problem.')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <>
      <div
        className={`fixed bottom-6 right-6 z-50 transition-transform ${
          isOpen ? 'translate-y-0' : ''
        } synbio-chat`}
      >
        {isOpen && (
          <div className="w-[360px] max-w-[90vw] h-[460px] rounded-3xl shadow-2xl bg-white/95 dark:bg-gray-900/95 border border-gray-200 dark:border-gray-800 flex flex-col overflow-hidden backdrop-blur-xl mb-4">
            <div className="p-4 border-b border-gray-100 dark:border-gray-800 flex items-center justify-between">
              <div>
                <p className="text-xs font-semibold uppercase text-primary-500">SynBio AI</p>
                <h4 className="text-lg font-bold text-gray-900 dark:text-white">Industrial Assistant</h4>
                <p className="text-xs text-gray-500 dark:text-gray-400">Connected to real profile & match data</p>
              </div>
              <button
                onClick={() => setIsOpen(false)}
                className="p-2 rounded-full text-gray-500 hover:text-primary-500 hover:bg-gray-100 dark:hover:bg-gray-800"
                aria-label="Close SynBio AI chat"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            <div className="flex-1 overflow-y-auto px-4 py-3 space-y-4 text-sm">
              {messages.map((message) => (
                <div
                  key={message.id}
                  className={`flex ${message.role === 'assistant' ? 'justify-start' : 'justify-end'}`}
                >
                  <div
                    className={`max-w-[80%] rounded-2xl px-4 py-2 shadow ${
                      message.role === 'assistant'
                        ? 'bg-primary-50 text-gray-900 dark:bg-primary-900/30 dark:text-gray-100'
                        : 'bg-gray-900 text-white dark:bg-white dark:text-gray-900'
                    }`}
                  >
                    {message.content.split('\n').map((line, idx) => (
                      <p key={idx} className="whitespace-pre-wrap">
                        {line}
                      </p>
                    ))}
                  </div>
                </div>
              ))}
              {isLoading && (
                <div className="flex justify-start">
                  <div className="px-4 py-2 rounded-2xl bg-primary-50 text-primary-600 dark:bg-primary-900/30 dark:text-primary-200">
                    SynBio AI is thinking...
                  </div>
                </div>
              )}
              {error && (
                <div className="flex justify-start">
                  <div className="px-4 py-2 rounded-2xl bg-red-50 text-red-600 dark:bg-red-900/30 dark:text-red-300">
                    {error}
                  </div>
                </div>
              )}
              <div ref={chatEndRef} />
            </div>

            <div className="px-4 pb-3 space-y-2">
              <div className="flex flex-wrap gap-2">
                {quickPrompts.map((prompt) => (
                  <button
                    key={prompt}
                    onClick={() => handleSend(prompt)}
                    className="px-3 py-1 text-xs rounded-full bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors"
                  >
                    {prompt}
                  </button>
                ))}
              </div>
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  placeholder="Ask SynBio AI anything..."
                  className="flex-1 rounded-2xl border border-gray-200 dark:border-gray-700 bg-white/80 dark:bg-gray-800/80 px-4 py-2 text-sm text-gray-900 dark:text-gray-100 placeholder-gray-400 dark:placeholder-gray-500 focus:ring-2 focus:ring-primary-500 focus:outline-none"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault()
                      handleSend(input)
                    }
                  }}
                />
                <button
                  onClick={() => handleSend(input)}
                  className="p-3 rounded-2xl bg-gradient-to-r from-primary-500 to-primary-600 text-white shadow-lg hover:shadow-xl transition disabled:opacity-50"
                  disabled={isLoading || !input.trim()}
                  aria-label="Send message"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 12l14-7-7 14-2-5-5-2z" />
                  </svg>
                </button>
              </div>
            </div>
          </div>
        )}

        <button
          onClick={() => setIsOpen(true)}
          className={`w-16 h-16 rounded-full bg-gradient-to-br from-primary-500 to-primary-600 text-white shadow-2xl flex items-center justify-center hover:scale-105 transition relative overflow-hidden ${
            isOpen ? 'scale-0 pointer-events-none' : ''
          }`}
          aria-label="Open SynBio AI chat"
        >
          <SynBioIcon />
        </button>
      </div>
    </>
  )
}

const formatLocation = (location) => {
  if (!location) return 'No location'
  if (typeof location === 'string') return location
  if (typeof location === 'object' && location.lat !== undefined && location.lng !== undefined) {
    const lat = Number(location.lat)
    const lng = Number(location.lng)
    if (!Number.isNaN(lat) && !Number.isNaN(lng)) {
      return `${lat.toFixed(2)}, ${lng.toFixed(2)}`
    }
  }
  return 'Location available'
}

const SynBioIcon = () => (
  <div className="w-12 h-12 flex items-center justify-center text-white font-black tracking-tight relative">
    <div className="absolute inset-0 rounded-full bg-white/15 blur-sm"></div>
    <svg viewBox="0 0 48 48" className="w-8 h-8 relative">
      <defs>
        <linearGradient id="synbioIconGradient" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#ecfccb" />
          <stop offset="100%" stopColor="#bbf7d0" />
        </linearGradient>
      </defs>
      <path
        d="M24 33c-4.971 0-9-4.029-9-9s4.029-9 9-9 9 4.029 9 9-4.029 9-9 9Zm0-6a3 3 0 100-6 3 3 0 000 6Z"
        fill="url(#synbioIconGradient)"
        opacity="0.9"
      />
      <path
        d="M24 7v4m0 26v4m13-17h4M7 24h4m23.95-9.95l2.828-2.829M10.222 33.778l2.828-2.828m0-15.899-2.828-2.829m26.556 21.556-2.828-2.828"
        stroke="white"
        strokeWidth="3"
        strokeLinecap="round"
        opacity="0.85"
      />
    </svg>
  </div>
)

export default SynBioChat

