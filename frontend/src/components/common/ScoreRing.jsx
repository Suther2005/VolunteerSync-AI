import React from 'react'
export default function ScoreRing({score,size=56,color}) {
  const r=(size/2)-6
  const circ=2*Math.PI*r
  const dash=(score/100)*circ
  const c=color||(score>=80?'#22d3a5':score>=60?'#f5a623':'#f75252')
  return (
    <div className="relative flex items-center justify-center" style={{width:size,height:size}}>
      <svg width={size} height={size} style={{transform:'rotate(-90deg)',position:'absolute'}}>
        <circle cx={size/2} cy={size/2} r={r} fill="none" stroke="rgba(255,255,255,0.07)" strokeWidth="5"/>
        <circle cx={size/2} cy={size/2} r={r} fill="none" stroke={c} strokeWidth="5" strokeDasharray={`${dash} ${circ}`} strokeLinecap="round" style={{transition:'stroke-dasharray 0.8s ease'}}/>
      </svg>
      <span className="relative z-10 font-head font-bold text-sm" style={{color:c}}>{score}</span>
    </div>
  )
}
