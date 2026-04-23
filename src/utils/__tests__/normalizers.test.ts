import { describe, expect, it } from 'vitest'

import {
  extractTempTaskConfigIds,
  normalizeFailedLogDashboard,
  normalizeSubscribeTaskList,
  normalizeTempTaskProgress,
} from '@/utils/normalizers'

describe('normalizers', () => {
  it('normalizes subscribe task list', () => {
    const result = normalizeSubscribeTaskList({
      data: {
        tasks: [
          {
            configId: 9,
            topicName: 'topic-a',
            consumerGroup: 'group-a',
            consumerCount: 1,
            instances: [
              {
                taskId: 'sub-1',
                instanceName: 'c1',
                status: 'RUNNING',
                assignedPartitions: [0],
                messageCount: 12,
                errorCount: 1,
              },
            ],
          },
        ],
      },
    })

    expect(result[0].configId).toBe(9)
    expect(result[0].status).toBe('RUNNING')
    expect(result[0].instanceCount).toBe(1)
    expect(result[0].instances[0].consumerName).toBe('c1')
    expect(result[0].instances[0].partitions).toBe('0')
    expect(result[0].instances[0].processedCount).toBe(12)
  })

  it('normalizes temp task progress', () => {
    const result = normalizeTempTaskProgress({
      success: true,
      type: 'register',
      data: {
        configId: 7,
        status: 'RUNNING',
        tempGroup: 'temp-group',
        tempConsumer: 'temp-consumer',
        consumedCount: 16,
        runningTimeSeconds: 33,
      },
    })

    expect(result?.type).toBe('register')
    expect(result?.totalMessageCount).toBe(16)
  })

  it('extracts temp task config ids from task list', () => {
    const result = extractTempTaskConfigIds({
      success: true,
      data: [
        'temp-kafka-195-1-1774852760382',
        'temp-kafka-195-2-1774852760382',
        'register-201-1774852760000',
        'invalid-task-id',
      ],
    })

    expect(result).toEqual([195, 201])
  })

  it('normalizes failed log dashboard', () => {
    const result = normalizeFailedLogDashboard({
      code: 0,
      data: {
        pendingCount: 5,
        permanentFailedCount: 2,
        last24HoursFailedCount: 8,
        successRate: 99.6,
        healthStatus: 'HEALTHY',
        healthMessage: '正常',
      },
    })

    expect(result.pendingCount).toBe(5)
    expect(result.healthStatus).toBe('HEALTHY')
  })
})
