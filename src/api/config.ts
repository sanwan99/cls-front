import type { ConfigItem } from '@/types/entities'

import http, { unwrapBusinessResponse } from './http'

export async function fetchConfigList(params?: Partial<ConfigItem>) {
  const payload = await http.get('/admin/configs', { params })
  return unwrapBusinessResponse<ConfigItem[]>(payload)
}

export async function fetchConfigDetail(id: number) {
  const payload = await http.get(`/admin/configs/${id}`)
  return unwrapBusinessResponse<ConfigItem>(payload)
}

export async function createConfig(data: ConfigItem) {
  const payload = await http.post('/admin/configs', data)
  return unwrapBusinessResponse<number>(payload)
}

export async function updateConfig(id: number, data: ConfigItem) {
  const payload = await http.put(`/admin/configs/${id}`, data)
  return unwrapBusinessResponse<boolean>(payload)
}

export async function deleteConfig(id: number) {
  const payload = await http.delete(`/admin/configs/${id}`)
  return unwrapBusinessResponse<boolean>(payload)
}
