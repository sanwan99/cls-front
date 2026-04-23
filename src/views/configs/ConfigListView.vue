<template>
  <section class="page-shell">
    <div class="page-toolbar">
      <div>
        <h3>CLS 配置管理</h3>
        <p>维护 `loghub_config`，连接集群、Topic 与协议参数。</p>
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
        <el-input
          v-model="keyword"
          placeholder="按 Topic / Project / Store 搜索"
          clearable
        />
        <el-button @click="loadData">刷新</el-button>
        <el-button
          type="primary"
          @click="openCreateDialog"
        >
          新增配置
        </el-button>
      </div>
    </div>

    <el-card shadow="never">
      <el-table
        :data="pagedConfigs"
        v-loading="loading"
      >
        <el-table-column
          prop="configId"
          label="配置 ID"
          width="100"
        />
        <el-table-column
          label="所属集群"
          min-width="140"
        >
          <template #default="{ row }">
            {{ clusterNameMap.get(Number(row.clusterId ?? 0)) ?? '-' }}
          </template>
        </el-table-column>
        <el-table-column
          prop="topicName"
          label="Topic 名称"
          min-width="160"
        />
        <el-table-column
          prop="projectName"
          label="Project"
          min-width="150"
        />
        <el-table-column
          prop="storeName"
          label="Store"
          min-width="150"
        />
        <el-table-column
          prop="suitLog"
          label="协议"
          width="100"
        />
        <el-table-column
          label="状态"
          width="100"
        >
          <template #default="{ row }">
            <el-tag :type="row.status === 1 ? 'success' : 'info'">
              {{ row.status === 1 ? '启用' : '停用' }}
            </el-tag>
          </template>
        </el-table-column>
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
        <span>共 {{ filteredConfigs.length }} 条</span>
        <el-pagination
          v-model:current-page="currentPage"
          v-model:page-size="pageSize"
          layout="prev, pager, next"
          :total="filteredConfigs.length"
          :pager-count="5"
          small
        />
      </div>
    </el-card>

    <ConfigFormDialog
      v-model="dialogVisible"
      :mode="dialogMode"
      :initial-data="activeItem"
      :cluster-options="clusterOptions"
      :loading="submitting"
      @submit="handleSubmit"
    />
  </section>
</template>

<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'

import ConfigFormDialog from '@/components/ConfigFormDialog.vue'
import { fetchClusterList } from '@/api/cluster'
import { createConfig, deleteConfig, fetchConfigList, updateConfig } from '@/api/config'
import type { ClusterItem, ConfigItem, SelectOption } from '@/types/entities'
import { formatDateTime } from '@/utils/datetime'

const configs = ref<ConfigItem[]>([])
const clusterOptions = ref<SelectOption[]>([])
const loading = ref(false)
const submitting = ref(false)
const keyword = ref('')
const protocolFilter = ref<'all' | 'kafka' | 'cls'>('kafka')
const clusterFilter = ref<number>()
const currentPage = ref(1)
const pageSize = ref(20)
const dialogVisible = ref(false)
const dialogMode = ref<'create' | 'edit'>('create')
const activeItem = ref<ConfigItem | null>(null)

const clusterNameMap = computed(() => new Map(
  clusterOptions.value.map((item) => [Number(item.value), item.label]),
))

const filteredConfigs = computed(() => {
  const query = keyword.value.trim().toLowerCase()

  return configs.value.filter((item) => {
    const suitLog = String(item.suitLog ?? '').toLowerCase()

    if (protocolFilter.value !== 'all' && suitLog !== protocolFilter.value) {
      return false
    }

    if (clusterFilter.value && Number(item.clusterId ?? 0) !== clusterFilter.value) {
      return false
    }

    if (!query) {
      return true
    }

    return [item.topicName, item.projectName, item.storeName, item.topic]
      .filter(Boolean)
      .some((value) => String(value).toLowerCase().includes(query))
  })
})

const pagedConfigs = computed(() => {
  const start = (currentPage.value - 1) * pageSize.value
  return filteredConfigs.value.slice(start, start + pageSize.value)
})

async function loadData() {
  loading.value = true
  try {
    const [clusterList, configList] = await Promise.all([fetchClusterList(), fetchConfigList()])
    configs.value = configList
    clusterOptions.value = clusterList.map((item: ClusterItem) => ({
      label: item.custerName,
      value: Number(item.id ?? 0),
    }))
  } finally {
    loading.value = false
  }
}

watch([protocolFilter, clusterFilter, keyword], () => {
  currentPage.value = 1
})

function openCreateDialog() {
  dialogMode.value = 'create'
  activeItem.value = null
  dialogVisible.value = true
}

function openEditDialog(item: ConfigItem) {
  dialogMode.value = 'edit'
  activeItem.value = item
  dialogVisible.value = true
}

async function handleSubmit(payload: ConfigItem) {
  submitting.value = true
  try {
    if (dialogMode.value === 'create') {
      await createConfig(payload)
      ElMessage.success('配置已创建')
    } else if (activeItem.value?.configId) {
      await updateConfig(activeItem.value.configId, payload)
      ElMessage.success('配置已更新')
    }

    dialogVisible.value = false
    await loadData()
  } finally {
    submitting.value = false
  }
}

async function handleDelete(item: ConfigItem) {
  if (!item.configId) {
    return
  }

  await ElMessageBox.confirm(
    `确定删除配置“${item.topicName}”吗？若仍有关联消费者或运行任务，后端应阻断删除。`,
    '删除确认',
    { type: 'warning' },
  )

  await deleteConfig(item.configId)
  ElMessage.success('配置已删除')
  await loadData()
}

loadData()
</script>
