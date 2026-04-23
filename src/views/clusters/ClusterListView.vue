<template>
  <section class="page-shell">
    <div class="page-toolbar">
      <div>
        <h3>集群管理</h3>
        <p>维护 `cluster_config`，作为 CLS 配置的上游选择项。</p>
      </div>

      <div class="page-toolbar__actions">
        <el-input
          v-model="keyword"
          placeholder="按集群名称或地址搜索"
          clearable
        />
        <el-button @click="loadClusters">刷新</el-button>
        <el-button
          type="primary"
          @click="openCreateDialog"
        >
          新增集群
        </el-button>
      </div>
    </div>

    <el-card shadow="never">
      <el-table
        :data="pagedClusters"
        v-loading="loading"
      >
        <el-table-column
          prop="custerName"
          label="集群名称"
          min-width="180"
        />
        <el-table-column
          prop="host"
          label="访问地址"
          min-width="220"
        />
        <el-table-column
          prop="remark"
          label="备注"
          min-width="220"
          show-overflow-tooltip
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
        <span>共 {{ filteredClusters.length }} 条</span>
        <el-pagination
          v-model:current-page="currentPage"
          v-model:page-size="pageSize"
          layout="prev, pager, next"
          :total="filteredClusters.length"
          :pager-count="5"
          small
        />
      </div>
    </el-card>

    <ClusterFormDialog
      v-model="dialogVisible"
      :mode="dialogMode"
      :initial-data="activeItem"
      :loading="submitting"
      @submit="handleSubmit"
    />
  </section>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'

import ClusterFormDialog from '@/components/ClusterFormDialog.vue'
import {
  createCluster,
  deleteCluster,
  fetchClusterList,
  updateCluster,
} from '@/api/cluster'
import type { ClusterItem } from '@/types/entities'
import { formatDateTime } from '@/utils/datetime'

const clusters = ref<ClusterItem[]>([])
const loading = ref(false)
const submitting = ref(false)
const keyword = ref('')
const currentPage = ref(1)
const pageSize = ref(20)
const dialogVisible = ref(false)
const dialogMode = ref<'create' | 'edit'>('create')
const activeItem = ref<ClusterItem | null>(null)

const filteredClusters = computed(() => {
  const query = keyword.value.trim().toLowerCase()
  if (!query) {
    return clusters.value
  }

  return clusters.value.filter((item) =>
    [item.custerName, item.host, item.remark]
      .filter(Boolean)
      .some((value) => String(value).toLowerCase().includes(query)),
  )
})

const pagedClusters = computed(() => {
  const start = (currentPage.value - 1) * pageSize.value
  return filteredClusters.value.slice(start, start + pageSize.value)
})

async function loadClusters() {
  loading.value = true
  try {
    clusters.value = await fetchClusterList()
  } finally {
    loading.value = false
  }
}

function openCreateDialog() {
  dialogMode.value = 'create'
  activeItem.value = null
  dialogVisible.value = true
}

function openEditDialog(item: ClusterItem) {
  dialogMode.value = 'edit'
  activeItem.value = item
  dialogVisible.value = true
}

async function handleSubmit(payload: ClusterItem) {
  submitting.value = true
  try {
    if (dialogMode.value === 'create') {
      await createCluster(payload)
      ElMessage.success('集群已创建')
    } else if (activeItem.value?.id) {
      await updateCluster(activeItem.value.id, payload)
      ElMessage.success('集群已更新')
    }

    dialogVisible.value = false
    await loadClusters()
  } finally {
    submitting.value = false
  }
}

async function handleDelete(item: ClusterItem) {
  if (!item.id) {
    return
  }

  await ElMessageBox.confirm(
    `确定删除集群“${item.custerName}”吗？若仍有关联配置，后端应阻断删除。`,
    '删除确认',
    { type: 'warning' },
  )

  await deleteCluster(item.id)
  ElMessage.success('集群已删除')
  await loadClusters()
}

loadClusters()
</script>
