"use client"

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000/api/v1'

function getAuthToken() {
  if (typeof window === 'undefined') return null
  return localStorage.getItem('access_token')
}

function getRefreshToken() {
  if (typeof window === 'undefined') return null
  return localStorage.getItem('refresh_token')
}

function setAccessToken(token: string) {
  if (typeof window !== 'undefined') {
    localStorage.setItem('access_token', token)
  }
}

function clearAuthTokens() {
  if (typeof window !== 'undefined') {
    localStorage.removeItem('access_token')
    localStorage.removeItem('refresh_token')
  }
}

function buildHeaders(customHeaders?: HeadersInit, body?: unknown, token?: string) {
  const headers: HeadersInit = {
    ...customHeaders,
  }

  if (!(body instanceof FormData)) {
    headers['Content-Type'] = headers['Content-Type'] ?? 'application/json'
  }

  const authToken = token ?? getAuthToken()
  if (authToken) {
    headers['Authorization'] = `Bearer ${authToken}`
  }

  return headers
}

async function refreshAccessToken() {
  const refreshToken = getRefreshToken()
  if (!refreshToken) {
    clearAuthTokens()
    throw new Error('Refresh token missing')
  }

  const response = await fetch(`${API_BASE_URL}/auth/refresh/`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ refresh: refreshToken }),
  })

  if (!response.ok) {
    clearAuthTokens()
    const text = await response.text()
    let data = null
    if (text) {
      try {
        data = JSON.parse(text)
      } catch {
        data = text
      }
    }
    const error = (data && (data.detail || data.error)) || response.statusText
    throw new Error(error)
  }

  const data = await response.json()
  setAccessToken(data.access)
  if (data.refresh) {
    localStorage.setItem('refresh_token', data.refresh)
  }
  return data.access
}

async function request(path: string, options: RequestInit = {}, retry = true) {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...options,
    headers: buildHeaders(options.headers, options.body),
  })

  const text = await response.text()
  let data = null

  if (text) {
    try {
      data = JSON.parse(text)
    } catch {
      data = text
    }
  }

  if (response.ok) {
    return data
  }

  if (response.status === 401 && retry) {
    try {
      const newToken = await refreshAccessToken()
      const retryResponse = await fetch(`${API_BASE_URL}${path}`, {
        ...options,
        headers: buildHeaders(options.headers, options.body, newToken),
      })
      const retryText = await retryResponse.text()
      let retryData = null
      if (retryText) {
        try {
          retryData = JSON.parse(retryText)
        } catch {
          retryData = retryText
        }
      }
      if (retryResponse.ok) {
        return retryData
      }
      const retryError = (retryData && (retryData.detail || retryData.error)) || retryResponse.statusText
      throw new Error(retryError)
    } catch (error) {
      const errMessage = error instanceof Error ? error.message : String(error)
      throw new Error(errMessage)
    }
  }

  const error = (data && (data.detail || data.error)) || response.statusText
  throw new Error(error)
}

export function useApi() {
  return {
    get: (path: string, options?: RequestInit) => request(path, { method: 'GET', ...options }),
    post: (path: string, body?: unknown, options?: RequestInit) =>
      request(path, {
        method: 'POST',
        body: body instanceof FormData ? body : body ? JSON.stringify(body) : undefined,
        ...options,
      }),
    put: (path: string, body?: unknown, options?: RequestInit) =>
      request(path, {
        method: 'PUT',
        body: body instanceof FormData ? body : body ? JSON.stringify(body) : undefined,
        ...options,
      }),
    patch: (path: string, body?: unknown, options?: RequestInit) =>
      request(path, {
        method: 'PATCH',
        body: body instanceof FormData ? body : body ? JSON.stringify(body) : undefined,
        ...options,
      }),
    delete: (path: string, options?: RequestInit) =>
      request(path, { method: 'DELETE', ...options }),
  }
}
