import type { CheckpointItem } from '@/types/entities'

import http, { unwrapBusinessResponse } from './http'

export type CheckpointQuery = Partial<Pick<
  CheckpointItem,
  'topicId' | 'consumerGroup' | 'partitionId' | 'suitLog'
>>

export async function fetchCheckpointList(params?: CheckpointQuery) {
  const payload = await http.get('/admin/checkpoints', { params })
  return unwrapBusinessResponse<CheckpointItem[]>(payload)
}
