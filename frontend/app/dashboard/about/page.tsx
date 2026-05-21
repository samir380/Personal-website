'use client'

import { useEffect, useState } from 'react'
import { useApi } from '@/hooks/use-api'

interface ProfileData {
  headline?: string
  title?: string
  short_intro?: string
  long_bio?: string
  resume_url?: string
}

export default function DashboardAboutPage() {
  const api = useApi()
  const [profile, setProfile] = useState<ProfileData>({})
  const [resumeFile, setResumeFile] = useState<File | null>(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState<string | null>(null)

  useEffect(() => {
    async function loadProfile() {
      try {
        const data = await api.get('/profile/')
        setProfile(data)
      } catch (err: any) {
        console.error('Failed to load profile:', err)
        setError(err?.message || 'Unable to load profile')
      } finally {
        setLoading(false)
      }
    }

    loadProfile()
  }, [api])

  const handleSave = async () => {
    setSaving(true)
    setError(null)
    setSuccess(null)

    try {
      const formData = new FormData()
      formData.append('headline', profile.headline ?? '')
      formData.append('title', profile.title ?? '')
      formData.append('short_intro', profile.short_intro ?? '')
      formData.append('long_bio', profile.long_bio ?? '')
      if (resumeFile) {
        formData.append('resume', resumeFile)
      }

      const updated = await api.patch('/profile/', formData)
      setProfile(updated)
      setResumeFile(null)
      setSuccess('About information updated successfully.')
    } catch (err: any) {
      console.error('Failed to save profile:', err)
      setError(err?.message || 'Failed to save changes')
    } finally {
      setSaving(false)
    }
  }

  const handleChange = (field: keyof ProfileData, value: string) => {
    setProfile(prev => ({ ...prev, [field]: value }))
  }

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">About Section</h1>
          <p className="text-sm text-slate-400">Edit the about me copy and upload your CV for the public About page.</p>
        </div>
      </div>

      {loading ? (
        <div className="rounded-xl border border-slate-800 bg-slate-900 p-6 text-slate-300">Loading profile…</div>
      ) : (
        <div className="rounded-3xl border border-slate-800 bg-slate-900 p-6 space-y-6">
          {error && (
            <div className="rounded-lg border border-red-500/30 bg-red-950/70 px-4 py-3 text-sm text-red-300">
              {error}
            </div>
          )}

          {success && (
            <div className="rounded-lg border border-green-500/30 bg-emerald-950/70 px-4 py-3 text-sm text-emerald-300">
              {success}
            </div>
          )}

          <div className="grid gap-6">
            <div>
              <label className="block text-sm font-medium mb-2">Headline</label>
              <input
                type="text"
                value={profile.headline ?? ''}
                onChange={(e) => handleChange('headline', e.target.value)}
                className="w-full rounded border border-slate-700 bg-slate-950 px-3 py-2 text-white placeholder:text-slate-500 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">Title</label>
              <input
                type="text"
                value={profile.title ?? ''}
                onChange={(e) => handleChange('title', e.target.value)}
                className="w-full rounded border border-slate-700 bg-slate-950 px-3 py-2 text-white placeholder:text-slate-500 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">Short intro</label>
              <textarea
                value={profile.short_intro ?? ''}
                onChange={(e) => handleChange('short_intro', e.target.value)}
                className="w-full min-h-[100px] rounded border border-slate-700 bg-slate-950 px-3 py-2 text-white placeholder:text-slate-500 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">Long bio</label>
              <textarea
                value={profile.long_bio ?? ''}
                onChange={(e) => handleChange('long_bio', e.target.value)}
                className="w-full min-h-[180px] rounded border border-slate-700 bg-slate-950 px-3 py-2 text-white placeholder:text-slate-500 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
              />
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className="block text-sm font-medium mb-2">Upload CV</label>
                <input
                  type="file"
                  accept=".pdf,.doc,.docx"
                  onChange={(e) => setResumeFile(e.target.files?.[0] ?? null)}
                  className="w-full rounded border border-slate-700 bg-slate-950 px-3 py-2 text-white file:mr-4 file:rounded file:border-0 file:bg-slate-800 file:px-3 file:py-2 file:text-sm file:text-white"
                />
              </div>
              {profile.resume_url && (
                <div className="flex items-end">
                  <a
                    href={profile.resume_url}
                    target="_blank"
                    rel="noreferrer"
                    className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-blue-700"
                  >
                    View current CV
                  </a>
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={handleSave}
              disabled={saving}
              className="inline-flex items-center justify-center rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-medium text-white transition hover:bg-blue-700 disabled:opacity-50"
            >
              {saving ? 'Saving…' : 'Save About Section'}
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
