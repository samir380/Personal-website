'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { useApi } from '../../../hooks/use-api'

interface ContactInfo {
  email: string
  whatsapp: string
  twitter: string
  linkedin: string
  github: string
  facebook: string
  writeup: string
}

export default function ContactSettings() {
  const api = useApi();
  const [contactInfo, setContactInfo] = useState<ContactInfo>({
    email: '',
    whatsapp: '',
    twitter: '',
    linkedin: '',
    github: '',
    facebook: '',
    writeup: '',
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetchContactInfo();
  }, []);

  const fetchContactInfo = async () => {
    try {
      const response = await api.get('/settings/contact_info/')
      const payload =
        response?.setting_value ??
        response?.data?.setting_value ??
        response?.data ??
        response

      if (payload && typeof payload === 'object') {
        setContactInfo(payload as ContactInfo)
      }
    } catch (error) {
      console.error('Failed to fetch contact info:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleSave = async () => {
    setSaving(true);
    try {
      await api.put('/settings/contact_info/', {
        setting_value: contactInfo,
      });
      alert('Contact info updated successfully!');
    } catch (error) {
      console.error('Failed to save contact info:', error);
      alert('Failed to save contact info');
    } finally {
      setSaving(false);
    }
  };

  const handleChange = (field: keyof ContactInfo, value: string) => {
    setContactInfo(prev => ({ ...prev, [field]: value }));
  };

  if (loading) return <div>Loading...</div>;

  return (
    <div className="max-w-2xl mx-auto p-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold">Contact Information Settings</h1>
          <p className="text-sm text-slate-400 mt-1">Update your public contact details and writeup.</p>
        </div>
        <Link
          href="/dashboard/services"
          className="inline-flex items-center justify-center rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-blue-700"
        >
          Add Service
        </Link>
      </div>

      <div className="space-y-4">
        <div>
          <label className="block text-sm font-medium mb-1">Email</label>
          <input
            type="email"
            value={contactInfo.email}
            onChange={(e) => handleChange('email', e.target.value)}
            className="w-full rounded border border-slate-700 bg-slate-900 px-3 py-2 text-white placeholder:text-slate-500 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
          />
        </div>
        
        <div>
          <label className="block text-sm font-medium mb-1">WhatsApp</label>
          <input
            type="text"
            value={contactInfo.whatsapp}
            onChange={(e) => handleChange('whatsapp', e.target.value)}
            className="w-full rounded border border-slate-700 bg-slate-900 px-3 py-2 text-white placeholder:text-slate-500 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
          />
        </div>
        
        <div>
          <label className="block text-sm font-medium mb-1">Twitter (X)</label>
          <input
            type="url"
            value={contactInfo.twitter}
            onChange={(e) => handleChange('twitter', e.target.value)}
            className="w-full rounded border border-slate-700 bg-slate-900 px-3 py-2 text-white placeholder:text-slate-500 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
          />
        </div>
        
        <div>
          <label className="block text-sm font-medium mb-1">LinkedIn</label>
          <input
            type="url"
            value={contactInfo.linkedin}
            onChange={(e) => handleChange('linkedin', e.target.value)}
            className="w-full rounded border border-slate-700 bg-slate-900 px-3 py-2 text-white placeholder:text-slate-500 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
          />
        </div>
        
        <div>
          <label className="block text-sm font-medium mb-1">GitHub</label>
          <input
            type="url"
            value={contactInfo.github}
            onChange={(e) => handleChange('github', e.target.value)}
            className="w-full rounded border border-slate-700 bg-slate-900 px-3 py-2 text-white placeholder:text-slate-500 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
          />
        </div>
        
        <div>
          <label className="block text-sm font-medium mb-1">Facebook</label>
          <input
            type="url"
            value={contactInfo.facebook}
            onChange={(e) => handleChange('facebook', e.target.value)}
            className="w-full rounded border border-slate-700 bg-slate-900 px-3 py-2 text-white placeholder:text-slate-500 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
          />
        </div>

        <div>
          <label className="block text-sm font-medium mb-1 ">Writeup</label>
          <textarea 
            value={contactInfo.writeup}
            onChange={(e) => handleChange('writeup', e.target.value)}
            className="w-full rounded border border-slate-700 bg-slate-900 px-3 py-2 text-white placeholder:text-slate-500 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500 min-h-[120px]"
          />
        </div>
      </div>
      
      <button
        onClick={handleSave}
        disabled={saving}
        className="mt-6 px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 disabled:opacity-50"
      >
        {saving ? 'Saving...' : 'Save Changes'}
      </button>
    </div>
  );
}
