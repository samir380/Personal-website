'use client'

import { useEffect, useState } from 'react'
import { api } from '@/lib/api'

export default function DashboardPage() {
  const [stats, setStats] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    async function loadStats() {
      try {
        const data = await api.getDashboardStats()
        setStats(data)
      } catch (err: any) {
        console.error('Dashboard fetch failed', err)
        setError(err.message || 'Unable to load dashboard stats')
      } finally {
        setLoading(false)
      }
    }

    loadStats()
  }, [])

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-white">Loading...</div>
      </div>
    )
  }

  const cards = [
    { label: 'Total Projects', value: stats?.total_projects || 0, color: 'text-blue-400' },
    { label: 'Blog Posts', value: stats?.total_blog_posts || 0, color: 'text-emerald-400' },
    { label: 'Inquiries', value: stats?.total_inquiries || 0, color: 'text-amber-400' },
    { label: 'Testimonials', value: stats?.total_testimonials || 0, color: 'text-purple-400' },
  ]

  return (
    <div className="space-y-8">
      {error && (
        <div className="rounded-xl border border-red-500/30 bg-red-950/70 px-4 py-3 text-sm text-red-300">
          {error}
        </div>
      )}
      <div>
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-white mb-2">Dashboard</h1>
            <p className="text-slate-400">Welcome back to your digital headquarters</p>
          </div>
          <a
            href="/dashboard/settings"
            className="inline-flex items-center justify-center rounded-lg bg-blue-500 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-600"
          >
            Manage Contact Info
          </a>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {cards.map((card) => (
          <div key={card.label} className="bg-slate-900 p-6 rounded-xl border border-slate-800">
            <p className="text-slate-400 text-sm">{card.label}</p>
            <p className={`text-3xl font-bold mt-2 ${card.color}`}>{card.value}</p>
          </div>
        ))}
      </div>
    </div>
  )
}