import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import toast from 'react-hot-toast'

export default function Login() {
  const [loading, setLoading] = useState(false)
  const [role, setRole] = useState('volunteer')
  const [formData, setFormData] = useState({
    email: '',
    password: ''
  })
  const navigate = useNavigate()
  const { setMockUser } = useAuth()

  const handleInputChange = (e) => {
    const { name, value } = e.target
    setFormData(prev => ({ ...prev, [name]: value }))
  }

  const handleEmailAuth = async (e) => {
    e.preventDefault()
    setLoading(true)

    try {
      if (!formData.email || !formData.password) {
        toast.error('Please enter email and password')
        return
      }

      const displayName = formData.email.split('@')[0]

      setMockUser({
        uid: 'local-' + Date.now(),
        email: formData.email,
        displayName,
        role
      })

      toast.success('Signed in successfully')
      navigate(role === 'organizer' ? '/organizer' : '/volunteer')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-[#0a0f1e] flex items-center justify-center p-6" style={{background:'radial-gradient(ellipse at 50% 40%,rgba(79,142,247,0.06) 0%,transparent 70%)'}}>
      <div className="w-full max-w-md">
        {/* Logo */}
        <div className="text-center mb-12">
          <div className="w-14 h-14 bg-gradient-to-br from-[#4f8ef7] to-[#7c6af7] rounded-2xl flex items-center justify-center text-2xl mx-auto mb-4 font-black text-white">VS</div>
          <h1 className="font-head text-2xl font-extrabold text-[#e8edf8]">VolunteerSync</h1>
          <p className="text-sm text-[#8b97b8] mt-1">Sign in with any email and password</p>
        </div>

        <div className="bg-[#161f38] border border-white/07 rounded-2xl p-7">
          {/* Role Selection */}
          <div className="mb-6">
            <label className="block text-xs font-semibold text-[#8b97b8] mb-3 uppercase">Account type</label>
            <div className="flex gap-3">
              <button
                onClick={() => setRole('volunteer')}
                className={`flex-1 py-2 px-3 rounded-lg border text-sm font-medium transition-all ${
                  role === 'volunteer'
                    ? 'bg-[#4f8ef7] border-[#4f8ef7] text-white'
                    : 'bg-[#1a2540] border-white/10 text-[#8b97b8] hover:border-[#4f8ef7]/30'
                }`}
              >
                Volunteer
              </button>
              <button
                onClick={() => setRole('organizer')}
                className={`flex-1 py-2 px-3 rounded-lg border text-sm font-medium transition-all ${
                  role === 'organizer'
                    ? 'bg-[#4f8ef7] border-[#4f8ef7] text-white'
                    : 'bg-[#1a2540] border-white/10 text-[#8b97b8] hover:border-[#4f8ef7]/30'
                }`}
              >
                Organizer
              </button>
            </div>
          </div>

          <form onSubmit={handleEmailAuth} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-[#8b97b8] mb-2 uppercase">Email</label>
              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleInputChange}
                placeholder="your@email.com"
                className="w-full px-4 py-2 bg-[#0a0f1e] border border-white/10 rounded-lg text-[#e8edf8] placeholder-[#5a6785] focus:outline-none focus:border-[#4f8ef7]/50 transition-colors"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#8b97b8] mb-2 uppercase">Password</label>
              <input
                type="password"
                name="password"
                value={formData.password}
                onChange={handleInputChange}
                placeholder="••••••••"
                className="w-full px-4 py-2 bg-[#0a0f1e] border border-white/10 rounded-lg text-[#e8edf8] placeholder-[#5a6785] focus:outline-none focus:border-[#4f8ef7]/50 transition-colors"
                required
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 px-4 bg-gradient-to-r from-[#4f8ef7] to-[#7c6af7] hover:from-[#6ba3ff] hover:to-[#9284ff] disabled:opacity-50 rounded-lg font-semibold text-white transition-all"
            >
              {loading ? 'Processing...' : 'Sign In'}
            </button>
          </form>
        </div>

        <p className="text-center mt-4 text-sm">
          <button onClick={()=>navigate('/')} className="text-[#8b97b8] hover:text-[#4f8ef7] transition-colors">← Back to home</button>
        </p>
      </div>
    </div>
  )
}
