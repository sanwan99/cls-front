<template>
  <section class="page-shell">
    <div class="page-toolbar">
      <div>
        <h3>Checkpoint 进度</h3>
        <p>查看 `cls_cursor_checkpoint` 中的 Kafka 消费进度与消费组汇总记录。</p>
      </div>

      <div class="page-toolbar__actions">
        <el-select
          v-model="protocolFilter"
          style="width: 120px"
        >
          <el-option
            label="全部协议"
            value="all"
          />
          <el-option
            label="kafka"
            value="kafka"
          />
          <el-option
            label="cls"
            value="cls"
          />
        </el-select>
        <el-select
          v-model="clusterFilter"
          placeholder="按集群筛选"
          clearable
          style="width: 160px"
        >
          <el-option
            v-for="item in clusterOptions"
            :key="item.value"
            :label="item.label"
            :value="Number(item.value)"
          />
        </el-select>
        <el-select
          v-model="configFilter"
          placeholder="按配置筛选"
          clearable
          style="width: 220px"
        >
          <el-option
            v-for="item in configOptions"
            :key="item.value"
            :label="item.label"
            :value="Number(item.value)"
          />
        </el-select>
        <el-select
          v-model="consumerGroupFilter"
          placeholder="按消费组筛选"
          clearable
          filterable
          style="width: 220px"
        >
          <el-option
            v-for="item in consumerGroupOptions"
            :key="item.value"
            :label="item.label"
            :value="String(item.value)"
          />
        </el-select>
        <el-input
          v-model="keyword"
          placeholder="按 Topic / 消费组 / 游标搜索"
          clearable
        />
        <el-checkbox v-model="summaryOnly">
          仅看消费组汇总
        </el-checkbox>
        <el-button @click="loadData">刷新</el-button>
      </div>
    </div>

    <el-alert
      title="口径说明"
      description="默认只看 kafka。partitionId = -1 代表 Subscribe 模式下的消费组汇总记录，不是实际分区。"
      type="info"
      show-icon
      :closable="false"
    />

    <div class="stats-grid">
      <el-card
        shadow="never"
        class="metric-card"
      >
        <p class="metric-card__label">当前命中记录</p>
        <h4>{{ filteredCheckpoints.length }}</h4>
      </el-card>
      <el-card
        shadow="never"
        class="metric-card"
      >
        <p class="metric-card__label">消费组汇总</p>
        <h4>{{ summaryCount }}</h4>
      </el-card>
      <el-card
        shadow="never"
        class="metric-card"
      >
        <p class="metric-card__label">分区级记录</p>
        <h4>{{ partitionCount }}</h4>
      </el-card>
      <el-card
        shadow="never"
        class="metric-card"
      >
        <p class="metric-card__label">覆盖配置数</p>
        <h4>{{ coveredConfigCount }}</h4>
      </el-card>
    </div>

    <el-card shadow="never">
      <el-table
        :data="pagedCheckpoints"
        v-loading="loading"
      >
        <el-table-column
          label="配置 / Topic"
          min-width="220"
        >
          <template #default="{ row }">
            <div>{{ resolveConfigName(row) }}</div>
            <div>{{ row.topicId || '-' }}</div>
          </template>
        </el-table-column>
        <el-table-column
          label="所属集群"
          min-width="140"
        >
          <template #default="{ row }">
            {{ resolveClusterName(row) }}
          </template>
        </el-table-column>
        <el-table-column
          prop="consumerGroup"
          label="消费组"
          min-width="180"
        />
        <el-table-column
          label="分区"
          width="120"
        >
          <template #default="{ row }">
            <el-tag
              v-if="Number(row.partitionId) === -1"
              type="warning"
            >
              汇总
            </el-tag>
            <span v-else>{{ row.partitionId }}</span>
          </template>
        </el-table-column>
        <el-table-column
          prop="currentCursor"
          label="当前游标"
          min-width="160"
        />
        <el-table-column
          prop="lastSuccessCursor"
          label="最后成功游标"
          min-width="160"
        />
        <el-table-column
          label="最后成功时间"
          min-width="180"
        >
          <template #default="{ row }">
            {{ formatDateTime(row.lastSuccessTime) || '-' }}
          </template>
        </el-table-column>
        <el-table-column
          prop="continuousEmptyCount"
          label="连续空次数"
          width="120"
        />
        <el-table-column
          prop="totalSuccessCount"
          label="成功次数"
          width="110"
        />
        <el-table-column
          prop="totalEmptyCount"
          label="重取游标次数"
          width="130"
        />
        <el-table-column
          label="更新时间"
          min-width="180"
        >
          <template #default="{ row }">
            {{ formatDateTime(row.updateTime) || '-' }}
          </template>
        </el-table-column>
      </el-table>

      <div class="table-footer">
        <span>共 {{ filteredCheckpoints.length }} 条</span>
        <el-pagination
          v-model:current-page="currentPage"
          v-model:page-size="pageSize"
          layout="prev, pager, next"
          :total="filteredCheckpoints.length"
          :pager-count="5"
          small
        />
      </div>
    </el-card>
  </section>
