<template>
  <section class="page-shell">
    <div class="page-toolbar">
      <div>
        <h3>失败日志概览</h3>
        <p>只展示统计卡片和健康状态，不在本版本展开失败明细表。</p>
      </div>

      <div class="page-toolbar__actions">
        <el-button @click="loadDashboard">刷新</el-button>
      </div>
    </div>

    <div class="stats-grid">
      <el-card
        v-for="card in cards"
        :key="card.label"
        shadow="never"
        class="metric-card"
      >
        <p class="metric-card__label">{{ card.label }}</p>
        <h4>{{ card.value }}</h4>
      </el-card>
    </div>

    <el-card
      shadow="never"
      v-loading="loading"
      class="status-card"
    >
      <div class="status-card__header">
        <span class="status-card__eyebrow">Health Status</span>
        <el-tag :type="tagType">{{ dashboard.healthStatus }}</el-tag>
      </div>
      <h3>{{ dashboard.healthMessage }}</h3>
      <p>成功率：{{ dashboard.successRate.toFixed(2) }}%</p>
    </el-card>
  </section>
</template>

<script setup lang="ts">
import { computed, reactive, ref } from 'vue'

import { fetchFailedLogDashboard } from '@/api/monitor'
import { normalizeFailedLogDashboard } from '@/utils/normalizers'

const loading = ref(false)
const dashboard = reactive({
  pendingCount: 0,
  permanentFailedCount: 0,
  last24HoursFailedCount: 0,
  successRate: 0,
  healthStatus: 'UNKNOWN',
  healthMessage: '暂无数据',
})

const cards = computed(() => [
  { label: '待重试', value: dashboard.pendingCount },
  { label: '永久失败', value: dashboard.permanentFailedCount },
  { label: '24 小时失败', value: dashboard.last24HoursFailedCount },
  { label: '成功率', value: `${dashboard.successRate.toFixed(2)}%` },
])

const tagType = computed(() => {
  if (dashboard.healthStatus === 'HEALTHY') return 'success'
  if (dashboard.healthStatus === 'WARNING') return 'warning'
  if (dashboard.healthStatus === 'CRITICAL') return 'danger'
  return 'info'
})

async function loadDashboard() {
  loading.value = true
  try {
    Object.assign(dashboard, normalizeFailedLogDashboard(await fetchFailedLogDashboard()))
  } finally {
    loading.value = false
  }
}

loadDashboard()
</script>
