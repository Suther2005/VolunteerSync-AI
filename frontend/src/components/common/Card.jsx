import React from 'react'
import clsx from 'clsx'
export default function Card({children,className='',hover=false,glow=false,onClick}) {
  return (
    <div onClick={onClick} className={clsx('bg-[#161f38] border border-white/07 rounded-2xl',hover&&'transition-all duration-200 hover:border-white/12 hover:-translate-y-0.5 hover:shadow-lg hover:shadow-black/30 cursor-pointer',glow&&'hover:border-blue-500/30',onClick&&'cursor-pointer',className)}>
      {children}
    </div>
  )
}
