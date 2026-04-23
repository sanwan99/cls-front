<template>
  <section class="page-shell">
    <div class="page-toolbar">
      <div>
        <h3>消费者管理</h3>
        <p>维护 `loghub_consumer`，作为任务启动和运行控制的参数源。</p>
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
            v-for="item in filterConfigOptions"
            :key="item.value"
            :label="item.label"
            :value="Number(item.value)"
          />
        </el-select>
        <el-input
          v-model="keyword"
          placeholder="按消费组 / 消费者名搜索"
          clearable
        />
        <el-button @click="loadData">刷新</el-button>
        <el-button
          type="primary"
          @click="openCreateDialog"
        >
          新增消费者
        </el-button>
      </div>
    </div>

    <el-card shadow="never">
      <el-table
        :data="pagedConsumers"
        v-loading="loading"
      >
        <el-table-column
          prop="consumerId"
          label="ID"
          width="90"
        />
        <el-table-column
          label="所属配置"
          min-width="180"
        >
          <template #default="{ row }">
            {{ configNameMap.get(Number(row.configId ?? 0)) ?? `#${row.configId ?? '-'}` }}
          </template>
        </el-table-column>
        <el-table-column
          prop="consumerGroup"
          label="消费组"
          min-width="180"
        />
        <el-table-column
          prop="consumerName"
          label="消费者名"
          min-width="160"
        />
        <el-table-column
          prop="partitions"
          label="分区"
          min-width="120"
        />
        <el-table-column
          prop="batchSize"
          label="批量"
          width="90"
        />
        <el-table-column
          prop="sleepTime"
          label="轮询间隔"
          width="110"
        />
        <el-table-column
          prop="consumerCount"
          label="实例数"
          width="90"
        />
        <el-table-column
          label="更新时间"
          min-width="180"
        >
          <template #default="{ row }">
            {{ formatDateTime(row.updateTime) || '-' }}
          </template>
        </el-table-column>
        <el-table-column
          label="操作"
          width="160"
          fixed="right"
        >
          <template #default="{ row }">
            <el-button
              link
              type="primary"
              @click="openEditDialog(row)"
            >
              编辑
            </el-button>
            <el-button
              link
              type="danger"
              @click="handleDelete(row)"
            >
              删除
            </el-button>
          </template>
        </el-table-column>
      </el-table>

      <div class="table-footer">
        <span>共 {{ filteredConsumers.length }} 条</span>
        <el-pagination
          v-model:current-page="currentPage"
          v-model:page-size="pageSize"
          layout="prev, pager, next"
          :total="filteredConsumers.length"
          :pager-count="5"
          small
        />
      </div>
    </el-card>

    <ConsumerFormDialog
      v-model="dialogVisible"
      :mode="dialogMode"
      :initial-data="activeItem"
      :config-options="formConfigOptions"
      :loading="submitting"
      @submit="handleSubmit"
    />
  </section>
</template>

<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'

import { fetchClusterList } from '@/api/cluster'
import ConsumerFormDialog from '@/components/ConsumerFormDialog.vue'
import { fetchConfigList } from '@/api/config'
import {
  createConsumer,
  deleteConsumer,
  fetchConsumerList,
  updateConsumer,
} from '@/api/consumer'
import type { ClusterItem, ConfigItem, ConsumerItem, SelectOption } from '@/types/entities'
import { formatDateTime } from '@/utils/datetime'

const consumers = ref<ConsumerItem[]>([])
const clusters = ref<ClusterItem[]>([])
const configs = ref<ConfigItem[]>([])
const loading = ref(false)
const submitting = ref(false)
const keyword = ref('')
const protocolFilter = ref<'all' | 'kafka' | 'cls'>('kafka')
const clusterFilter = ref<number>()
const configFilter = ref<number>()
const currentPage = ref(1)
const pageSize = ref(20)
const dialogVisible = ref(false)
const dialogMode = ref<'create' | 'edit'>('create')
const activeItem = ref<ConsumerItem | null>(null)

const clusterOptions = computed<SelectOption[]>(() =>
  clusters.value.map((item) => ({
    label: item.custerName,
    value: Number(item.id ?? 0),
  })),
)

