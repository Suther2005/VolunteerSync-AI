import React from 'react'
import { useNavigate } from 'react-router-dom'
import { useNotifications } from '../../context/NotificationContext'
import { useLanguage } from '../../context/LanguageContext'
import { useAuth } from '../../context/AuthContext'
import clsx from 'clsx'

export default function Topbar({ title, subtitle, actions }) {
  const { unreadCount } = useNotifications()
  const { language, switchLanguage } = useLanguage()
  const { user, role } = useAuth()
  const navigate = useNavigate()
  const initials = user?.displayName?.split(' ').map(n => n[0]).join('').slice(0,2).toUpperCase() || 'VS'
  const basePath = role === 'organizer' ? '/organizer' : '/volunteer'
  const profilePath = role === 'organizer' ? '/organizer/settings' : '/volunteer/profile'
  return (
    <div className="sticky top-0 z-30 border-b border-white/07 bg-[#0a0f1e]/95 backdrop-blur supports-[backdrop-filter]:bg-[#0a0f1e]/85">
      <div className="flex items-center justify-between gap-4 px-6 py-4 md:px-8">
        <div className="min-w-0">
          <h1 className="font-head text-xl font-bold text-[#e8edf8] truncate">{title}</h1>
          {subtitle && <p className="text-sm text-[#8b97b8] mt-0.5 truncate">{subtitle}</p>}
        </div>
      <div className="flex items-center gap-3">
        {actions}
        <div className="flex bg-[#141d35] border border-white/07 rounded-[10px] overflow-hidden">
          {['en','ta'].map(lang => (
            <button key={lang} onClick={() => switchLanguage(lang)}
              className={clsx('px-3 py-1.5 text-xs font-medium transition-colors',language===lang?'bg-[#4f8ef7] text-white':'text-[#8b97b8] hover:text-white')}>
              {lang==='en'?'EN':'தமிழ்'}
            </button>
          ))}
        </div>
        <button
          onClick={() => navigate(`${basePath}/notifications`)}
          className="relative w-9 h-9 flex items-center justify-center rounded-[10px] bg-[#141d35] border border-white/07 text-[#8b97b8] hover:text-white transition-colors"
          title="Notifications"
        >
          🔔
          {unreadCount > 0 && <span className="absolute top-1 right-1 w-2 h-2 bg-[#f75252] rounded-full"/>}
        </button>
        <button
          onClick={() => navigate(profilePath)}
          className="w-9 h-9 rounded-full bg-gradient-to-br from-[#4f8ef7] to-[#7c6af7] flex items-center justify-center text-xs font-bold text-white cursor-pointer"
          title="Profile"
        >
          {initials}
        </button>
      </div>
      </div>
    </div>
  )
}
