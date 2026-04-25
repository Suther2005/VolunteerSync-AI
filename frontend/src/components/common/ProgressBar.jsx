import React from 'react'
const gradients={blue:'from-[#4f8ef7] to-[#7c6af7]',green:'from-[#22d3a5] to-[#4f8ef7]',amber:'from-[#f5a623] to-[#f75252]',red:'from-[#f75252] to-[#f5a623]'}
export default function ProgressBar({value,max=100,color='blue',height=6,showLabel=false}) {
  const pct=Math.min(100,Math.round((value/max)*100))
  return (
    <div>
      <div className="bg-[#141d35] rounded-full overflow-hidden" style={{height}}>
        <div className={`h-full rounded-full bg-gradient-to-r ${gradients[color]} transition-all duration-700`} style={{width:`${pct}%`}}/>
      </div>
      {showLabel&&<div className="flex justify-between text-xs text-[#5a6785] mt-1"><span>{value}</span><span>{pct}%</span></div>}
    </div>
  )
}
