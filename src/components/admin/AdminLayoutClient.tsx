'use client'
import { useState } from 'react'
import { Menu } from 'lucide-react'
import AdminSidebar from '@/components/admin/AdminSidebar'

export default function AdminLayoutClient({ children }: { children: React.ReactNode }) {
  const [sidebarOpen, setSidebarOpen] = useState(false)

  return (
    <div className="flex h-screen overflow-hidden">
      <AdminSidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      <div className="flex flex-1 flex-col overflow-hidden">
        {/* Mobile top bar */}
        <div className="flex items-center gap-3 border-b border-[rgba(255,215,0,0.1)] bg-[rgba(20,8,30,0.9)] px-4 py-3 md:hidden">
          <button
            onClick={() => setSidebarOpen(true)}
            className="rounded-lg p-2 text-[rgba(255,215,0,0.6)] hover:bg-[rgba(255,215,0,0.08)] hover:text-[#ffd700]"
            aria-label="Open menu"
          >
            <Menu className="h-5 w-5" />
          </button>
          <p className="font-serif text-base text-gold-gradient">Ojas CMS</p>
        </div>

        <main className="flex-1 overflow-y-auto bg-[rgba(10,4,20,0.8)] p-4 md:p-8">
          {children}
        </main>
      </div>
    </div>
  )
}