</template>

<script setup lang="ts">
import { computed, ref, watch } from 'vue'

import { fetchCheckpointList } from '@/api/checkpoint'
import { fetchClusterList } from '@/api/cluster'
import { fetchConfigList } from '@/api/config'
import type { CheckpointItem, ClusterItem, ConfigItem, SelectOption } from '@/types/entities'
import { formatDateTime } from '@/utils/datetime'

const checkpoints = ref<CheckpointItem[]>([])
const clusters = ref<ClusterItem[]>([])
const configs = ref<ConfigItem[]>([])
const loading = ref(false)
const protocolFilter = ref<'all' | 'kafka' | 'cls'>('kafka')
const clusterFilter = ref<number>()
const configFilter = ref<number>()
const consumerGroupFilter = ref<string>()
const summaryOnly = ref(false)
const keyword = ref('')
const currentPage = ref(1)
const pageSize = ref(20)

const clusterOptions = computed<SelectOption[]>(() =>
  clusters.value.map((item) => ({
    label: item.custerName,
    value: Number(item.id ?? 0),
  })),
)

const clusterNameMap = computed(() => new Map(
  clusters.value.map((item) => [Number(item.id ?? 0), item.custerName]),
))

const configByTopicKey = computed(() => {
  const map = new Map<string, ConfigItem>()
  configs.value.forEach((item) => {
    const topic = String(item.topic ?? '').trim()
    if (!topic) {
      return
    }

    map.set(buildTopicKey(topic, item.suitLog), item)
    if (!map.has(buildTopicKey(topic, 'all'))) {
      map.set(buildTopicKey(topic, 'all'), item)
    }
  })
  return map
})

const filteredConfigItems = computed(() =>
  configs.value.filter((item) => {
    const itemProtocol = normalizeProtocol(item.suitLog)
    if (protocolFilter.value !== 'all' && itemProtocol !== protocolFilter.value) {
      return false
    }
    if (clusterFilter.value && Number(item.clusterId ?? 0) !== clusterFilter.value) {
      return false
    }
    return true
  }),
)

const configOptions = computed<SelectOption[]>(() =>
  filteredConfigItems.value.map((item) => ({
    label: `${item.topicName} (#${item.configId ?? '-'})`,
    value: Number(item.configId ?? 0),
  })),
)

const baseFilteredCheckpoints = computed(() =>
  checkpoints.value.filter((item) => {
    const matchedConfig = resolveConfig(item)
    const itemProtocol = normalizeProtocol(item.suitLog || matchedConfig?.suitLog)

    if (protocolFilter.value !== 'all' && itemProtocol !== protocolFilter.value) {
      return false
    }
    if (clusterFilter.value && Number(matchedConfig?.clusterId ?? 0) !== clusterFilter.value) {
      return false
    }
    if (configFilter.value && Number(matchedConfig?.configId ?? 0) !== configFilter.value) {
      return false
    }
    return true
  }),
)

