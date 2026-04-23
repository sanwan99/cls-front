import type { ConsumerItem } from '@/types/entities'

import http, { unwrapBusinessResponse } from './http'

export async function fetchConsumerList(params?: Partial<ConsumerItem>) {
  const payload = await http.get('/admin/consumers', { params })
  return unwrapBusinessResponse<ConsumerItem[]>(payload)
}

export async function fetchConsumerDetail(id: number) {
  const payload = await http.get(`/admin/consumers/${id}`)
  return unwrapBusinessResponse<ConsumerItem>(payload)
}

export async function createConsumer(data: ConsumerItem) {
  const payload = await http.post('/admin/consumers', data)
  return unwrapBusinessResponse<number>(payload)
}

export async function updateConsumer(id: number, data: ConsumerItem) {
  const payload = await http.put(`/admin/consumers/${id}`, data)
  return unwrapBusinessResponse<boolean>(payload)
}

export async function deleteConsumer(id: number) {
  const payload = await http.delete(`/admin/consumers/${id}`)
  return unwrapBusinessResponse<boolean>(payload)
}
