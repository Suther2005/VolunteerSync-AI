import { useState } from 'react'
import { GoogleGenerativeAI } from '@google/generative-ai'

const geminiApiKey = import.meta.env.VITE_GEMINI_API_KEY
const isGeminiConfigured =
  typeof geminiApiKey === 'string' &&
  geminiApiKey.trim().length > 0 &&
  !geminiApiKey.includes('your_') &&
  !geminiApiKey.includes('YOUR_')

const genAI = isGeminiConfigured ? new GoogleGenerativeAI(geminiApiKey) : null

const geminiConfigError =
  'Gemini API key is missing or invalid. Set VITE_GEMINI_API_KEY in frontend/.env.local, then restart the dev server.'

// Keep newest stable models first, then fallback models.
const GEMINI_MODELS = [
  'gemini-2.5-flash',
  'gemini-2.5-pro',
  'gemini-2.0-flash',
  'gemini-2.0-flash-001',
  'gemini-2.0-flash-lite',
  'gemini-2.0-flash-lite-001',
]

const SKILL_KEYWORDS = [
  { label: '🩺 First Aid', patterns: ['first aid', 'cpr', 'bls', 'medical aid', 'முதல் உதவி'] },
  { label: '💻 Data Entry', patterns: ['data entry', 'excel', 'spreadsheet', 'typing', 'ms office', 'google sheets', 'தரவு உள்ளீடு'] },
  { label: '🗣️ Public Speaking', patterns: ['public speaking', 'speaking', 'presenting', 'mc', 'hosting', 'communication', 'பேச்சு'] },
  { label: '🏥 Nursing', patterns: ['nursing', 'nurse', 'clinical', 'patient care', 'செவிலியர்'] },
  { label: '🌳 Environmental', patterns: ['environment', 'tree', 'planting', 'cleanup', 'eco', 'sustainability'] },
  { label: '📚 Teaching', patterns: ['teaching', 'tutor', 'mentoring', 'education', 'training', 'கற்பித்தல்'] },
  { label: '🎨 Design', patterns: ['design', 'canva', 'poster', 'photoshop', 'ui', 'ux', 'figma'] },
  { label: '📷 Photography', patterns: ['photography', 'photo', 'camera', 'videography', 'video editing'] },
  { label: '🔧 Technical', patterns: ['technical', 'it support', 'hardware', 'software', 'troubleshooting', 'coding', 'developer'] },
  { label: '🍱 Food Service', patterns: ['food service', 'food distribution', 'kitchen', 'serving', 'meal'] },
  { label: '🚗 Driving', patterns: ['driving', 'driver', 'transport', 'license'] },
  { label: '🧹 Logistics', patterns: ['logistics', 'coordination', 'operations', 'inventory', 'event setup', 'organizing'] },
  { label: '📊 Data Analysis', patterns: ['data analysis', 'analytics', 'analysis', 'reporting', 'dashboard'] },
  { label: '🤝 Counselling', patterns: ['counselling', 'counseling', 'guidance', 'support', 'listening'] },
  { label: '🎵 Entertainment', patterns: ['music', 'dance', 'entertainment', 'perform', 'singing'] },
  { label: '💊 Medical', patterns: ['medical', 'doctor', 'healthcare', 'paramedic', 'hospital'] },
  { label: '🧪 Lab Work', patterns: ['lab', 'laboratory', 'sample testing', 'microscope', 'biochemistry'] },
  { label: '📝 Documentation', patterns: ['documentation', 'report writing', 'note taking', 'record keeping'] },
  { label: '🚑 Emergency Response', patterns: ['emergency response', 'disaster response', 'rescue', 'ambulance'] },
  { label: '👶 Childcare', patterns: ['childcare', 'kids', 'children', 'babysitting', 'child support'] },
]

const normalizeText = (value) =>
  (value || '')
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s]/gu, ' ')
    .replace(/\s+/g, ' ')
    .trim()

const stripSkillIcon = (skillLabel) => skillLabel.replace(/^[^\p{L}\p{N}]+/u, '').trim()

