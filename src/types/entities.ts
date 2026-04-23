export interface ClusterItem {
  id?: number
  custerName: string
  host: string
  remark: string
  createTime?: string
  updateTime?: string
}

export interface ConfigItem {
  configId?: number
  clusterId?: number
  endPoint: string
  projectName: string
  storeName: string
  status: 0 | 1
  remark: string
  suitLog: string
  topic: string
  topicName: string
  appId: string
  sleep: number
  logsetId: string
  createTime?: string
  updateTime?: string
}

export interface ConsumerItem {
  consumerId?: number
  configId?: number
  consumerGroup: string
  consumerName: string
  partitions: string
  batchSize: number
  sleepTime: number
  consumerCount: number
  createTime?: string
  updateTime?: string
}

export interface CheckpointItem {
  id?: number
  topicId: string
  consumerGroup: string
  partitionId: number
  suitLog: string
  currentCursor: string
  lastSuccessCursor: string
  lastSuccessTimestamp?: number
  lastSuccessTime?: string
  cursorGenerateTimestamp?: number
  continuousEmptyCount?: number
  totalSuccessCount?: number
  totalEmptyCount?: number
  createTime?: string
  updateTime?: string
}

export interface SelectOption {
  label: string
  value: number | string
}
