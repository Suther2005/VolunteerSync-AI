import React from 'react'
export default function ExplanationBox({explanation,risk='low'}) {
  const riskColor={low:'border-emerald-500/20 bg-emerald-500/04',medium:'border-amber-500/20 bg-amber-500/04',high:'border-red-500/20 bg-red-500/04'}
  return (
    <div className={`rounded-xl p-3.5 border text-sm text-[#8b97b8] leading-relaxed ${riskColor[risk]||riskColor.low}`} style={{background:'linear-gradient(135deg,rgba(79,142,247,0.04),rgba(124,106,247,0.04))'}}>
      <div className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-violet-500/15 text-violet-300 border border-violet-500/25 mb-2">✦ Gemini Explanation</div>
      <p className="mt-1" dangerouslySetInnerHTML={{__html:explanation}}/>
    </div>
  )
}
