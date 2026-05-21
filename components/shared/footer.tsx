'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { useApi } from '@/hooks/use-api'

interface ContactInfo {
  email: string
  whatsapp: string
  twitter: string
  linkedin: string
  github: string
  facebook: string
}

function normalizeExternalUrl(url?: string) {
  if (!url) return ''
  const trimmed = url.trim()
  if (!trimmed) return ''

  if (/^[a-zA-Z][a-zA-Z\d+-.]*:\/\//.test(trimmed)) {
    return trimmed
  }

  if (/^\/\//.test(trimmed)) {
    return `https:${trimmed}`
  }

  if (/^[a-zA-Z][a-zA-Z\d+-.]*:/.test(trimmed)) {
    return trimmed
  }

  return `https://${trimmed.replace(/^\/+/, '')}`
}

export function Footer() {
  const api = useApi()
  const [contactInfo, setContactInfo] = useState<ContactInfo>({
    email: '',
    whatsapp: '',
    twitter: '',
    linkedin: '',
    github: '',
    facebook: '',
  })

  useEffect(() => {
    const fetchContactInfo = async () => {
      try {
        const response = await api.get('/settings/contact_info/')
        const payload =
          response?.setting_value ??
          response?.data?.setting_value ??
          response?.data ??
          response

        if (payload && typeof payload === 'object') {
          setContactInfo(payload)
        }
      } catch (error) {
        console.error('Failed to load footer contact info:', error)
      }
    }

    void fetchContactInfo()
  }, [])

  const socialLinks = [
    { label: 'Facebook', url: normalizeExternalUrl(contactInfo.facebook) },
    { label: 'LinkedIn', url: normalizeExternalUrl(contactInfo.linkedin) },
    { label: 'Twitter', url: normalizeExternalUrl(contactInfo.twitter) },
    { label: 'GitHub', url: normalizeExternalUrl(contactInfo.github) },
  ].filter((item) => !!item.url)

  return (
    <footer className="bg-slate-950 border-t border-slate-800 py-12">
      <div className="max-w-7xl mx-auto px-6">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div className="col-span-1 md:col-span-2">
            <Link href="/" className="text-xl font-bold text-white">
              Samir<span className="text-blue-400">HQ</span>
            </Link>
            <p className="mt-4 text-slate-400 max-w-sm">
              Building Smart Digital Products, Fintech Systems, and AI-Powered Business Solutions.
            </p>
          </div>
          
          <div>
            <h3 className="text-white font-semibold mb-4">Quick Links</h3>
            <ul className="space-y-2">
              {['About', 'Projects', 'Services', 'Blog', 'Contact'].map((item) => (
                <li key={item}>
                  <Link href={`/${item.toLowerCase()}`} className="text-slate-400 hover:text-white transition-colors">
                    {item}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
          
          <div>
            <h3 className="text-white font-semibold mb-4">Connect</h3>
            <div className="flex flex-wrap gap-4">
              {socialLinks.length > 0 ? (
                socialLinks.map((item) => (
                  <a
                    key={item.label}
                    href={item.url}
                    target="_blank"
                    rel="noreferrer"
                    className="text-slate-400 hover:text-white transition-colors"
                  >
                    {item.label}
                  </a>
                ))
              ) : (
                <div className="text-slate-400">Update contact settings to show social links.</div>
              )}
            </div>
          </div>
        </div>
        
        <div className="mt-12 pt-8 border-t border-slate-800 text-center text-slate-500 text-sm">
          © {new Date().getFullYear()} Samir HQ. All rights reserved.
        </div>
      </div>
    </footer>
  )
}