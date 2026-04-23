import http from './http'

export async function fetchFailedLogStats() {
  return http.get('/monitor/failed-logs/stats')
}

export async function fetchFailedLogDashboard() {
  return http.get('/monitor/failed-logs/dashboard')
}
