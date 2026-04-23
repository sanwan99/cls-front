import type { ClusterItem } from '@/types/entities'

import http, { unwrapBusinessResponse } from './http'

export async function fetchClusterList() {
  const payload = await http.get('/admin/clusters')
  return unwrapBusinessResponse<ClusterItem[]>(payload)
}

export async function fetchClusterDetail(id: number) {
  const payload = await http.get(`/admin/clusters/${id}`)
  return unwrapBusinessResponse<ClusterItem>(payload)
}

export async function createCluster(data: ClusterItem) {
  const payload = await http.post('/admin/clusters', data)
  return unwrapBusinessResponse<number>(payload)
}

export async function updateCluster(id: number, data: ClusterItem) {
  const payload = await http.put(`/admin/clusters/${id}`, data)
  return unwrapBusinessResponse<boolean>(payload)
}

export async function deleteCluster(id: number) {
  const payload = await http.delete(`/admin/clusters/${id}`)
  return unwrapBusinessResponse<boolean>(payload)
}
