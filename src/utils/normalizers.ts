import type {
  FailedLogDashboardView,
  SubscribeTaskInstance,
  SubscribeTaskView,
  TempTaskView,
} from '@/types/tasks'
import { formatDateTime } from './datetime'

function safeNumber(value: unknown) {
  return Number(value ?? 0) || 0
}

function normalizeSubscribeStatus(
  explicitStatus: unknown,
  instances: SubscribeTaskInstance[],
) {
  const normalizedExplicitStatus = String(explicitStatus ?? '').trim()
  if (normalizedExplicitStatus) {
    return normalizedExplicitStatus
  }

  if (!instances.length) {
    return 'UNKNOWN'
  }

  const statusSet = new Set(
    instances
      .map((instance) => String(instance.status ?? '').trim())
      .filter(Boolean),
  )

  if (statusSet.size === 1) {
    return instances[0]?.status || 'UNKNOWN'
  }

  return 'PARTIAL'
}


function parseTempTaskConfigId(taskId: unknown) {
  const matched = String(taskId ?? '').match(/^(?:temp-kafka|register)-(\d+)-/)
  if (!matched) {
    return undefined
  }

  const configId = Number(matched[1])
  return Number.isInteger(configId) && configId > 0 ? configId : undefined
}

export function extractTempTaskConfigIds(raw: unknown): number[] {
  const payload = raw as { data?: unknown }
  const taskIds = Array.isArray(payload?.data) ? payload.data : []

  return Array.from(
    new Set(
      taskIds
        .map((taskId) => parseTempTaskConfigId(taskId))
        .filter((configId): configId is number => Number.isInteger(configId) && configId > 0),
    ),
  )
}

export function normalizeSubscribeTaskList(raw: unknown): SubscribeTaskView[] {
  const payload = raw as { data?: { tasks?: Array<Record<string, unknown>> } }
  const tasks = Array.isArray(payload?.data?.tasks) ? payload.data.tasks : []

  return tasks.map((task) => {
    const instancesRaw = Array.isArray(task.instances) ? task.instances : []
    const instances: SubscribeTaskInstance[] = instancesRaw.map((instance) => ({
      taskId: String(instance.taskId ?? ''),
      consumerName: String(instance.consumerName ?? instance.instanceName ?? '-'),
      status: String(instance.status ?? 'UNKNOWN'),
      partitions: Array.isArray(instance.partitions)
        ? instance.partitions.join(', ')
        : Array.isArray(instance.assignedPartitions)
          ? instance.assignedPartitions.join(', ')
          : String(instance.partitions ?? instance.assignedPartitions ?? '-'),
      processedCount: safeNumber(instance.processedCount ?? instance.messageCount),
      errorCount: safeNumber(instance.errorCount),
    }))

    return {
      configId: task.configId ? Number(task.configId) : undefined,
      topicName: String(task.topicName ?? '-'),
      consumerGroup: String(task.consumerGroup ?? '-'),
      status: normalizeSubscribeStatus(task.status, instances),
      instanceCount: safeNumber(task.instanceCount ?? task.consumerCount ?? instances.length),
      instances,
    }
  })
}

export function normalizeTempTaskProgress(raw: unknown): TempTaskView | null {
  const payload = raw as {
    success?: boolean
    type?: 'register' | 'consume'
    data?: Record<string, unknown>
  }

  if (!payload?.success || !payload.data) {
    return null
  }

  const data = payload.data

  return {
    type: payload.type ?? 'consume',
    configId: safeNumber(data.configId),
    status: String(data.status ?? 'UNKNOWN'),
    tempGroup: String(data.tempGroup ?? '-'),
    tempConsumer: data.tempConsumer ? String(data.tempConsumer) : undefined,
    consumerCount: data.consumerCount ? safeNumber(data.consumerCount) : undefined,
    totalMessageCount: data.totalMessageCount
      ? safeNumber(data.totalMessageCount)
      : data.consumedCount
        ? safeNumber(data.consumedCount)
        : undefined,
    totalErrorCount: data.totalErrorCount ? safeNumber(data.totalErrorCount) : undefined,
    runningTimeSeconds: data.runningTimeSeconds
      ? safeNumber(data.runningTimeSeconds)
      : undefined,
  }
}

export function normalizeFailedLogDashboard(raw: unknown): FailedLogDashboardView {
  const payload = raw as { code?: number; data?: Record<string, unknown> }
  const data = payload?.code === 0 && payload?.data ? payload.data : {}

  return {
    pendingCount: safeNumber(data.pendingCount),
    permanentFailedCount: safeNumber(data.permanentFailedCount),
    last24HoursFailedCount: safeNumber(data.last24HoursFailedCount),
    successRate: safeNumber(data.successRate),
    healthStatus: String(data.healthStatus ?? 'UNKNOWN'),
    healthMessage: String(data.healthMessage ?? '暂无描述'),
  }
}
