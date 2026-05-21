"use client"

import { useEffect, useState } from "react"
import { useApi } from "@/hooks/use-api"

interface ServiceItem {
  id: number
  title: string
  slug: string
  short_description: string
  icon: string
  price_range: string
  pricing_visible: boolean
  consultation_enabled: boolean
  is_active: boolean
  sort_order: number
}

interface ServiceForm {
  title: string
  short_description: string
  icon: string
  price_range: string
  pricing_visible: boolean
  consultation_enabled: boolean
  is_active: boolean
  sort_order: number
  features: string
}

const initialFormState: ServiceForm = {
  title: "",
  short_description: "",
  icon: "",
  price_range: "",
  pricing_visible: false,
  consultation_enabled: true,
  is_active: true,
  sort_order: 0,
  features: "",
}

export default function DashboardServicesPage() {
  const api = useApi()
  const [services, setServices] = useState<ServiceItem[]>([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [form, setForm] = useState<ServiceForm>(initialFormState)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    void fetchServices()
  }, [])

  const fetchServices = async () => {
    try {
      const data = await api.get('/services/')
      const items = Array.isArray(data)
        ? data
        : Array.isArray(data?.results)
        ? data.results
        : []
      setServices(items)
    } catch (err) {
      console.error('Failed to load services:', err)
    } finally {
      setLoading(false)
    }
  }

  const handleChange = (field: keyof ServiceForm, value: string | boolean | number) => {
    setForm((prev) => ({ ...prev, [field]: value }))
  }

  const handleCreate = async () => {
    setSaving(true)
    setError(null)

    const payload = {
      title: form.title,
      short_description: form.short_description,
      icon: form.icon,
      price_range: form.price_range,
      pricing_visible: form.pricing_visible,
      consultation_enabled: form.consultation_enabled,
      is_active: form.is_active,
      sort_order: form.sort_order,
      features: form.features
        .split('\n')
        .map((item) => item.trim())
        .filter(Boolean),
    }

    try {
      await api.post('/services/', payload)
      setForm(initialFormState)
      await fetchServices()
    } catch (err) {
      console.error('Failed to create service:', err)
      setError((err as Error).message || 'Could not create service.')
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async (slug: string) => {
    if (!confirm('Remove this service?')) return

    try {
      await api.delete(`/services/${slug}/`)
      setServices((prev) => prev.filter((service) => service.slug !== slug))
    } catch (err) {
      console.error('Failed to delete service:', err)
      setError((err as Error).message || 'Could not delete service.')
    }
  }

  const toggleActive = async (service: ServiceItem) => {
    try {
      await api.patch(`/services/${service.slug}/`, { is_active: !service.is_active })
      setServices((prev) =>
        prev.map((item) =>
          item.slug === service.slug ? { ...item, is_active: !item.is_active } : item
        )
      )
    } catch (err) {
      console.error('Failed to update service status:', err)
      setError((err as Error).message || 'Could not update service.')
    }
  }

  return (
    <div className="max-w-6xl mx-auto p-6">
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between mb-6">
        <div>
          <h1 className="text-3xl font-bold">Services</h1>
          <p className="text-slate-400">Manage backend services. Add, update, and remove entries dynamically.</p>
        </div>
      </div>

      {loading ? (
        <div>Loading services...</div>
      ) : (
        <div className="space-y-4">
          {services.length ? (
            <div className="grid gap-4">
              {services.map((service) => (
                <div key={service.slug} className="rounded-xl border border-slate-800 bg-slate-950 p-5">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <h2 className="text-xl font-semibold">{service.title}</h2>
                      <p className="text-slate-400">{service.short_description}</p>
                    </div>
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => toggleActive(service)}
                        className="rounded-md border border-slate-700 px-3 py-1 text-sm text-slate-200 hover:border-slate-500"
                      >
                        {service.is_active ? 'Active' : 'Inactive'}
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(service.slug)}
                        className="rounded-md border border-red-500 px-3 py-1 text-sm text-red-400 hover:bg-red-500/10"
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="rounded-xl border border-slate-800 bg-slate-950 p-6 text-slate-400">
              No services available yet.
            </div>
          )}
        </div>
      )}

      <div className="mt-10 rounded-3xl border border-slate-800 bg-slate-950 p-6">
        <h2 className="text-2xl font-semibold mb-4">Create a New Service</h2>

        <div className="grid gap-4 md:grid-cols-2">
          <input
            type="text"
            placeholder="Title"
            value={form.title}
            onChange={(e) => handleChange('title', e.target.value)}
            className="w-full rounded-xl border border-slate-800 bg-slate-900 px-4 py-3 text-white"
          />
          <input
            type="text"
            placeholder="Icon"
            value={form.icon}
            onChange={(e) => handleChange('icon', e.target.value)}
            className="w-full rounded-xl border border-slate-800 bg-slate-900 px-4 py-3 text-white"
          />
          <input
            type="text"
            placeholder="Price Range"
            value={form.price_range}
            onChange={(e) => handleChange('price_range', e.target.value)}
            className="w-full rounded-xl border border-slate-800 bg-slate-900 px-4 py-3 text-white"
          />
          <input
            type="number"
            placeholder="Sort Order"
            value={form.sort_order}
            onChange={(e) => handleChange('sort_order', Number(e.target.value))}
            className="w-full rounded-xl border border-slate-800 bg-slate-900 px-4 py-3 text-white"
          />
          <label className="flex items-center gap-2 text-slate-300">
            <input
              type="checkbox"
              checked={form.pricing_visible}
              onChange={(e) => handleChange('pricing_visible', e.target.checked)}
              className="h-4 w-4 rounded border-slate-700 bg-slate-900"
            />
            Price visible
          </label>
          <label className="flex items-center gap-2 text-slate-300">
            <input
              type="checkbox"
              checked={form.consultation_enabled}
              onChange={(e) => handleChange('consultation_enabled', e.target.checked)}
              className="h-4 w-4 rounded border-slate-700 bg-slate-900"
            />
            Consultation enabled
          </label>
          <label className="flex items-center gap-2 text-slate-300">
            <input
              type="checkbox"
              checked={form.is_active}
              onChange={(e) => handleChange('is_active', e.target.checked)}
              className="h-4 w-4 rounded border-slate-700 bg-slate-900"
            />
            Active
          </label>
        </div>

        <textarea
          placeholder="Short description"
          value={form.short_description}
          onChange={(e) => handleChange('short_description', e.target.value)}
          className="mt-4 w-full rounded-3xl border border-slate-800 bg-slate-900 px-4 py-3 text-white"
        />

        <textarea
          placeholder="Features (one per line)"
          value={form.features}
          onChange={(e) => handleChange('features', e.target.value)}
          className="mt-4 w-full rounded-3xl border border-slate-800 bg-slate-900 px-4 py-3 text-white"
          rows={4}
        />

        {error && <p className="mt-3 text-sm text-red-400">{error}</p>}

        <button
          type="button"
          onClick={handleCreate}
          disabled={saving}
          className="mt-6 rounded-3xl bg-blue-600 px-6 py-3 text-white transition hover:bg-blue-700 disabled:opacity-50"
        >
          {saving ? 'Saving...' : 'Create Service'}
        </button>
      </div>
    </div>
  )
}
