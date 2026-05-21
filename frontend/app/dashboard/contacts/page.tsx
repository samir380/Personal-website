'use client'

import { useEffect, useState } from 'react'
import { api } from '@/lib/api'

interface ContactMessage {
  id: string
  name: string
  email: string
  subject: string
  message: string
  lead_status: string
  reply_status: string
  source: string
  created_at: string
}

export default function ContactsAdminPage() {
  const [contacts, setContacts] = useState<ContactMessage[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    async function loadContacts() {
      try {
        const data = await api.getContacts()
        const list = Array.isArray(data)
          ? data
          : Array.isArray(data?.results)
          ? data.results
          : Array.isArray(data?.data)
          ? data.data
          : []

        setContacts(list)
      } catch (err: any) {
        console.error('Contacts fetch failed', err)
        setError(err.message || 'Unable to load contact messages')
      } finally {
        setLoading(false)
      }
    }

    loadContacts()
  }, [])

  if (loading) return <div className="text-white">Loading...</div>

  return (
    <div className="space-y-6">
      {error && (
        <div className="rounded-xl border border-red-500/30 bg-red-950/70 px-4 py-3 text-sm text-red-300">
          {error}
        </div>
      )}
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-white">Contacts</h1>
      </div>

      <div className="bg-slate-900 rounded-xl border border-slate-800 overflow-hidden">
        <table className="w-full">
          <thead>
            <tr className="border-b border-slate-800">
              <th className="text-left px-6 py-4 text-sm font-medium text-slate-400">Name</th>
              <th className="text-left px-6 py-4 text-sm font-medium text-slate-400">Email</th>
              <th className="text-left px-6 py-4 text-sm font-medium text-slate-400">Subject</th>
              <th className="text-left px-6 py-4 text-sm font-medium text-slate-400">Message</th>
              <th className="text-left px-6 py-4 text-sm font-medium text-slate-400">Status</th>
              <th className="text-left px-6 py-4 text-sm font-medium text-slate-400">Source</th>
              <th className="text-left px-6 py-4 text-sm font-medium text-slate-400">Received</th>
            </tr>
          </thead>
          <tbody>
            {contacts.length === 0 ? (
              <tr>
                <td colSpan={5} className="px-6 py-8 text-center text-slate-400">
                  No contact messages found.
                </td>
              </tr>
            ) : (
              contacts.map((contact) => (
                <tr key={contact.id} className="border-b border-slate-800/50">
                  <td className="px-6 py-4 text-white">{contact.name}</td>
                  <td className="px-6 py-4 text-slate-400">{contact.email}</td>
                  <td className="px-6 py-4 text-slate-400">{contact.subject || '-'}</td>
                  <td className="px-6 py-4 text-slate-300 whitespace-normal break-words max-w-[28rem]">{contact.message}</td>
                  <td className="px-6 py-4 text-slate-400">{contact.lead_status}</td>
                  <td className="px-6 py-4 text-slate-400">{contact.source}</td>
                  <td className="px-6 py-4 text-slate-400">{new Date(contact.created_at).toLocaleDateString()}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}
