export interface SubscribeTaskInstance {
  taskId: string
  consumerName: string
  status: string
  partitions: string
  processedCount: number
  errorCount: number
}

export interface SubscribeTaskView {
  configId?: number
  topicName: string
  consumerGroup: string
  status: string
  instanceCount: number
  instances: SubscribeTaskInstance[]
}

export interface TempTaskView {
  type: 'register' | 'consume'
  configId: number
  status: string
  tempGroup: string
  tempConsumer?: string
  consumerCount?: number
  totalMessageCount?: number
  totalErrorCount?: number
  runningTimeSeconds?: number
}

export interface FailedLogDashboardView {
  pendingCount: number
  permanentFailedCount: number
  last24HoursFailedCount: number
  successRate: number
  healthStatus: string
  healthMessage: string
}
