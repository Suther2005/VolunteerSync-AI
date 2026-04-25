import React from 'react'
const colorMap = {
  blue:{bg:'bg-blue-500/15',text:'text-[#4f8ef7]',glow:'#4f8ef7'},
  green:{bg:'bg-emerald-500/12',text:'text-[#22d3a5]',glow:'#22d3a5'},
  amber:{bg:'bg-amber-500/12',text:'text-[#f5a623]',glow:'#f5a623'},
  red:{bg:'bg-red-500/12',text:'text-[#f75252]',glow:'#f75252'},
  purple:{bg:'bg-violet-500/15',text:'text-violet-300',glow:'#8b5cf6'},
}
export default function StatCard({icon,value,label,change,changeType='up',color='blue'}) {
  const c=colorMap[color]
  return (
    <div className="bg-[#161f38] border border-white/07 rounded-2xl p-6 relative overflow-hidden hover:-translate-y-0.5 hover:shadow-lg hover:shadow-black/30 transition-all duration-200">
      <div className="absolute top-0 right-0 w-24 h-24 rounded-full -translate-y-8 translate-x-8 opacity-5" style={{background:c.glow}} />
      <div className={`w-11 h-11 rounded-xl flex items-center justify-center text-xl mb-4 ${c.bg}`}>{icon}</div>
      <div className={`font-head text-3xl font-extrabold mb-1 ${c.text}`}>{value}</div>
      <div className="text-[#8b97b8] text-sm">{label}</div>
      {change&&<div className={`text-xs mt-2 ${changeType==='up'?'text-[#22d3a5]':'text-[#f75252]'}`}>{changeType==='up'?'↑':'↓'} {change}</div>}
    </div>
  )
}
