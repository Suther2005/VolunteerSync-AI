import React from 'react'
import clsx from 'clsx'
const variants = {
  blue:'bg-blue-500/15 text-blue-300 border border-blue-500/25',
  green:'bg-emerald-500/12 text-emerald-400 border border-emerald-500/20',
  amber:'bg-amber-500/12 text-amber-400 border border-amber-500/20',
  red:'bg-red-500/12 text-red-400 border border-red-500/20',
  purple:'bg-violet-500/15 text-violet-300 border border-violet-500/25',
  gray:'bg-white/5 text-[#8b97b8] border border-white/07',
  ai:'bg-gradient-to-r from-blue-500/15 to-violet-500/15 text-violet-300 border border-violet-500/30',
}
export default function Badge({variant='blue',dot=false,children,className=''}) {
  return (
    <span className={clsx('inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium',variants[variant],className)}>
      {dot&&<span className={clsx('w-1.5 h-1.5 rounded-full',{'bg-blue-400':variant==='blue','bg-emerald-400':variant==='green','bg-amber-400':variant==='amber','bg-red-400':variant==='red'})} />}
      {children}
    </span>
  )
}
