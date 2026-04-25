import React, { useState, useRef, useEffect } from 'react'
import { useGemini } from '../../hooks/useGemini'
import { useAuth } from '../../context/AuthContext'
import { useLanguage } from '../../context/LanguageContext'
import { useTranslation } from 'react-i18next'

export default function ChatBot() {
  const [open, setOpen] = useState(false)
  const [messages, setMessages] = useState([
    { role: 'ai', text: '👋 வணக்கம்! Hello! I\'m your VolunteerSync AI assistant. Ask me anything about your assignments, events, skills, or volunteer journey! 🚀' }
  ])
  const [input, setInput] = useState('')
  const [typing, setTyping] = useState(false)
  const bodyRef = useRef(null)
  const { chatbotResponse, loading } = useGemini()
  const { userProfile, user } = useAuth()
  const { language } = useLanguage()
  const { t } = useTranslation()

  useEffect(() => {
    if (bodyRef.current) bodyRef.current.scrollTop = bodyRef.current.scrollHeight
  }, [messages, typing])

  const send = async () => {
    const msg = input.trim()
    if (!msg || loading) return
    setInput('')
    setMessages(prev => [...prev, { role: 'user', text: msg }])
    setTyping(true)
    try {
      // Prepare conversation history for Gemini
      const history = messages.slice(-6).map(m => ({
        role: m.role === 'user' ? 'user' : 'model',
        parts: [{ text: m.text }]
      }))
      
      // Prepare user context for personalized responses
      const userContext = {
        name: userProfile?.displayName || user?.displayName || 'Friend',
        skills: userProfile?.skills || [],
        completedEvents: userProfile?.completedEvents || 0,
        reliabilityScore: userProfile?.reliabilityScore || 100,
        availability: userProfile?.availability || 'Flexible',
        languages: userProfile?.languages || ['English']
      }
      
      // Call Gemini API with context
      const response = await chatbotResponse(msg, history, language, userContext)
      setMessages(prev => [...prev, { role: 'ai', text: response }])
    } catch (error) {
      console.error('Chat error:', error)
      setMessages(prev => [...prev, { role: 'ai', text: '🤖 I\'m using a quick response mode right now. Try asking about events, your skills, or availability!' }])
    } finally {
      setTyping(false)
    }
  }

  return (
    <div className="fixed bottom-6 right-6 z-50">
      {open && (
        <div className="absolute bottom-16 right-0 w-80 bg-[#161f38] border border-white/12 rounded-2xl overflow-hidden shadow-2xl" style={{animation:'slideIn 0.3s ease'}}>
          {/* Header */}
          <div className="bg-gradient-to-r from-[#4f8ef7] to-[#7c6af7] px-4 py-3 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="text-xl">🤖</span>
              <div>
                <div className="text-sm font-semibold text-white">{t('chat.title')}</div>
                <div className="text-xs text-white/70">{t('chat.subtitle')}</div>
              </div>
            </div>
            <button onClick={() => setOpen(false)} className="text-white/70 hover:text-white w-6 h-6 flex items-center justify-center">✕</button>
          </div>
          {/* Messages */}
          <div ref={bodyRef} className="p-4 flex flex-col gap-2 overflow-y-auto" style={{maxHeight:'280px'}}>
            {messages.map((m, i) => (
              <div key={i} className={`max-w-[85%] px-3 py-2.5 rounded-xl text-sm leading-relaxed ${
                m.role === 'user'
                  ? 'bg-gradient-to-r from-[#4f8ef7] to-[#7c6af7] text-white self-end rounded-tr-sm'
                  : 'bg-[#141d35] border border-white/07 text-[#c8d3e8] self-start rounded-tl-sm'
              }`} dangerouslySetInnerHTML={{__html: m.text}} />
            ))}
            {typing && (
              <div className="bg-[#141d35] border border-white/07 rounded-xl rounded-tl-sm px-4 py-3 self-start">
                <div className="flex gap-1">{[0,1,2].map(i=><div key={i} className="w-1.5 h-1.5 bg-[#4f8ef7] rounded-full" style={{animation:`pulse 1s ease ${i*0.2}s infinite`}}/>)}</div>
              </div>
            )}
            {/* Show suggestions for first message */}
            {messages.length === 1 && !typing && (
              <div className="text-xs text-[#5a6785] mt-2 flex flex-col gap-1.5">
                <div>💡 Try asking:</div>
                <button onClick={() => setInput('What events match my skills?')} className="text-left hover:text-[#4f8ef7] transition">→ What events match my skills?</button>
                <button onClick={() => setInput('Tell me about my reliability score')} className="text-left hover:text-[#4f8ef7] transition">→ Tell me about my reliability</button>
                <button onClick={() => setInput('When are the next volunteer opportunities?')} className="text-left hover:text-[#4f8ef7] transition">→ What are the next opportunities?</button>
              </div>
            )}
          </div>
          {/* Input */}
          <div className="flex gap-2 p-3 border-t border-white/07">
            <input
              value={input}
              onChange={e => setInput(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && send()}
              placeholder={t('chat.placeholder')}
              className="flex-1 bg-[#141d35] border border-white/07 rounded-[10px] px-3 py-2 text-sm text-[#e8edf8] placeholder-[#5a6785] focus:border-[#4f8ef7] outline-none"
            />
            <button onClick={send} disabled={!input.trim() || loading}
              className="w-9 h-9 bg-gradient-to-r from-[#4f8ef7] to-[#7c6af7] rounded-[10px] flex items-center justify-center text-white disabled:opacity-50">→</button>
          </div>
        </div>
      )}
      <button
        onClick={() => setOpen(!open)}
        className="w-13 h-13 bg-gradient-to-r from-[#4f8ef7] to-[#7c6af7] rounded-full flex items-center justify-center text-2xl shadow-lg shadow-blue-500/30 hover:shadow-blue-500/50 hover:scale-110 transition-all duration-200"
        style={{width:'52px',height:'52px'}}
      >
        {open ? '✕' : '🤖'}
      </button>
    </div>
  )
}
