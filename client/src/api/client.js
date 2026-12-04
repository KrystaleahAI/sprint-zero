const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001/api'

async function request(path, options = {}, token) {
  const headers = {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {})
  }

  const res = await fetch(`${BASE_URL}${path}`, {
    ...options,
    headers: { ...headers, ...options.headers }
  })

  if (res.status === 204) return null

  const data = await res.json()

  if (!res.ok) {
    const err = new Error(data.message || 'Request failed')
    err.status = res.status
    err.data = data
    throw err
  }

  return data
}

export function apiClient(token) {
  return {
    // Routines
    getRoutines(today) {
      const q = today ? `?today=${today}` : ''
      return request(`/routines${q}`, {}, token)
    },
    getRoutine(id) {
      return request(`/routines/${id}`, {}, token)
    },
    createRoutine(body) {
      return request('/routines', { method: 'POST', body: JSON.stringify(body) }, token)
    },
    updateRoutine(id, body) {
      return request(`/routines/${id}`, { method: 'PUT', body: JSON.stringify(body) }, token)
    },
    deleteRoutine(id) {
      return request(`/routines/${id}`, { method: 'DELETE' }, token)
    },

    // Tasks
    getTasks(routineId) {
      return request(`/routines/${routineId}/tasks`, {}, token)
    },
    createTask(routineId, body) {
      return request(`/routines/${routineId}/tasks`, { method: 'POST', body: JSON.stringify(body) }, token)
    },
    updateTask(routineId, taskId, body) {
      return request(`/routines/${routineId}/tasks/${taskId}`, { method: 'PUT', body: JSON.stringify(body) }, token)
    },
    deleteTask(routineId, taskId) {
      return request(`/routines/${routineId}/tasks/${taskId}`, { method: 'DELETE' }, token)
    },

    // Completions
    completeRoutine(routineId, date) {
      return request(`/routines/${routineId}/complete`, { method: 'POST', body: JSON.stringify({ date }) }, token)
    },

    // Profile
    getProfile() {
      return request('/profile', {}, token)
    },
    updateProfile(body) {
      return request('/profile', { method: 'PUT', body: JSON.stringify(body) }, token)
    }
  }
}

// Hook for use in components
import { useMemo } from 'react'
import { useSession } from '../auth/SessionProvider'

export function useApi() {
  const { accessToken } = useSession()
  return useMemo(() => apiClient(accessToken), [accessToken])
}
