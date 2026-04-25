import React from 'react'
import clsx from 'clsx'
export default function SkillChip({skill,selected,onToggle,removable,onRemove}) {
  return (
    <span onClick={onToggle} className={clsx('inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium transition-all duration-150 cursor-pointer select-none',selected?'bg-blue-500/25 border border-blue-500/50 text-blue-300':'bg-blue-500/10 border border-blue-500/20 text-blue-400 hover:bg-blue-500/20')}>
      {skill}
      {removable&&<span onClick={e=>{e.stopPropagation();onRemove?.()}} className="opacity-60 hover:opacity-100 ml-0.5">✕</span>}
    </span>
  )
}
