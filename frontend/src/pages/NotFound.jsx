import React from 'react'
import { useNavigate } from 'react-router-dom'
export default function NotFound() {
  const navigate = useNavigate()
  return (
    <div className="min-h-screen bg-[#0a0f1e] flex flex-col items-center justify-center text-center p-8">
      <div className="w-20 h-20 mb-6 rounded-3xl bg-gradient-to-br from-[#4f8ef7] to-[#7c6af7] flex items-center justify-center text-3xl font-black text-white" style={{animation:'float 3s ease-in-out infinite'}}>VS</div>
      <h1 className="font-head text-6xl font-extrabold text-[#e8edf8] mb-4">404</h1>
      <p className="text-[#8b97b8] text-lg mb-8">Page not found. Let's get you back on track.</p>
      <button onClick={()=>navigate('/')} className="px-8 py-3 rounded-xl bg-gradient-to-r from-[#4f8ef7] to-[#7c6af7] text-white font-semibold hover:-translate-y-0.5 hover:shadow-xl hover:shadow-blue-500/30 transition-all">← Back to Home</button>
    </div>
  )
}