const inferSkillsFromText = (bioText) => {
  const normalized = normalizeText(bioText)
  const normalizedWords = new Set(normalized.split(' ').filter(Boolean))

  const skills = SKILL_KEYWORDS
    .filter(({ patterns }) => patterns.some((p) => normalized.includes(normalizeText(p))))
    .map(({ label }) => label)

  // Heuristic fallback: infer from partial phrase overlap with skill names.
  if (skills.length === 0) {
    SKILL_KEYWORDS.forEach(({ label }) => {
      const base = stripSkillIcon(label).toLowerCase()
      const parts = base.split(' ').filter((p) => p.length > 2)
      if (parts.length > 0 && parts.some((p) => normalizedWords.has(p))) {
        skills.push(label)
      }
    })
  }

  const languages = []
  if (/\benglish\b/i.test(bioText || '')) languages.push('English')
  if (/\btamil\b/i.test(bioText || '') || /[\u0B80-\u0BFF]/.test(bioText || '')) languages.push('Tamil')

  const suggestedRoles = []
  if (skills.some((s) => ['🩺 First Aid', '🏥 Nursing', '💊 Medical', '🚑 Emergency Response'].includes(s))) {
    suggestedRoles.push('Medical Support Volunteer')
  }
  if (skills.some((s) => ['💻 Data Entry', '📊 Data Analysis', '📝 Documentation'].includes(s))) {
    suggestedRoles.push('Registration and Data Volunteer')
  }
  if (skills.some((s) => ['🤝 Counselling', '🗣️ Public Speaking', '📚 Teaching'].includes(s))) {
    suggestedRoles.push('Community Outreach Volunteer')
  }

  return {
    skills: [...new Set(skills)],
    languages: [...new Set(languages)],
    suggestedRoles: [...new Set(suggestedRoles)],
    source: 'fallback',
  }
}

// Local AI response generator (works without API)
const generateLocalResponse = (message, language = 'en', userContext = {}) => {
  const msg = message.toLowerCase()
  const isTamil = language === 'ta'
  
  // Event/assignment related
  if (msg.includes('event') || msg.includes('assignment') || msg.includes('opportunity')) {
    return isTamil 
      ? `🎯 உங்கள் திறமைகளுக்கு ஏற்றுக்கொள்ளக்கூடிய நிகழ்வுகள் உள்ளன. Events பக்கம் செல்லவும்.`
      : `🎯 We have volunteer opportunities matching your skills! Check the Events page.`
  }
  
  // Reliability/score related
  if (msg.includes('reliability') || msg.includes('score') || msg.includes('performance')) {
    const score = userContext?.reliabilityScore || 100
    return isTamil
      ? `⭐ உங்கள் நம்பகத்தன்மை மதிப்பு: ${score}%. நீங்கள் ஒரு அருமையான தன்னார்வலர்! 💪`
      : `⭐ Your reliability score is ${score}%! You're fantastic! 💪`
  }
  
  // Skills related
  if (msg.includes('skill') || msg.includes('ability') || msg.includes('can do')) {
    const skills = userContext?.skills?.join(', ') || 'Various skills'
    return isTamil
      ? `🎓 உங்கள் திறமைகள்: ${skills}. கூடுதல் பயிற்சி வகுப்புகள் உள்ளன!`
      : `🎓 Your skills: ${skills}. Great! Check our training programs!`
  }
  
  // Availability related
  if (msg.includes('available') || msg.includes('schedule') || msg.includes('time')) {
    return isTamil
      ? `📅 உங்கள் கிடைமட்ட சமயம் சரியாக அமைக்கப்பட்டுள்ளது. ✅`
      : `📅 Your availability is set correctly. We respect your schedule! ✅`
  }
  
  // General greeting/help
  if (msg.includes('hello') || msg.includes('hi') || msg.includes('help')) {
    const name = userContext?.name || 'Friend'
    return isTamil
      ? `👋 வணக்கம் ${name}! நிகழ்வுகள், திறமைகள் பற்றி கேட்க முடியும்.`
      : `👋 Hello ${name}! I'm here to help. Ask about events, skills, or opportunities!`
  }
  
  // Fallback
  return isTamil
    ? `🤖 Events பக்கம் பார்க்கலாம் அல்லது Support ஐ தொடர்பு கொள்ளலாம்.`
    : `🤖 I can help with events and opportunities! Try asking about what interests you.`
}

