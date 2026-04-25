import React from 'react'
import clsx from 'clsx'

const variants = {
  primary: 'bg-gradient-to-r from-[#4f8ef7] to-[#7c6af7] text-white shadow-lg shadow-blue-500/20 hover:shadow-blue-500/40 hover:-translate-y-0.5',
  secondary: 'bg-[#1a2540] text-[#e8edf8] border border-white/10 hover:bg-[#141d35] hover:border-[#4f8ef7]/50',
  ghost: 'bg-transparent text-[#8b97b8] border border-white/07 hover:bg-[#141d35] hover:text-[#e8edf8]',
  danger: 'bg-red-500/10 text-[#f75252] border border-red-500/30 hover:bg-red-500/20',
  success: 'bg-emerald-500/10 text-[#22d3a5] border border-emerald-500/30 hover:bg-emerald-500/20',
}
const sizes = {
  xs: 'px-3 py-1.5 text-xs rounded-lg',
  sm: 'px-4 py-2 text-sm rounded-[10px]',
  md: 'px-5 py-2.5 text-sm rounded-[10px]',
  lg: 'px-7 py-3.5 text-base rounded-[12px]',
  icon: 'w-9 h-9 p-0 justify-center rounded-[10px]',
}

export default function Button({ variant = 'primary', size = 'md', className = '', loading = false, icon, children, ...props }) {
  return (
    <button
      className={clsx('inline-flex items-center gap-2 font-medium transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer', variants[variant], sizes[size], className)}
      disabled={loading || props.disabled}
      {...props}
    >
      {loading ? <span className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin" /> : icon}
      {children}
    </button>
  )
}
