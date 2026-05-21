const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000/api/v1'

class ApiClient {
  private baseUrl: string
  
  constructor(baseUrl: string) {
    this.baseUrl = baseUrl
  }
  
  private async fetchWithAuth(endpoint: string, options: RequestInit = {}) {
    const token = typeof window !== 'undefined' ? localStorage.getItem('access_token') : null
    
    const isFormData = options.body instanceof FormData
    const headers: HeadersInit = {
      ...(!isFormData ? { 'Content-Type': 'application/json' } : {}),
      ...(token && { Authorization: `Bearer ${token}` }),
      ...options.headers,
    }
    
    const response = await fetch(`${this.baseUrl}${endpoint}`, {
      ...options,
      headers,
    })
    
    if (response.status === 401) {
      const refreshed = await this.refreshToken()
      if (refreshed) {
        return this.fetchWithAuth(endpoint, options)
      }
      if (typeof window !== 'undefined') {
        window.location.href = '/login'
      }
      throw new Error('Unauthorized request')
    }
    
    if (!response.ok) {
      const text = await response.text()
      let error: any = {}
      try {
        error = JSON.parse(text)
      } catch {
        error = { detail: text }
      }
      throw new Error(error.detail || error.error || 'API request failed')
    }
    
    return response.json()
  }
  
  private async refreshToken(): Promise<boolean> {
    const refreshToken = typeof window !== 'undefined' ? localStorage.getItem('refresh_token') : null
    if (!refreshToken) return false
    
    try {
      const response = await fetch(`${this.baseUrl}/auth/refresh/`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ refresh: refreshToken }),
      })
      
      if (response.ok) {
        const data = await response.json()
        localStorage.setItem('access_token', data.access)
        return true
      }
    } catch {
      // Refresh failed
    }
    
    localStorage.removeItem('access_token')
    localStorage.removeItem('refresh_token')
    return false
  }
  
  async login(email: string, password: string) {
    const response = await fetch(`${this.baseUrl}/auth/login/`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    })
    
    if (!response.ok) throw new Error('Invalid credentials')
    
    const data = await response.json()
    localStorage.setItem('access_token', data.access)
    localStorage.setItem('refresh_token', data.refresh)
    return data
  }
  
  getProfile() {
    return this.fetchWithAuth('/profile/')
  }
  
  updateProfile(data: any) {
    return this.fetchWithAuth('/profile/', {
      method: 'PATCH',
      body: JSON.stringify(data),
    })
  }
  
  getProjects(params?: Record<string, string>) {
    const query = params ? `?${new URLSearchParams(params)}` : ''
    return this.fetchWithAuth(`/projects/${query}`)
  }

  getProject(slug: string) {
    return this.fetchWithAuth(`/projects/${slug}/`)
  }

  getProjectCategories() {
    return this.fetchWithAuth('/projects/categories/')
  }

  getFeaturedProjects() {
    return this.fetchWithAuth('/projects/featured/')
  }
  
  createProject(data: any) {
    return this.fetchWithAuth('/projects/', {
      method: 'POST',
      body: data instanceof FormData ? data : JSON.stringify(data),
    })
  }
  
  updateProject(slug: string, data: any) {
    return this.fetchWithAuth(`/projects/${slug}/`, {
      method: 'PATCH',
      body: data instanceof FormData ? data : JSON.stringify(data),
    })
  }
  
  deleteProject(slug: string) {
    return this.fetchWithAuth(`/projects/${slug}/`, {
      method: 'DELETE',
    })
  }
  
  getBlogPosts(params?: Record<string, string>) {
    const query = params ? `?${new URLSearchParams(params)}` : ''
    return this.fetchWithAuth(`/blog/${query}`)
  }

  getBlogPost(slug: string) {
    return this.fetchWithAuth(`/blog/${slug}/`)
  }

  getBlogCategories() {
    return this.fetchWithAuth('/blog/categories/')
  }

  createBlogPost(data: any) {
    return this.fetchWithAuth('/blog/', {
      method: 'POST',
      body: data instanceof FormData ? data : JSON.stringify(data),
    })
  }

  updateBlogPost(slug: string, data: any) {
    return this.fetchWithAuth(`/blog/${slug}/`, {
      method: 'PATCH',
      body: data instanceof FormData ? data : JSON.stringify(data),
    })
  }

  deleteBlogPost(id: string) {
    return this.fetchWithAuth(`/blog/${id}/`, {
      method: 'DELETE',
    })
  }
  
  getServices() {
    return this.fetchWithAuth('/services/')
  }
  
  getTestimonials() {
    return this.fetchWithAuth('/testimonials/')
  }

  getContacts(params?: Record<string, string>) {
    const query = params ? `?${new URLSearchParams(params)}` : ''
    return this.fetchWithAuth(`/contact/${query}`)
  }

  saveTestimonial(data: any, id?: string) {
    if (id) {
      return this.fetchWithAuth(`/testimonials/${id}/`, {
        method: 'PATCH',
        body: JSON.stringify(data),
      })
    }

    return this.fetchWithAuth('/testimonials/', {
      method: 'POST',
      body: JSON.stringify(data),
    })
  }

  deleteTestimonial(id: string) {
    return this.fetchWithAuth(`/testimonials/${id}/`, {
      method: 'DELETE',
    })
  }

  submitContact(data: { name: string; email: string; subject?: string; message: string }) {
    return fetch(`${this.baseUrl}/contact/`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    }).then(r => r.json())
  }
  
  subscribeNewsletter(email: string, name?: string) {
    return fetch(`${this.baseUrl}/newsletter/subscribe/`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, name }),
    }).then(r => r.json())
  }
  
  createBooking(data: any) {
    return fetch(`${this.baseUrl}/bookings/`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    }).then(r => r.json())
  }
  
  getDashboardStats() {
    return this.fetchWithAuth('/analytics/dashboard/')
  }
  
  getRecentContacts() {
    return this.fetchWithAuth('/contact/?limit=10')
  }
}

export const api = new ApiClient(API_BASE_URL)