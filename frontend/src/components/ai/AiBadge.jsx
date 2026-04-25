import React from 'react'
export default function AiBadge({label='Powered by Gemini',className=''}) {
  return (
    <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-gradient-to-r from-blue-500/15 to-violet-500/15 text-violet-300 border border-violet-500/30 ${className}`}>
      ✦ {label}
    </span>
  )
}
