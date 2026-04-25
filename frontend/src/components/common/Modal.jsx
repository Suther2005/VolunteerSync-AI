import React,{useEffect} from 'react'
export default function Modal({open,onClose,title,children,size='md'}) {
  useEffect(()=>{if(open)document.body.style.overflow='hidden';else document.body.style.overflow='';return()=>{document.body.style.overflow=''}},[open])
  if(!open)return null
  const sizeClass={sm:'max-w-md',md:'max-w-xl',lg:'max-w-2xl',xl:'max-w-4xl'}[size]
  return (
    <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4" onClick={e=>e.target===e.currentTarget&&onClose()}>
      <div className={`bg-[#161f38] border border-white/12 rounded-2xl w-full ${sizeClass} max-h-[90vh] overflow-y-auto shadow-2xl`} style={{animation:'fadeIn 0.3s ease'}}>
        <div className="flex items-center justify-between p-6 pb-0">
          <h2 className="font-head text-xl font-bold text-[#e8edf8]">{title}</h2>
          <button onClick={onClose} className="w-8 h-8 rounded-lg bg-[#141d35] border border-white/07 text-[#8b97b8] hover:text-white flex items-center justify-center">✕</button>
        </div>
        <div className="p-6">{children}</div>
      </div>
    </div>
  )
}
