"use client"

import { useEffect, useState, useCallback } from "react"
import { Plus, Pencil, Trash2, X, Star } from "lucide-react"
import { api } from '@/lib/api'

interface Testimonial {
  id: string
  client_name: string
  client_title?: string
  client_company?: string
  content: string
  rating?: number
  featured: boolean
  is_active: boolean
}

export default function TestimonialsAdminPage() {
  const [testimonials, setTestimonials] = useState<Testimonial[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [showForm, setShowForm] = useState(false)
  const [editingTestimonial, setEditingTestimonial] = useState<Testimonial | null>(null)
  const [formData, setFormData] = useState({
    client_name: "",
    client_title: "",
    client_company: "",
    content: "",
    rating: 5,
    featured: false,
    is_active: true,
  })

  const fetchTestimonials = useCallback(async () => {
    try {
      const data = await api.getTestimonials()
      setTestimonials(Array.isArray(data) ? data : data.results || [])
    } catch (err: any) {
      console.error('Testimonials fetch failed', err)
      setError(err.message || 'Unable to load testimonials')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchTestimonials()
  }, [fetchTestimonials])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    const body = {
      client_name: formData.client_name,
      client_title: formData.client_title,
      client_company: formData.client_company,
      content: formData.content,
      rating: formData.rating,
      featured: formData.featured,
      is_active: formData.is_active,
    }

    try {
      if (editingTestimonial) {
        await api.saveTestimonial(body, editingTestimonial.id)
      } else {
        await api.saveTestimonial(body)
      }
      setShowForm(false)
      setEditingTestimonial(null)
      resetForm()
      fetchTestimonials()
    } catch (err: any) {
      console.error('Save testimonial failed', err)
      alert(err.message || 'Failed to save testimonial')
    }
  }

  const handleDelete = async (id: string) => {
    if (!confirm("Delete this testimonial?")) return

    try {
      await api.deleteTestimonial(id)
      fetchTestimonials()
    } catch (err: any) {
      console.error('Delete testimonial failed', err)
      alert(err.message || 'Failed to delete testimonial')
    }
  }

  const handleEdit = (testimonial: Testimonial) => {
    setEditingTestimonial(testimonial)
    setFormData({
      client_name: testimonial.client_name,
      client_title: testimonial.client_title || "",
      client_company: testimonial.client_company || "",
      content: testimonial.content,
      rating: testimonial.rating || 5,
      featured: testimonial.featured,
      is_active: testimonial.is_active,
    })
    setShowForm(true)
  }

  const resetForm = () => {
    setFormData({
      client_name: "",
      client_title: "",
      client_company: "",
      content: "",
      rating: 5,
      featured: false,
      is_active: true,
    })
  }

  if (loading) return <div className="text-white">Loading...</div>

  return (
    <div className="space-y-6">
      {error && (
        <div className="rounded-xl border border-red-500/30 bg-red-950/70 px-4 py-3 text-sm text-red-300">
          {error}
        </div>
      )}
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-white">Testimonials</h1>
        <button 
          onClick={() => { setShowForm(true); setEditingTestimonial(null); resetForm(); }}
          className="flex items-center gap-2 px-4 py-2 bg-blue-500 hover:bg-blue-600 text-white rounded-lg"
        >
          <Plus className="h-4 w-4" />
          Add Testimonial
        </button>
      </div>

      {showForm && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-slate-900 rounded-xl border border-slate-800 w-full max-w-xl">
            <div className="p-6 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-xl font-bold text-white">
                  {editingTestimonial ? "Edit Testimonial" : "New Testimonial"}
                </h2>
                <button onClick={() => setShowForm(false)} className="text-slate-400 hover:text-white">
                  <X className="h-5 w-5" />
                </button>
              </div>

              <form onSubmit={handleSubmit} className="space-y-4">
                <input
                  type="text"
                  placeholder="Client Name *"
                  required
                  value={formData.client_name}
                  onChange={(e) => setFormData({ ...formData, client_name: e.target.value })}
                  className="w-full px-4 py-2 bg-slate-800 border border-slate-700 rounded-lg text-white"
                />
                <div className="grid grid-cols-2 gap-4">
                  <input
                    type="text"
                    placeholder="Title (e.g., CEO)"
                    value={formData.client_title}
                    onChange={(e) => setFormData({ ...formData, client_title: e.target.value })}
                    className="w-full px-4 py-2 bg-slate-800 border border-slate-700 rounded-lg text-white"
                  />
                  <input
                    type="text"
                    placeholder="Company"
                    value={formData.client_company}
                    onChange={(e) => setFormData({ ...formData, client_company: e.target.value })}
                    className="w-full px-4 py-2 bg-slate-800 border border-slate-700 rounded-lg text-white"
                  />
                </div>
                <textarea
                  placeholder="Testimonial Content *"
                  required
                  rows={4}
                  value={formData.content}
                  onChange={(e) => setFormData({ ...formData, content: e.target.value })}
                  className="w-full px-4 py-2 bg-slate-800 border border-slate-700 rounded-lg text-white"
                />
                <div className="flex items-center gap-4">
                  <label className="text-sm text-slate-400">Rating:</label>
                  <select
                    value={formData.rating}
                    onChange={(e) => setFormData({ ...formData, rating: parseInt(e.target.value) })}
                    className="px-3 py-1 bg-slate-800 border border-slate-700 rounded text-white"
                  >
                    {[1, 2, 3, 4, 5].map(n => (
                      <option key={n} value={n}>{n} ★</option>
                    ))}
                  </select>
                </div>
                <div className="flex gap-4">
                  <label className="flex items-center gap-2 text-sm text-slate-400">
                    <input
                      type="checkbox"
                      checked={formData.featured}
                      onChange={(e) => setFormData({ ...formData, featured: e.target.checked })}
                    />
                    Featured
                  </label>
                  <label className="flex items-center gap-2 text-sm text-slate-400">
                    <input
                      type="checkbox"
                      checked={formData.is_active}
                      onChange={(e) => setFormData({ ...formData, is_active: e.target.checked })}
                    />
                    Active
                  </label>
                </div>
                <div className="flex gap-3">
                  <button type="submit" className="flex-1 py-2 bg-blue-500 hover:bg-blue-600 text-white rounded-lg">
                    {editingTestimonial ? "Update" : "Create"}
                  </button>
                  <button type="button" onClick={() => setShowForm(false)} className="px-4 py-2 border border-slate-700 text-slate-400 rounded-lg">
                    Cancel
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {testimonials.map((t) => (
          <div key={t.id} className="bg-slate-900 p-6 rounded-xl border border-slate-800">
            <div className="flex items-start justify-between mb-4">
              <div>
                <h3 className="text-white font-semibold">{t.client_name}</h3>
                <p className="text-slate-400 text-sm">{t.client_title}{t.client_title && t.client_company ? " at " : ""}{t.client_company}</p>
              </div>
              <div className="flex gap-1">
                <button onClick={() => handleEdit(t)} className="p-1 text-slate-400 hover:text-emerald-400">
                  <Pencil className="h-4 w-4" />
                </button>
                <button onClick={() => handleDelete(t.id)} className="p-1 text-slate-400 hover:text-red-400">
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
            <p className="text-slate-300 text-sm italic">"{t.content}"</p>
            <div className="flex items-center gap-2 mt-4">
              <div className="flex text-amber-400">
                {[...Array(t.rating || 5)].map((_, i) => (
                  <Star key={i} className="h-4 w-4 fill-current" />
                ))}
              </div>
              {t.featured && <span className="px-2 py-1 bg-blue-400/10 text-blue-400 text-xs rounded">Featured</span>}
              {t.is_active && <span className="px-2 py-1 bg-emerald-400/10 text-emerald-400 text-xs rounded">Active</span>}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}