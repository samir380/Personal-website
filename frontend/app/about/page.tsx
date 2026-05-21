'use client'

import { useEffect, useState } from 'react'
import { Navbar } from '@/components/shared/navbar'
import { Footer } from '@/components/shared/footer'
import { api } from '@/lib/api'

interface ProfileData {
  headline?: string
  title?: string
  short_intro?: string
  long_bio?: string
  resume_url?: string
}

export default function AboutPage() {
  const [profile, setProfile] = useState<ProfileData | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function fetchProfile() {
      try {
        const data = await api.getProfile()
        setProfile(data)
      } catch (error) {
        console.error('Failed to load about data:', error)
      } finally {
        setLoading(false)
      }
    }

    fetchProfile()
  }, [])

  return (
    <div className="min-h-screen bg-slate-950 text-white">
      <Navbar />
      <main className="pt-16">
        <div className="max-w-4xl mx-auto px-6 py-24">
          <h1 className="text-4xl font-bold mb-8">About <span className="text-blue-400">Samir</span></h1>
          <div className="space-y-8">
            <div className="rounded-3xl border border-slate-800 bg-slate-900 p-10 shadow-xl shadow-slate-950/20">
              <p className="text-blue-300 uppercase tracking-[0.24em] text-xs font-semibold mb-4">About Me</p>
              {loading ? (
                <p className="text-slate-400">Loading…</p>
              ) : (
                <>
                  <h2 className="text-3xl font-semibold text-white mb-4">{profile?.headline ?? 'Building Smart Digital Products'}</h2>
                  <p className="text-slate-300 leading-relaxed text-lg mb-6">
                    {profile?.short_intro ?? 'Founder-level engineering with a focus on scalable, production-grade systems.'}
                  </p>
                  <div className="prose prose-invert max-w-none text-slate-300">
                    <p>{profile?.long_bio ?? 'Building Smart Digital Products, Fintech Systems, and AI-Powered Business Solutions.'}</p>
                  </div>
                </>
              )}
            </div>

            {profile?.resume_url && (
              <div className="rounded-3xl border border-slate-800 bg-slate-900 p-8">
                <h3 className="text-xl font-semibold text-white mb-3">Download CV</h3>
                <a
                  href={profile.resume_url}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-blue-700"
                >
                  View CV
                </a>
              </div>
            )}
          </div>
        </div>
      </main>
      <Footer />
    </div>
  )
}
