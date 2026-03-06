import axios from 'axios'

const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000'

export const api = axios.create({
  baseURL: BASE_URL,
  headers: { 'Content-Type': 'application/json' },
  timeout: 15000,
})

// Global error interceptor — always returns clean error message
api.interceptors.response.use(
  (res) => res,
  (err) => {
    const detail = err.response?.data?.detail
    let message = 'Something went wrong. Please try again.'

    if (typeof detail === 'string') {
      message = detail
    } else if (Array.isArray(detail)) {
      // Pydantic validation errors
      message = detail.map(d => d.msg).join(', ')
    } else if (err.message === 'Network Error') {
      message = 'Cannot reach server. Check your connection.'
    } else if (err.code === 'ECONNABORTED') {
      message = 'Request timed out. Please try again.'
    }

    return Promise.reject(new Error(message))
  }
)

// ── Employees ─────────────────────────────────
export const getEmployees = () =>
  api.get('/employees').then(r => r.data)

export const getEmployee = (id) =>
  api.get(`/employees/${id}`).then(r => r.data)

export const createEmployee = (data) =>
  api.post('/employees', data).then(r => r.data)

export const deleteEmployee = (id) =>
  api.delete(`/employees/${id}`).then(r => r.data)

// ── Attendance ────────────────────────────────
export const getAttendance = (params = {}) =>
  api.get('/attendance', { params }).then(r => r.data)

export const markAttendance = (data) =>
  api.post('/attendance', data).then(r => r.data)

export const getAttendanceSummary = () =>
  api.get('/attendance/summary').then(r => r.data)

// ── Dashboard ─────────────────────────────────
export const getDashboardStats = () =>
  api.get('/dashboard/stats').then(r => r.data)
