"use client"

import { useEffect, useState } from "react"
import { Navbar } from "@/components/shared/navbar"
import { Footer } from "@/components/shared/footer"
import { Mail, MapPin, Phone } from "lucide-react"
import { useApi } from "@/hooks/use-api"

interface ContactInfo {
  email: string
  whatsapp: string
  twitter: string
  linkedin: string
  github: string
  facebook: string
}

export default function ContactPage() {
  const api = useApi()
  const [contactInfo, setContactInfo] = useState<ContactInfo>({
    email: "",
    whatsapp: "",
    twitter: "",
    linkedin: "",
    github: "",
    facebook: "",
  })
  const [formData, setFormData] = useState({ name: "", email: "", subject: "", message: "" })
  const [submitted, setSubmitted] = useState(false)
  const [loading, setLoading] = useState(true)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)

  useEffect(() => {
    void fetchContactInfo()
  }, [])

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

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setErrorMessage(null)

    try {
      const res = await api.post('/contact/', formData)
      if (res) {
        setSubmitted(true)
        setFormData({ name: "", email: "", subject: "", message: "" })
      }
    } catch (error) {
      console.error('Contact form submission failed:', error)
      setErrorMessage((error as Error).message || 'Failed to send your message.')
    }
  }

  const preferredEmail = contactInfo.email || 'hello@samirhq.com'
  const preferredWhatsapp = contactInfo.whatsapp || '+1 (555) 000-0000'

  return (
    <div className="min-h-screen bg-slate-950 text-white">
      <Navbar />
      <main className="pt-16">
        <div id="contact" className="max-w-7xl mx-auto px-6 py-24">
          <h1 className="text-4xl font-bold mb-12">Get in Touch</h1>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
            <div className="space-y-8">
              <div className="flex items-start gap-4">
                <Mail className="h-6 w-6 text-blue-400 mt-1" />
                <div>
                  <h3 className="text-lg font-semibold">Email</h3>
                  <a href={`mailto:${preferredEmail}`} className="text-slate-400 break-words hover:text-white">
                    {preferredEmail}
                  </a>
                </div>
              </div>
              <div className="flex items-start gap-4">
                <Phone className="h-6 w-6 text-blue-400 mt-1" />
                <div>
                  <h3 className="text-lg font-semibold">WhatsApp</h3>
                  <a href={`https://wa.me/${preferredWhatsapp.replace(/\D/g, '')}`} className="text-slate-400 hover:text-white">
                    {preferredWhatsapp}
                  </a>
                </div>
              </div>
              <div className="flex items-start gap-4">
                <MapPin className="h-6 w-6 text-blue-400 mt-1" />
                <div>
                  <h3 className="text-lg font-semibold">Location</h3>
                  <p className="text-slate-400">Remote / Worldwide</p>
                </div>
              </div>
            </div>

            {submitted ? (
              <div className="bg-emerald-500/10 border border-emerald-500/20 p-8 rounded-xl">
                <h3 className="text-xl font-semibold text-emerald-400 mb-2">Message Sent!</h3>
                <p className="text-slate-400">Thank you for reaching out. I will get back to you soon.</p>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <input
                    type="text"
                    placeholder="Name *"
                    required
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className="px-4 py-3 bg-slate-800 border border-slate-700 rounded-lg text-white"
                  />
                  <input
                    type="email"
                    placeholder="Email *"
                    required
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    className="px-4 py-3 bg-slate-800 border border-slate-700 rounded-lg text-white"
                  />
                </div>
                <input
                  type="text"
                  placeholder="Subject"
                  value={formData.subject}
                  onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                  className="w-full px-4 py-3 bg-slate-800 border border-slate-700 rounded-lg text-white"
                />
                <textarea
                  placeholder="Message *"
                  required
                  rows={6}
                  value={formData.message}
                  onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                  className="w-full px-4 py-3 bg-slate-800 border border-slate-700 rounded-lg text-white"
                />
                {errorMessage && <p className="text-red-400">{errorMessage}</p>}
                <button type="submit" className="w-full py-3 bg-blue-500 hover:bg-blue-600 text-white rounded-lg font-medium">
                  Send Message
                </button>
              </form>
            )}
          </div>
        </div>
      </main>
      <Footer />
    </div>
  )
}
