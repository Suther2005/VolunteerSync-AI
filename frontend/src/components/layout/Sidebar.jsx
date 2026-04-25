import React from 'react'
import { NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { useNotifications } from '../../context/NotificationContext'
import { useLanguage } from '../../context/LanguageContext'
import { useTranslation } from 'react-i18next'
import clsx from 'clsx'
import toast from 'react-hot-toast'

const volunteerLinks = [
  { to: '/volunteer', label: 'nav.dashboard', icon: '🏠', end: true },
  { to: '/volunteer/assignments', label: 'nav.assignments', icon: '📋', badge: 'assignments' },
  { to: '/volunteer/events', label: 'nav.events', icon: '📅' },
  { to: '/volunteer/impact', label: 'nav.impact', icon: '⭐' },
  { to: '/volunteer/notifications', label: 'nav.notifications', icon: '🔔', badge: 'notifications' },
]
const volunteerSettings = [
  { to: '/volunteer/profile', label: 'nav.profile', icon: '👤' },
  { to: '/volunteer/settings', label: 'nav.settings', icon: '⚙️' },
]
const organizerLinks = [
  { to: '/organizer', label: 'nav.dashboard', icon: '🏠', end: true },
  { to: '/organizer/events', label: 'nav.events', icon: '📅', badge: 'events' },
  { to: '/organizer/matching', label: 'nav.matching', icon: '🧠' },
  { to: '/organizer/attendance', label: 'nav.attendance', icon: '✅' },
  { to: '/organizer/analytics', label: 'nav.analytics', icon: '📊' },
  { to: '/organizer/fairness', label: 'nav.fairness', icon: '⚖️' },
]
const organizerSettings = [
  { to: '/organizer/notifications', label: 'nav.notifications', icon: '🔔', badge: 'notifications' },
  { to: '/organizer/settings', label: 'nav.settings', icon: '⚙️' },
]

export default function Sidebar() {
  const { user, userProfile, role, logout } = useAuth()
  const { unreadCount } = useNotifications()
  const { language, switchLanguage } = useLanguage()
  const { t } = useTranslation()
  const navigate = useNavigate()
  const isOrg = role === 'organizer'
  const mainLinks = isOrg ? organizerLinks : volunteerLinks
  const settingLinks = isOrg ? organizerSettings : volunteerSettings
  const initials = user?.displayName?.split(' ').map(n => n[0]).join('').slice(0,2).toUpperCase() || 'VS'

  const handleLogout = () => {
    logout()
    toast.success('Signed out successfully')
    navigate('/')
  }

  const NavItem = ({ to, icon, label, badge, end }) => (
    <NavLink to={to} end={end} className={({ isActive }) => clsx(
      'flex items-center gap-2.5 px-3 py-2.5 rounded-[10px] text-sm font-medium transition-all duration-200 relative group mb-0.5',
      isActive
        ? 'bg-gradient-to-r from-blue-500/15 to-violet-500/10 text-[#4f8ef7] border-l-[3px] border-[#4f8ef7] pl-2.5'
        : 'text-[#8b97b8] hover:bg-[#141d35] hover:text-[#e8edf8]'
    )}>
      <span className="w-4.5 text-center text-base leading-none">{icon}</span>
      <span className="flex-1">{t(label)}</span>
      {badge === 'notifications' && unreadCount > 0 && (
        <span className="bg-[#f75252] text-white text-[10px] font-bold px-1.5 py-0.5 rounded-full">{unreadCount}</span>
      )}
    </NavLink>
  )

  return (
    <aside className="w-60 bg-[#0f1628] border-r border-white/07 flex flex-col fixed h-screen z-40">
      {/* Logo */}
      <div className="px-5 py-6 border-b border-white/07">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 bg-gradient-to-br from-[#4f8ef7] to-[#7c6af7] rounded-[10px] flex items-center justify-center text-sm font-black text-white">VS</div>
          <div>
            <div className="font-head font-extrabold text-base" style={{background:'linear-gradient(135deg,#4f8ef7,#7c6af7)',WebkitBackgroundClip:'text',WebkitTextFillColor:'transparent'}}>VolunteerSync</div>
            <div className="text-[10px] text-[#5a6785] uppercase tracking-widest">{isOrg ? 'Organizer Portal' : 'AI Platform'}</div>
          </div>
        </div>
      </div>

      {/* Nav */}
      <nav className="flex-1 px-3 py-4 overflow-y-auto">
        {mainLinks.map(link => <NavItem key={link.to} {...link} />)}
        <div className="text-[10px] uppercase tracking-widest text-[#5a6785] px-2 pt-4 pb-2">Account</div>
        {settingLinks.map(link => <NavItem key={link.to} {...link} />)}
      </nav>

      {/* Footer */}
      <div className="p-3 border-t border-white/07 space-y-2">
        {/* Language toggle */}
        <div className="flex bg-[#141d35] border border-white/07 rounded-[10px] overflow-hidden">
          {['en','ta'].map(lang => (
            <button key={lang} onClick={() => switchLanguage(lang)}
              className={clsx('flex-1 py-1.5 text-xs font-medium transition-colors',
                language === lang ? 'bg-[#4f8ef7] text-white' : 'text-[#8b97b8] hover:text-white')}>
              {lang === 'en' ? 'EN' : 'தமிழ்'}
            </button>
          ))}
        </div>
        {/* User pill */}
        <div className="flex items-center gap-2.5 px-3 py-2.5 rounded-[10px] bg-[#141d35]">
          <div className="w-8 h-8 rounded-full bg-gradient-to-br from-[#4f8ef7] to-[#7c6af7] flex items-center justify-center text-xs font-bold text-white flex-shrink-0">{initials}</div>
          <div className="flex-1 min-w-0">
            <div className="text-sm font-medium text-[#e8edf8] truncate">{user?.displayName || 'User'}</div>
            <div className="text-xs text-[#5a6785] capitalize">{role}</div>
          </div>
          <button onClick={handleLogout} className="text-[#5a6785] hover:text-[#f75252] transition-colors text-sm" title="Sign out">⎋</button>
        </div>
      </div>
    </aside>
  )
}
