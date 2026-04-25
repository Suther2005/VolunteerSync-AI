import React from 'react'
import Sidebar from './Sidebar'
import Topbar from './Topbar'

export default function PageLayout({ title, subtitle, actions, children }) {
  return (
    <div className="flex min-h-screen bg-[#0a0f1e]">
      <Sidebar />
      <main className="flex-1 ml-60 flex flex-col min-h-screen">
        <Topbar title={title} subtitle={subtitle} actions={actions} />
        <div className="flex-1 px-6 py-8 md:px-8">
          <div className="mx-auto w-full max-w-[1440px]">{children}</div>
        </div>
      </main>
    </div>
  )
}
