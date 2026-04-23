import http from './http'

function unwrapTaskPayload<T>(payload: T & { success?: boolean; message?: string }) {
  if (payload && typeof payload === 'object' && payload.success === false) {
    throw new Error(payload.message ?? '任务请求失败')
  }

  return payload
}

export async function fetchSubscribeTaskList(configId?: number, status?: string) {
  return unwrapTaskPayload(
    await http.get('/kafka/subscribe/tasks', {
      params: { configId, status },
    }),
  )
}

export async function restartSubscribeTask(payload: Record<string, unknown>) {
  return unwrapTaskPayload(await http.post('/kafka/subscribe/restart', payload))
}

export async function fetchSubscribeProgress(configId: number) {
  return unwrapTaskPayload(await http.get('/kafka/subscribe/progress', { params: { configId } }))
}

export async function resetSubscribeOffset(payload: Record<string, unknown>) {
  return unwrapTaskPayload(await http.post('/kafka/subscribe/reset', payload))
}

export async function registerTempTask(configId: number, maxMessageCount: number) {
  return unwrapTaskPayload(
    await http.post('/tempConsumer/register', null, {
      params: { configId, maxMessageCount },
    }),
  )
}

export async function startTempTask(payload: Record<string, unknown>) {
  return unwrapTaskPayload(
    await http.post('/tempConsumer/start', null, {
      params: payload,
    }),
  )
}

export async function fetchTempTaskList() {
  return unwrapTaskPayload(await http.get('/tempConsumer/list'))
}

export async function fetchTempTaskProgress(configId: number) {
  return unwrapTaskPayload(
    await http.get('/tempConsumer/progress', {
      params: { configId },
    }),
  )
}

export async function stopTempTask(configId: number) {
  return unwrapTaskPayload(
    await http.post('/tempConsumer/stop', null, {
      params: { configId },
    }),
  )
}
