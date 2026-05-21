'use client'

import { useEffect, useState, useCallback } from 'react'
import { api } from '@/lib/api'

const BLOG_STATUS_OPTIONS = [
  { value: 'draft', label: 'Draft' },
  { value: 'published', label: 'Published' },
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

export default function BlogAdminPage() {
  const [posts, setPosts] = useState<any[]>([])
  const [categories, setCategories] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [formError, setFormError] = useState<string | null>(null)
  const [showForm, setShowForm] = useState(false)
  const [editingPost, setEditingPost] = useState<any | null>(null)
  const [formData, setFormData] = useState({
    title: '',
    slug: '',
    excerpt: '',
    content: '',
    category_id: '',
    tags: '',
    status: 'draft',
    featured: false,
    meta_title: '',
    meta_description: '',
    featured_image: null as File | null,
    og_image: null as File | null,
  })

  const loadPosts = useCallback(async () => {
    try {
      const data = await api.getBlogPosts()
      setPosts(normalizeList(data))
    } catch (err: any) {
      console.error('Blog fetch failed', err)
      setError(err.message || 'Unable to load blog posts')
    }
  }, [])

  const loadCategories = useCallback(async () => {
    try {
      const data = await api.getBlogCategories()
      setCategories(normalizeList(data))
    } catch (err: any) {
      console.error('Blog categories fetch failed', err)
    }
  }, [])

  useEffect(() => {
    setLoading(true)
    Promise.all([loadPosts(), loadCategories()]).finally(() => setLoading(false))
  }, [loadPosts, loadCategories])

  const openForm = (post?: any) => {
    if (post) {
      setEditingPost(post)
      setFormData({
        title: post.title || '',
        slug: post.slug || '',
        excerpt: post.excerpt || '',
        content: post.content || '',
        category_id: post.category?.id || '',
        tags: Array.isArray(post.tags) ? post.tags.join(', ') : post.tags || '',
        status: post.status || 'draft',
        featured: post.featured || false,
        meta_title: post.meta_title || '',
        meta_description: post.meta_description || '',
        featured_image: null,
        og_image: null,
      })
    } else {
      setEditingPost(null)
      setFormData({
        title: '',
        slug: '',
        excerpt: '',
        content: '',
        category_id: '',
        tags: '',
        status: 'draft',
        featured: false,
        meta_title: '',
        meta_description: '',
        featured_image: null,
        og_image: null,
      })
    }
    setFormError(null)
    setShowForm(true)
  }

  const closeForm = () => {
    setShowForm(false)
    setEditingPost(null)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setFormError(null)
    setSaving(true)

    const payload = {
      title: formData.title,
      slug: formData.slug || undefined,
      excerpt: formData.excerpt,
      content: formData.content,
      category_id: formData.category_id || null,
      tags: formData.tags
        .split(',')
        .map((item) => item.trim())
        .filter(Boolean),
      status: formData.status,
      featured: formData.featured,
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
    if (formData.featured_image) {
      form.append('featured_image', formData.featured_image)
    }
    if (formData.og_image) {
      form.append('og_image', formData.og_image)
    }
    const body: any = form

    try {
      if (editingPost) {
        await api.updateBlogPost(editingPost.slug, body)
      } else {
        await api.createBlogPost(body)
      }
      await loadPosts()
      closeForm()
    } catch (err: any) {
      console.error('Blog save failed', err)
      setFormError(err.message || 'Failed to save blog post')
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
        <h1 className="text-2xl font-bold text-white">Blog Posts</h1>
        <button
          type="button"
          onClick={() => openForm()}
          className="px-4 py-2 bg-blue-500 hover:bg-blue-600 text-white rounded-lg"
        >
          Add Blog Post
        </button>
      </div>

      <div className="bg-slate-900 rounded-xl border border-slate-800 overflow-hidden">
        <table className="w-full">
          <thead>
            <tr className="border-b border-slate-800">
              <th className="text-left px-6 py-4 text-sm font-medium text-slate-400">Title</th>
              <th className="text-left px-6 py-4 text-sm font-medium text-slate-400">Status</th>
              <th className="text-left px-6 py-4 text-sm font-medium text-slate-400">Category</th>
              <th className="text-right px-6 py-4 text-sm font-medium text-slate-400">Actions</th>
            </tr>
          </thead>
          <tbody>
            {posts.length === 0 ? (
              <tr>
                <td colSpan={4} className="px-6 py-8 text-center text-slate-400">
                  No blog posts found.
                </td>
              </tr>
            ) : (
              posts.map((post) => (
                <tr key={post.id} className="border-b border-slate-800/50">
                  <td className="px-6 py-4 text-white">{post.title}</td>
                  <td className="px-6 py-4 text-slate-400">{post.status}</td>
                  <td className="px-6 py-4 text-slate-400">{post.category?.name || 'Uncategorized'}</td>
                  <td className="px-6 py-4 text-right">
                    <button
                      type="button"
                      onClick={() => openForm(post)}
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
                  {editingPost ? 'Edit Blog Post' : 'New Blog Post'}
                </h2>
                <p className="text-sm text-slate-400">Add or update the blog post content.</p>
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
                  value={formData.status}
                  onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                  className="w-full rounded-lg border border-slate-700 bg-slate-800 px-4 py-3 text-white"
                >
                  {BLOG_STATUS_OPTIONS.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </div>

              <textarea
                placeholder="Excerpt"
                rows={3}
                value={formData.excerpt}
                onChange={(e) => setFormData({ ...formData, excerpt: e.target.value })}
                className="w-full rounded-lg border border-slate-700 bg-slate-800 px-4 py-3 text-white"
              />

              <textarea
                placeholder="Content"
                required
                rows={6}
                value={formData.content}
                onChange={(e) => setFormData({ ...formData, content: e.target.value })}
                className="w-full rounded-lg border border-slate-700 bg-slate-800 px-4 py-3 text-white"
              />

              <input
                type="text"
                placeholder="Tags (comma separated)"
                value={formData.tags}
                onChange={(e) => setFormData({ ...formData, tags: e.target.value })}
                className="w-full rounded-lg border border-slate-700 bg-slate-800 px-4 py-3 text-white"
              />

              <div className="grid gap-4 md:grid-cols-2">
                <div>
                  <label className="mb-2 block text-sm font-medium text-slate-300">
                    Featured image
                  </label>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        featured_image: e.target.files?.[0] ?? null,
                      })
                    }
                    className="w-full rounded-lg border border-slate-700 bg-slate-800 px-4 py-3 text-white"
                  />
                </div>
                <div>
                  <label className="mb-2 block text-sm font-medium text-slate-300">
                    OG image
                  </label>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        og_image: e.target.files?.[0] ?? null,
                      })
                    }
                    className="w-full rounded-lg border border-slate-700 bg-slate-800 px-4 py-3 text-white"
                  />
                </div>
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
                  {saving ? 'Saving...' : editingPost ? 'Update post' : 'Create post'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