const consumerGroupOptions = computed<SelectOption[]>(() => {
  const groups = new Set<string>()
  baseFilteredCheckpoints.value.forEach((item) => {
    const group = String(item.consumerGroup ?? '').trim()
    if (group) {
      groups.add(group)
    }
  })

  return Array.from(groups)
    .sort((left, right) => left.localeCompare(right))
    .map((group) => ({
      label: group,
      value: group,
    }))
})

const filteredCheckpoints = computed(() => {
  const query = keyword.value.trim().toLowerCase()

  return baseFilteredCheckpoints.value.filter((item) => {
    if (consumerGroupFilter.value && item.consumerGroup !== consumerGroupFilter.value) {
      return false
    }
    if (summaryOnly.value && Number(item.partitionId) !== -1) {
      return false
    }
    if (!query) {
      return true
    }

    const matchedConfig = resolveConfig(item)
    return [
      matchedConfig?.topicName,
      item.topicId,
      item.consumerGroup,
      item.currentCursor,
      item.lastSuccessCursor,
    ]
      .filter(Boolean)
      .some((value) => String(value).toLowerCase().includes(query))
  })
})

const pagedCheckpoints = computed(() => {
  const start = (currentPage.value - 1) * pageSize.value
  return filteredCheckpoints.value.slice(start, start + pageSize.value)
})

const summaryCount = computed(() =>
  filteredCheckpoints.value.filter((item) => Number(item.partitionId) === -1).length,
)

const partitionCount = computed(() =>
  filteredCheckpoints.value.filter((item) => Number(item.partitionId) !== -1).length,
)

const coveredConfigCount = computed(() => {
  const configIds = new Set<number | string>()
  filteredCheckpoints.value.forEach((item) => {
    const matchedConfig = resolveConfig(item)
    configIds.add(matchedConfig?.configId ?? item.topicId)
  })
  return configIds.size
})

async function loadData() {
  loading.value = true
  try {
    const [clusterList, configList, checkpointList] = await Promise.all([
      fetchClusterList(),
      fetchConfigList(),
      fetchCheckpointList({ suitLog: protocolFilter.value }),
    ])

    clusters.value = clusterList
    configs.value = configList
    checkpoints.value = checkpointList
    sanitizeFilters()
  } finally {
    loading.value = false
  }
}

function resolveConfig(item: CheckpointItem) {
  return configByTopicKey.value.get(buildTopicKey(item.topicId, item.suitLog))
    ?? configByTopicKey.value.get(buildTopicKey(item.topicId, 'all'))
}

function resolveConfigName(item: CheckpointItem) {
  const matchedConfig = resolveConfig(item)
  if (!matchedConfig) {
    return item.topicId || '-'
  }
  return `${matchedConfig.topicName} (#${matchedConfig.configId ?? '-'})`
}

function resolveClusterName(item: CheckpointItem) {
  const matchedConfig = resolveConfig(item)
  if (!matchedConfig?.clusterId) {
    return '-'
  }
  return clusterNameMap.value.get(Number(matchedConfig.clusterId)) ?? '-'
}

function sanitizeFilters() {
  const allowedConfigIds = new Set(
    filteredConfigItems.value.map((item) => Number(item.configId ?? 0)),
  )
  if (configFilter.value && !allowedConfigIds.has(configFilter.value)) {
    configFilter.value = undefined
  }

  const allowedGroups = new Set(
    consumerGroupOptions.value.map((item) => String(item.value)),
  )
  if (consumerGroupFilter.value && !allowedGroups.has(consumerGroupFilter.value)) {
    consumerGroupFilter.value = undefined
  }
}

function buildTopicKey(topicId: string | undefined, suitLog: string | undefined) {
  return `${normalizeProtocol(suitLog)}::${String(topicId ?? '').trim()}`
}

function normalizeProtocol(value: string | undefined) {
  return String(value ?? '').trim().toLowerCase()
}

watch(protocolFilter, () => {
  currentPage.value = 1
  void loadData()
})

watch([clusterFilter, configFilter], () => {
  sanitizeFilters()
  currentPage.value = 1
})

watch([consumerGroupFilter, summaryOnly, keyword], () => {
  currentPage.value = 1
})

loadData()
</script>
