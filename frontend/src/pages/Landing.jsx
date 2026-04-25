import React from 'react'
import { useNavigate } from 'react-router-dom'
import { useLanguage } from '../context/LanguageContext'

const features = [
  { icon: '🧠', title: 'Smart matching', desc: 'See why each volunteer fits a role, not just a score.', color: 'rgba(79,142,247,0.15)' },
  { icon: '🌐', title: 'Tamil and English', desc: 'Switch languages anytime without losing the flow.', color: 'rgba(34,211,165,0.12)' },
  { icon: '⚠️', title: 'No-show alerts', desc: 'Get a heads-up early when an assignment needs backup support.', color: 'rgba(245,166,35,0.12)' },
  { icon: '📊', title: 'Clear reports', desc: 'Review what happened after the event with plain-language summaries.', color: 'rgba(45,212,191,0.12)' },
]
const stats = [
  { n: '47K+', l: 'Volunteers Matched' }, { n: '1,200+', l: 'Events Coordinated' },
  { n: '94%', l: 'Match Accuracy' }, { n: '3 min', l: 'Avg Match Time' },
]

export default function Landing() {
  const navigate = useNavigate()
  const { language, switchLanguage } = useLanguage()

  return (
    <div className="min-h-screen bg-[#0a0f1e] text-[#e8edf8]" style={{fontFamily:"'DM Sans',sans-serif"}}>
      {/* Nav */}
      <nav className="flex items-center justify-between px-12 py-5 border-b border-white/07">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-[10px] bg-gradient-to-br from-[#4f8ef7] to-[#7c6af7] flex items-center justify-center text-sm font-black text-white">VS</div>
          <span className="font-head text-lg font-extrabold" style={{background:'linear-gradient(135deg,#4f8ef7,#7c6af7)',WebkitBackgroundClip:'text',WebkitTextFillColor:'transparent'}}>VolunteerSync AI</span>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex bg-[#141d35] border border-white/07 rounded-[10px] overflow-hidden">
            {['en','ta'].map(lang=>(
              <button key={lang} onClick={()=>switchLanguage(lang)}
                className={`px-4 py-2 text-sm font-medium transition-colors ${language===lang?'bg-[#4f8ef7] text-white':'text-[#8b97b8] hover:text-white'}`}>
                {lang==='en'?'EN':'தமிழ்'}
              </button>
            ))}
          </div>
          <button onClick={()=>navigate('/login')} className="px-4 py-2 rounded-[10px] bg-[#141d35] border border-white/07 text-[#8b97b8] hover:text-white text-sm transition-colors">Sign In</button>
          <button onClick={()=>navigate('/volunteer')} className="px-4 py-2 rounded-[10px] bg-[#141d35] border border-white/07 text-[#8b97b8] hover:text-white text-sm transition-colors">Dashboard</button>
          <button onClick={()=>navigate('/volunteer')} className="px-5 py-2 rounded-[10px] bg-gradient-to-r from-[#4f8ef7] to-[#7c6af7] text-white text-sm font-medium hover:-translate-y-0.5 hover:shadow-lg hover:shadow-blue-500/30 transition-all">Get Started</button>
        </div>
      </nav>

      {/* Hero */}
      <section className="flex flex-col items-center text-center px-8 py-24" style={{background:'radial-gradient(ellipse at 50% 40%,rgba(79,142,247,0.08) 0%,transparent 70%)'}}>
        <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-blue-500/10 border border-blue-500/20 text-sm text-blue-300 mb-8">
          ✦ Smart volunteer coordination
        </div>
        <h1 className="font-head text-6xl font-extrabold leading-tight mb-6 max-w-4xl">
          Connect volunteers to the right event, faster.
        </h1>
        <p className="text-lg text-[#8b97b8] max-w-2xl mb-10 leading-relaxed">
          A clean workspace for coordinators and volunteers to match tasks, check updates, and keep events moving without confusion.
        </p>
        <div className="flex gap-4 flex-wrap justify-center mb-12">
          <button onClick={()=>navigate('/volunteer')} className="px-8 py-4 rounded-[12px] bg-gradient-to-r from-[#4f8ef7] to-[#7c6af7] text-white text-base font-semibold hover:-translate-y-1 hover:shadow-xl hover:shadow-blue-500/30 transition-all">
            Start as volunteer
          </button>
          <button onClick={()=>navigate('/organizer')} className="px-8 py-4 rounded-[12px] bg-[#161f38] border border-white/10 text-[#e8edf8] text-base hover:border-[#4f8ef7]/50 hover:-translate-y-1 transition-all">
            Open organizer view
          </button>
        </div>
      </section>

      {/* Stats */}
      <section className="flex justify-center gap-20 py-12 border-y border-white/07">
        {stats.map(s=>(
          <div key={s.n} className="text-center">
            <div className="font-head text-4xl font-extrabold mb-1" style={{background:'linear-gradient(135deg,#4f8ef7,#7c6af7)',WebkitBackgroundClip:'text',WebkitTextFillColor:'transparent'}}>{s.n}</div>
            <div className="text-sm text-[#8b97b8]">{s.l}</div>
          </div>
        ))}
      </section>

      {/* Features */}
      <section className="grid grid-cols-2 gap-6 px-12 py-16 border-b border-white/07">
        {features.map(f=>(
          <div key={f.title} className="bg-[#161f38] border border-white/07 rounded-2xl p-7 hover:-translate-y-1 hover:border-white/12 hover:shadow-lg hover:shadow-black/30 transition-all duration-300 cursor-default">
            <div className="w-13 h-13 rounded-xl flex items-center justify-center text-2xl mb-4" style={{background:f.color,width:'52px',height:'52px'}}>{f.icon}</div>
            <h3 className="font-head text-lg font-bold mb-2">{f.title}</h3>
            <p className="text-sm text-[#8b97b8] leading-relaxed">{f.desc}</p>
          </div>
        ))}
      </section>

      {/* Footer */}
      <footer className="text-center py-8 text-sm text-[#5a6785]">
        <div className="mb-2">VolunteerSync AI · Clear coordination for real events</div>
      </footer>
    </div>
  )
}
