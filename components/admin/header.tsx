'use client'

import { useAuth } from '@/hooks/use-auth'
import { Bell, User } from 'lucide-react'

export function AdminHeader() {
  const { user } = useAuth()

  return (
    <header className="h-16 bg-slate-900 border-b border-slate-800 flex items-center justify-between px-8">
      <h2 className="text-lg font-semibold text-white">Dashboard</h2>
      
      <div className="flex items-center gap-4">
        <button className="relative p-2 text-slate-400 hover:text-white transition-colors">
          <Bell className="h-5 w-5" />
          <span className="absolute top-1 right-1 h-2 w-2 bg-red-500 rounded-full" />
        </button>
        
        <div className="flex items-center gap-3">
          <div className="h-8 w-8 rounded-full bg-blue-500/10 flex items-center justify-center">
            <User className="h-4 w-4 text-blue-400" />
          </div>
          <div className="hidden md:block">
            <p className="text-sm font-medium text-white">{user?.first_name} {user?.last_name}</p>
            <p className="text-xs text-slate-500 capitalize">{user?.role}</p>
          </div>
        </div>
      </div>
    </header>
  )
}