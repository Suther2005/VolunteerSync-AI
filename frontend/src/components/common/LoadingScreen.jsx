import React from 'react'
export default function LoadingScreen() {
  return (
    <div className="min-h-screen bg-[#0a0f1e] flex flex-col items-center justify-center gap-4">
      <div className="w-14 h-14 bg-gradient-to-br from-[#4f8ef7] to-[#7c6af7] rounded-2xl flex items-center justify-center text-xl font-black text-white" style={{animation:'float 3s ease-in-out infinite'}}>VS</div>
      <div className="font-head text-xl font-bold text-[#e8edf8]">VolunteerSync AI</div>
      <div className="flex gap-2">
        {[0,1,2].map(i=><div key={i} className="w-2 h-2 rounded-full bg-[#4f8ef7]" style={{animation:`pulse 1.2s ease-in-out ${i*0.2}s infinite`}}/>)}
      </div>
    </div>
  )
}
