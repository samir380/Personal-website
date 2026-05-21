'use client'

import { useEffect, useState, useCallback } from 'react'
import { api } from '@/lib/api'

const PROJECT_STATUS_OPTIONS = [
  { value: 'in_progress', label: 'In Progress' },
  { value: 'completed', label: 'Completed' },
  { value: 'archived', label: 'Archived' },
]

const normalizeList = (data: any) =>
  Array.isArray(data)
    ? data
    : Array.isArray(data?.results)
    ? data.results
    : Array.isArray(data?.data)
    ? data.data
    : []

export default function ProjectsAdminPage() {
  const [projects, setProjects] = useState<any[]>([])
  const [categories, setCategories] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [formError, setFormError] = useState<string | null>(null)
  const [showForm, setShowForm] = useState(false)
  const [editingProject, setEditingProject] = useState<any | null>(null)
  const [formData, setFormData] = useState({
    title: '',
    slug: '',
    short_description: '',
    full_case_study: '',
    category_id: '',
    technologies: '',
    project_status: 'completed',
    github_link: '',
    live_demo_link: '',
    featured: false,
    meta_title: '',
    meta_description: '',
    sort_order: 0,
    images: [] as File[],
  })

  const loadProjects = useCallback(async () => {
    try {
      const data = await api.getProjects()
      setProjects(normalizeList(data))
    } catch (err: any) {
      console.error('Projects fetch failed', err)
      setError(err.message || 'Unable to load projects')
    }
  }, [])

  const loadCategories = useCallback(async () => {
    try {
      const data = await api.getProjectCategories()
      setCategories(normalizeList(data))
    } catch (err: any) {
      console.error('Project categories fetch failed', err)
    }
  }, [])

  useEffect(() => {
    setLoading(true)
    Promise.all([loadProjects(), loadCategories()]).finally(() => setLoading(false))
  }, [loadProjects, loadCategories])

  const openForm = (project?: any) => {
    if (project) {
      setEditingProject(project)
      setFormData({
        title: project.title || '',
        slug: project.slug || '',
        short_description: project.short_description || '',
        full_case_study: project.full_case_study || '',
        category_id: project.category?.id || '',
        technologies: Array.isArray(project.technologies)
          ? project.technologies.join(', ')
          : project.technologies || '',
        project_status: project.project_status || 'completed',
        github_link: project.github_link || '',
        live_demo_link: project.live_demo_link || '',
        featured: project.featured || false,
        meta_title: project.meta_title || '',
        meta_description: project.meta_description || '',
        sort_order: project.sort_order || 0,
        images: [],
      })
    } else {
      setEditingProject(null)
      setFormData({
        title: '',
        slug: '',
        short_description: '',
        full_case_study: '',
        category_id: '',
        technologies: '',
        project_status: 'completed',
        github_link: '',
        live_demo_link: '',
        featured: false,
        meta_title: '',
        meta_description: '',
        sort_order: 0,
        images: [],
      })
    }
    setFormError(null)
    setShowForm(true)
  }

  const closeForm = () => {
    setShowForm(false)
    setEditingProject(null)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setFormError(null)
    setSaving(true)

    const payload = {
      title: formData.title,
      slug: formData.slug || undefined,
      short_description: formData.short_description,
      full_case_study: formData.full_case_study,
      category_id: formData.category_id || null,
      technologies: formData.technologies
        .split(',')
        .map((item) => item.trim())
        .filter(Boolean),
      project_status: formData.project_status,
      github_link: formData.github_link,
      live_demo_link: formData.live_demo_link,
      featured: formData.featured,
      sort_order: Number(formData.sort_order) || 0,
      meta_title: formData.meta_title,
      meta_description: formData.meta_description,
    }

    const form = new FormData()
    Object.entries(payload).forEach(([key, value]) => {
      if (value === undefined || value === null) return
      if (Array.isArray(value)) {
        form.append(key, JSON.stringify(value))
      } else {
        form.append(key, String(value))
      }
    })
    formData.images?.forEach((image) => form.append('images', image))
    const body: any = form

    try {
      if (editingProject) {
        await api.updateProject(editingProject.slug, body)
      } else {
        await api.createProject(body)
      }
      await loadProjects()
      closeForm()
    } catch (err: any) {
      console.error('Project save failed', err)
      setFormError(err.message || 'Failed to save project')
    } finally {
      setSaving(false)
    }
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
        <h1 className="text-2xl font-bold text-white">Projects</h1>
        <button
          type="button"
          onClick={() => openForm()}
          className="px-4 py-2 bg-blue-500 hover:bg-blue-600 text-white rounded-lg"
        >
          Add Project
        </button>
      </div>

      <div className="bg-slate-900 rounded-xl border border-slate-800 overflow-hidden">
        <table className="w-full">
          <thead>
            <tr className="border-b border-slate-800">
              <th className="text-left px-6 py-4 text-sm font-medium text-slate-400">Title</th>
              <th className="text-left px-6 py-4 text-sm font-medium text-slate-400">Status</th>
              <th className="text-left px-6 py-4 text-sm font-medium text-slate-400">Featured</th>
              <th className="text-right px-6 py-4 text-sm font-medium text-slate-400">Actions</th>
            </tr>
          </thead>
          <tbody>
            {projects.length === 0 ? (
          <tr>
            <td colSpan={4} className="px-6 py-8 text-center text-slate-400">
              No projects found.
            </td>
          </tr>
        ) : (
          projects.map((project) => (
            <tr key={project.id} className="border-b border-slate-800/50">
              <td className="px-6 py-4 text-white">{project.title}</td>
              <td className="px-6 py-4">
                <span className={`px-2 py-1 text-xs rounded-full ${
                  project.project_status === 'completed' 
                    ? 'bg-emerald-400/10 text-emerald-400' 
                    : 'bg-amber-400/10 text-amber-400'
                }`}>
                  {project.project_status}
                </span>
              </td>
              <td className="px-6 py-4 text-slate-400">
                {project.featured ? 'Yes' : 'No'}
              </td>
              <td className="px-6 py-4 text-right">
                <button
                  type="button"
                  onClick={() => openForm(project)}
                  className="text-blue-400 hover:text-blue-300 text-sm"
                >
                  Edit
                </button>
              </td>
            </tr>
          ))
        )}
          </tbody>
        </table>
      </div>

      {showForm && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4">
          <div className="w-full max-w-3xl overflow-hidden rounded-2xl bg-slate-900 border border-slate-800">
            <div className="flex items-center justify-between border-b border-slate-800 px-6 py-4">
              <div>
                <h2 className="text-xl font-bold text-white">
                  {editingProject ? 'Edit Project' : 'New Project'}
                </h2>
                <p className="text-sm text-slate-400">
                  Add or update project details for the portfolio.
                </p>
              </div>
              <button
                type="button"
                onClick={closeForm}
                className="text-slate-400 hover:text-white"
              >
                Close
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4 px-6 py-6">
              {formError && (
                <div className="rounded-xl border border-red-500/30 bg-red-950/70 px-4 py-3 text-sm text-red-300">
                  {formError}
                </div>
              )}

              <div className="grid gap-4 md:grid-cols-2">
                <input
                  type="text"
                  placeholder="Title"
                  required
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  className="w-full rounded-lg border border-slate-700 bg-slate-800 px-4 py-3 text-white"
                />
                <input
                  type="text"
                  placeholder="Slug (optional)"
                  value={formData.slug}
                  onChange={(e) => setFormData({ ...formData, slug: e.target.value })}
                  className="w-full rounded-lg border border-slate-700 bg-slate-800 px-4 py-3 text-white"
                />
              </div>

              <div className="grid gap-4 md:grid-cols-2">
                <select
                  value={formData.category_id}
                  onChange={(e) => setFormData({ ...formData, category_id: e.target.value })}
                  className="w-full rounded-lg border border-slate-700 bg-slate-800 px-4 py-3 text-white"
                >
                  <option value="">Select category</option>
                  {categories.map((category) => (
                    <option key={category.id} value={category.id}>
                      {category.name}
                    </option>
                  ))}
                </select>
                <select
                  value={formData.project_status}
                  onChange={(e) => setFormData({ ...formData, project_status: e.target.value })}
                  className="w-full rounded-lg border border-slate-700 bg-slate-800 px-4 py-3 text-white"
                >
                  {PROJECT_STATUS_OPTIONS.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </div>

              <textarea
                placeholder="Short description"
                required
                rows={3}
                value={formData.short_description}
                onChange={(e) => setFormData({ ...formData, short_description: e.target.value })}
                className="w-full rounded-lg border border-slate-700 bg-slate-800 px-4 py-3 text-white"
              />

              <textarea
                placeholder="Full case study"
                rows={5}
                value={formData.full_case_study}
                onChange={(e) => setFormData({ ...formData, full_case_study: e.target.value })}
                className="w-full rounded-lg border border-slate-700 bg-slate-800 px-4 py-3 text-white"
              />

              <div className="grid gap-4 md:grid-cols-2">
                <input
                  type="text"
                  placeholder="Technologies (comma separated)"
                  value={formData.technologies}
                  onChange={(e) => setFormData({ ...formData, technologies: e.target.value })}
                  className="w-full rounded-lg border border-slate-700 bg-slate-800 px-4 py-3 text-white"
                />
                <input
                  type="number"
                  placeholder="Sort order"
                  value={formData.sort_order}
                  onChange={(e) => setFormData({ ...formData, sort_order: Number(e.target.value) })}
                  className="w-full rounded-lg border border-slate-700 bg-slate-800 px-4 py-3 text-white"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-slate-300">
                  Project images
                </label>
                <input
                  type="file"
                  multiple
                  accept="image/*"
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      images: e.target.files ? Array.from(e.target.files) : [],
                    })
                  }
                  className="w-full rounded-lg border border-slate-700 bg-slate-800 px-4 py-3 text-white"
                />
              </div>

              <div className="grid gap-4 md:grid-cols-2">
                <input
                  type="url"
                  placeholder="GitHub link"
                  value={formData.github_link}
                  onChange={(e) => setFormData({ ...formData, github_link: e.target.value })}
                  className="w-full rounded-lg border border-slate-700 bg-slate-800 px-4 py-3 text-white"
                />
                <input
                  type="url"
                  placeholder="Live demo link"
                  value={formData.live_demo_link}
                  onChange={(e) => setFormData({ ...formData, live_demo_link: e.target.value })}
                  className="w-full rounded-lg border border-slate-700 bg-slate-800 px-4 py-3 text-white"
                />
              </div>

              <div className="grid gap-4 md:grid-cols-2">
                <input
                  type="text"
                  placeholder="Meta title"
                  value={formData.meta_title}
                  onChange={(e) => setFormData({ ...formData, meta_title: e.target.value })}
                  className="w-full rounded-lg border border-slate-700 bg-slate-800 px-4 py-3 text-white"
                />
                <input
                  type="text"
                  placeholder="Meta description"
                  value={formData.meta_description}
                  onChange={(e) => setFormData({ ...formData, meta_description: e.target.value })}
                  className="w-full rounded-lg border border-slate-700 bg-slate-800 px-4 py-3 text-white"
                />
              </div>

              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-end">
                <label className="flex items-center gap-2 text-sm text-slate-300">
                  <input
                    type="checkbox"
                    checked={formData.featured}
                    onChange={(e) => setFormData({ ...formData, featured: e.target.checked })}
                    className="h-4 w-4 rounded border-slate-700 bg-slate-800 text-blue-500"
                  />
                  Featured
                </label>
                <button
                  type="submit"
                  disabled={saving}
                  className="rounded-lg bg-blue-500 px-5 py-3 text-sm font-semibold text-white hover:bg-blue-600 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {saving ? 'Saving...' : editingProject ? 'Update project' : 'Create project'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}