export function useGemini() {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  const ensureGeminiConfigured = () => {
    if (!genAI) {
      throw new Error(geminiConfigError)
    }
  }

  const generateWithModelFallback = async (prompt, options = {}) => {
    let lastError = null

    for (const modelName of GEMINI_MODELS) {
      try {
        const model = genAI.getGenerativeModel({
          model: modelName,
          ...options,
        })
        const result = await model.generateContent(prompt)
        const response = await result.response
        return response.text()
      } catch (err) {
        lastError = err
        const message = String(err?.message || '')
        const isMissingModel = message.includes('models/') && message.includes('is not found')
        if (!isMissingModel) break
      }
    }

    throw lastError || new Error('Gemini request failed.')
  }

  const generateContent = async (prompt, options = {}) => {
    setLoading(true)
    setError(null)
    try {
      ensureGeminiConfigured()
      const text = await generateWithModelFallback(prompt, options)
      setLoading(false)
      return text
    } catch (err) {
      setError(err.message)
      setLoading(false)
      throw err
    }
  }

  // Match volunteers to task
  const matchVolunteersToTask = async (task, volunteers) => {
    const prompt = `
You are an expert volunteer coordinator AI. Match volunteers to this task and return ONLY valid JSON.

TASK:
${JSON.stringify(task, null, 2)}

VOLUNTEERS:
${JSON.stringify(volunteers, null, 2)}

Return a JSON array of matches (max 10) sorted by matchScore descending:
[{
  "volunteerId": "string",
  "matchScore": number (0-100),
  "explanation": "2-3 sentences explaining why this volunteer is a good match",
  "noShowRisk": "low|medium|high",
  "recommendedRank": number
}]

ONLY return the JSON array, no other text.`
    
    const text = await generateContent(prompt)
    try {
      const cleaned = text.replace(/```json|```/g, '').trim()
      return JSON.parse(cleaned)
    } catch {
      return []
    }
  }

  // Extract skills from bio/resume text
  const extractSkills = async (bioText) => {
    if (!isGeminiConfigured) {
      return inferSkillsFromText(bioText)
    }

    const prompt = `
Extract volunteer skills from this text and return ONLY valid JSON.
Text: "${bioText}"

Return: {
  "skills": ["skill1", "skill2", ...],
  "languages": ["lang1", ...],
  "suggestedRoles": ["role1", ...]
}
ONLY return JSON, no other text.`
    
    const text = await generateContent(prompt)
    try {
      const cleaned = text.replace(/```json|```/g, '').trim()
      return { ...JSON.parse(cleaned), source: 'gemini' }
    } catch {
      return { skills: [], languages: [], suggestedRoles: [], source: 'gemini' }
    }
  }

  // Generate post-event report
  const generateEventReport = async (eventData) => {
    const prompt = `
You are a volunteer coordination analyst. Generate a post-event report based on this data:
${JSON.stringify(eventData, null, 2)}

Write a professional report with:
1. Summary (2-3 sentences)
2. Key Findings (3-4 bullet points)
3. Recommendations (3 actionable items)

Format as plain text, use bullet points with "•".`
    return await generateContent(prompt)
  }

  // Multilingual chatbot response with context awareness
  const chatbotResponse = async (userMessage, conversationHistory = [], language = 'en', userContext = {}) => {
    try {
      ensureGeminiConfigured()
    } catch (err) {
      // Fallback: Use local AI responses without API
      return generateLocalResponse(userMessage, language, userContext)
    }
    
    const userContextStr = userContext?.name ? `
User Profile:
- Name: ${userContext.name}
- Skills: ${userContext.skills?.join(', ') || 'Not specified'}
- Completed Events: ${userContext.completedEvents || 0}
- Reliability Score: ${userContext.reliabilityScore || 'New volunteer'}
- Availability: ${userContext.availability || 'Flexible'}
- Languages: ${userContext.languages?.join(', ') || 'English'}
` : ''

    const systemPrompt = `You are VolunteerSync AI, a friendly and helpful volunteer coordination assistant.
${userContextStr}

IMPORTANT GUIDELINES:
1. Always respond in ${language === 'ta' ? 'Tamil' : 'English'} (match user language)
2. Be warm, encouraging, and professional
3. Help with: event assignments, availability, skills, volunteer opportunities, platform questions
4. If asked about specific events/assignments, provide helpful guidance
5. Keep responses concise (2-3 sentences max) unless more detail is requested
6. Use emojis occasionally to be friendly
7. If you don't know something, admit it and suggest they contact support
8. For volunteer-related questions, consider their skills and history mentioned above

Recent Context from Conversation:
${conversationHistory.slice(-3).map((msg, i) => `${i + 1}. ${msg.role === 'user' ? 'User' : 'Assistant'}: ${msg.parts?.[0]?.text || ''}`).join('\n')}`

    let lastError = null
    for (const modelName of GEMINI_MODELS) {
      try {
        const model = genAI.getGenerativeModel({ model: modelName })
        const chat = model.startChat({
          history: conversationHistory,
          generationConfig: { maxOutputTokens: 400, temperature: 0.7 },
          systemInstruction: systemPrompt,
        })
        const result = await chat.sendMessage(userMessage)
        return result.response.text()
      } catch (err) {
        console.warn(`Model ${modelName} failed:`, err.message)
        lastError = err
        const message = String(err?.message || '')
        const isMissingModel = message.includes('models/') && message.includes('is not found')
        if (!isMissingModel) break
      }
    }

    // Fallback to local response
    console.log('Gemini API failed, using local response fallback')
    return generateLocalResponse(userMessage, language, userContext)
  }

  // No-show prediction
  const predictNoShow = async (volunteerHistory) => {
    const prompt = `
Analyze this volunteer's history and predict no-show risk. Return ONLY valid JSON.
History: ${JSON.stringify(volunteerHistory)}

Return: {
  "reliabilityScore": number (0-100),
  "riskLevel": "low|medium|high",
  "reasoning": "brief explanation",
  "recommendation": "brief recommendation for organizer"
}
ONLY return JSON.`
    
    const text = await generateContent(prompt)
    try {
      const cleaned = text.replace(/```json|```/g, '').trim()
      return JSON.parse(cleaned)
    } catch {
      return { reliabilityScore: 75, riskLevel: 'low', reasoning: 'Insufficient data' }
    }
  }

  // Fairness analysis
  const analyzeFairness = async (assignmentHistory) => {
    const prompt = `
Analyze these volunteer assignments for fairness. Return ONLY valid JSON.
Data: ${JSON.stringify(assignmentHistory)}

Return: {
  "fairnessScore": number (0-100),
  "flaggedPatterns": ["pattern1", "pattern2"],
  "recommendations": ["rec1", "rec2", "rec3"]
}
ONLY return JSON.`
    
    const text = await generateContent(prompt)
    try {
      const cleaned = text.replace(/```json|```/g, '').trim()
      return JSON.parse(cleaned)
    } catch {
      return { fairnessScore: 80, flaggedPatterns: [], recommendations: [] }
    }
  }

  // Crisis reallocation
  const crisisReallocate = async (task, noShows, availableVolunteers) => {
    const prompt = `
CRISIS MODE: Suggest emergency volunteer substitutes. Return ONLY valid JSON.
Task that needs coverage: ${JSON.stringify(task)}
No-show volunteers: ${JSON.stringify(noShows)}
Available substitutes: ${JSON.stringify(availableVolunteers)}

Return top 5 substitutes:
[{
  "volunteerId": "string",
  "score": number (0-100),
  "reason": "brief reason",
  "currentTask": "what they are currently doing"
}]
ONLY return JSON array.`
    
    const text = await generateContent(prompt)
    try {
      const cleaned = text.replace(/```json|```/g, '').trim()
      return JSON.parse(cleaned)
    } catch {
      return []
    }
  }

  return {
    loading, error,
    generateContent,
    matchVolunteersToTask,
    extractSkills,
    generateEventReport,
    chatbotResponse,
    predictNoShow,
    analyzeFairness,
    crisisReallocate,
  }
}