const createFormConfigItems = computed(() =>
  configs.value.filter((item) => String(item.suitLog ?? '').toLowerCase() === 'kafka'),
)

const formConfigOptions = computed<SelectOption[]>(() => {
  const source = dialogMode.value === 'create'
    ? createFormConfigItems.value
    : configs.value

  return source.map((item) => ({
    label: `${item.topicName} (#${item.configId ?? '-'})`,
    value: Number(item.configId ?? 0),
  }))
})

const filterConfigItems = computed(() =>
  configs.value.filter((item) => {
    const suitLog = String(item.suitLog ?? '').toLowerCase()

    if (protocolFilter.value !== 'all' && suitLog !== protocolFilter.value) {
      return false
    }

    if (clusterFilter.value && Number(item.clusterId ?? 0) !== clusterFilter.value) {
      return false
    }

    return true
  }),
)

const filterConfigOptions = computed<SelectOption[]>(() =>
  filterConfigItems.value.map((item) => ({
    label: `${item.topicName} (#${item.configId ?? '-'})`,
    value: Number(item.configId ?? 0),
  })),
)

const configNameMap = computed(() => new Map(
  configs.value.map((item) => [Number(item.configId ?? 0), item.topicName]),
))

const filteredConsumers = computed(() => {
  const query = keyword.value.trim().toLowerCase()
  const allowedConfigIds = new Set(
    filterConfigItems.value.map((item) => Number(item.configId ?? 0)),
  )

  return consumers.value.filter((item) => {
    const currentConfigId = Number(item.configId ?? 0)

    if (configFilter.value) {
      if (currentConfigId !== configFilter.value) {
        return false
      }
    } else if (protocolFilter.value !== 'all' || clusterFilter.value) {
      if (!allowedConfigIds.has(currentConfigId)) {
        return false
      }
    }

    if (!query) {
      return true
    }

    return [item.consumerGroup, item.consumerName, item.partitions]
      .filter(Boolean)
      .some((value) => String(value).toLowerCase().includes(query))
  })
})

const pagedConsumers = computed(() => {
  const start = (currentPage.value - 1) * pageSize.value
  return filteredConsumers.value.slice(start, start + pageSize.value)
})

async function loadData() {
  loading.value = true
  try {
    const [clusterList, configList, consumerList] = await Promise.all([
      fetchClusterList(),
      fetchConfigList(),
      fetchConsumerList(),
    ])
    clusters.value = clusterList
    configs.value = configList
    consumers.value = consumerList
  } finally {
    loading.value = false
  }
}

watch([protocolFilter, clusterFilter], () => {
  const allowedConfigIds = new Set(
    filterConfigItems.value.map((item) => Number(item.configId ?? 0)),
  )
  if (configFilter.value && !allowedConfigIds.has(configFilter.value)) {
    configFilter.value = undefined
  }
  currentPage.value = 1
})

watch([configFilter, keyword], () => {
  currentPage.value = 1
})

function openCreateDialog() {
  dialogMode.value = 'create'
  activeItem.value = null
  dialogVisible.value = true
}

function openEditDialog(item: ConsumerItem) {
  dialogMode.value = 'edit'
  activeItem.value = item
  dialogVisible.value = true
}

async function handleSubmit(payload: ConsumerItem) {
  submitting.value = true
  try {
    if (dialogMode.value === 'create') {
      await createConsumer(payload)
      ElMessage.success('消费者已创建')
    } else if (activeItem.value?.consumerId) {
      await updateConsumer(activeItem.value.consumerId, payload)
      ElMessage.success('消费者已更新')
    }

    dialogVisible.value = false
    await loadData()
  } finally {
    submitting.value = false
  }
}

async function handleDelete(item: ConsumerItem) {
  if (!item.consumerId) {
    return
  }

  await ElMessageBox.confirm(
    `确定删除消费者“${item.consumerName}”吗？若仍存在运行任务，后端应阻断删除。`,
    '删除确认',
    { type: 'warning' },
  )

  await deleteConsumer(item.consumerId)
  ElMessage.success('消费者已删除')
  await loadData()
}

loadData()
</script>
