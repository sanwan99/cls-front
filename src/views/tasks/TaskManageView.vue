<template>
  <section class="page-shell">
    <div class="page-toolbar">
      <div>
        <h3>任务管理</h3>
        <p>保留 Subscribe 任务与临时消费入口，移除前端 Assign 任务入口。</p>
      </div>

      <div class="page-toolbar__actions">
        <el-select
          v-model="selectedConfigId"
          clearable
          placeholder="选择配置 ID"
          style="width: 220px"
        >
          <el-option
            v-for="item in configOptions"
            :key="item.value"
            :label="item.label"
            :value="Number(item.value)"
          />
        </el-select>
        <el-button @click="loadAllTaskData">刷新全部</el-button>
      </div>
    </div>

    <el-tabs v-model="activeTab">
      <el-tab-pane
        label="Subscribe 任务"
        name="subscribe"
      >
        <div class="panel-grid">
          <el-card shadow="never">
            <template #header>任务操作</template>
            <el-form label-width="98px">
              <el-form-item label="配置 ID">
                <el-input-number
                  v-model="subscribeConfigId"
                  :min="1"
                  class="field-full"
                />
              </el-form-item>
              <el-form-item label="重置时间">
                <el-input
                  v-model="resetTime"
                  placeholder="2026-03-30 10:00:00"
                />
              </el-form-item>
            </el-form>

            <div class="action-row">
              <el-button
                type="primary"
                @click="loadSubscribeTasks"
              >
                查询列表
              </el-button>
              <el-button
                type="warning"
                @click="handleRestartSubscribe"
              >
                重启
              </el-button>
              <el-button @click="handleQuerySubscribeProgress">
                查进度
              </el-button>
              <el-button
                type="danger"
                plain
                @click="handleResetOffset"
              >
                重置位点
              </el-button>
            </div>

            <el-alert
              v-if="subscribeProgressText"
              :title="subscribeProgressText"
              type="info"
              show-icon
              :closable="false"
            />
          </el-card>

          <el-card shadow="never">
            <template #header>任务列表</template>
            <el-table
              :data="subscribeTasks"
              v-loading="subscribeLoading"
              size="small"
            >
              <el-table-column
                prop="configId"
                label="配置 ID"
                width="100"
              />
              <el-table-column
                prop="topicName"
                label="Topic"
                min-width="160"
              />
              <el-table-column
                prop="consumerGroup"
                label="消费组"
                min-width="160"
              />
              <el-table-column
                prop="status"
                label="状态"
                width="90"
              />
              <el-table-column
                prop="instanceCount"
                label="实例数"
                width="90"
              />
            </el-table>
          </el-card>
        </div>
      </el-tab-pane>

      <el-tab-pane
        label="临时消费"
        name="temp"
      >
        <div class="panel-grid">
          <el-card shadow="never">
            <template #header>临时任务操作</template>
            <el-form label-width="110px">
              <el-form-item label="配置 ID">
                <el-input-number
                  v-model="tempForm.configId"
                  :min="1"
                  class="field-full"
                />
              </el-form-item>
              <el-form-item label="注册消息数">
                <el-input-number
                  v-model="tempForm.maxMessageCount"
                  :min="1"
                  class="field-full"
                />
              </el-form-item>
              <el-form-item label="消费者数量">
                <el-input-number
                  v-model="tempForm.consumerCount"
                  :min="1"
                  :max="10"
                  class="field-full"
                />
              </el-form-item>
              <el-form-item label="空轮询阈值">
                <el-input-number
                  v-model="tempForm.emptyThreshold"
                  :min="1"
                  class="field-full"
                />
              </el-form-item>
              <el-form-item label="批量大小">
                <el-input-number
                  v-model="tempForm.customBatchSize"
                  :min="1"
                  class="field-full"
                />
              </el-form-item>
              <el-form-item label="轮询间隔">
                <el-input-number
                  v-model="tempForm.sleep"
                  :min="0"
                  class="field-full"
                />
              </el-form-item>
            </el-form>

            <div class="action-row">
              <el-button
                type="primary"
                @click="handleRegisterTemp"
              >
                注册任务
              </el-button>
              <el-button
                type="warning"
                @click="handleStartTemp"
              >
                启动临时消费
              </el-button>
              <el-button @click="handleQueryTemp">
                查询进度
              </el-button>
              <el-button
                type="danger"
                plain
                @click="handleStopTemp"
              >
                停止任务
              </el-button>
            </div>
          </el-card>

          <el-card shadow="never">
            <template #header>临时任务概览</template>
            <div v-if="tempTask">
              <el-descriptions
                :column="1"
                border
                size="small"
              >
                <el-descriptions-item label="类型">{{ tempTask.type }}</el-descriptions-item>
                <el-descriptions-item label="配置 ID">{{ tempTask.configId }}</el-descriptions-item>
                <el-descriptions-item label="状态">{{ tempTask.status }}</el-descriptions-item>
                <el-descriptions-item label="临时消费组">{{ tempTask.tempGroup }}</el-descriptions-item>
                <el-descriptions-item label="临时消费者">{{ tempTask.tempConsumer || '-' }}</el-descriptions-item>
                <el-descriptions-item label="消息数">{{ tempTask.totalMessageCount ?? '-' }}</el-descriptions-item>
                <el-descriptions-item label="错误数">{{ tempTask.totalErrorCount ?? '-' }}</el-descriptions-item>
              </el-descriptions>
            </div>
            <el-empty
              v-else
              description="暂未查询到临时任务"
            />
          </el-card>
        </div>
      </el-tab-pane>
    </el-tabs>
  </section>
</template>

<script setup lang="ts">
import { reactive, ref } from 'vue'
import { ElMessage } from 'element-plus'

import { fetchConfigList } from '@/api/config'
import {
  fetchSubscribeProgress,
  fetchSubscribeTaskList,
  fetchTempTaskList,
  fetchTempTaskProgress,
  registerTempTask,
  resetSubscribeOffset,
  restartSubscribeTask,
  startTempTask,
  stopTempTask,
} from '@/api/task'
import type { ConfigItem, SelectOption } from '@/types/entities'
import type { SubscribeTaskView, TempTaskView } from '@/types/tasks'
import {
  extractTempTaskConfigIds,
  normalizeSubscribeTaskList,
  normalizeTempTaskProgress,
} from '@/utils/normalizers'

const activeTab = ref('subscribe')
const subscribeTasks = ref<SubscribeTaskView[]>([])
const tempTask = ref<TempTaskView | null>(null)
const subscribeLoading = ref(false)
const configOptions = ref<SelectOption[]>([])
const selectedConfigId = ref<number>()
const subscribeConfigId = ref<number>()
const subscribeProgressText = ref('')
const resetTime = ref('')

const tempForm = reactive({
  configId: undefined as number | undefined,
  maxMessageCount: 20,
  consumerCount: 1,
  emptyThreshold: 50,
  customBatchSize: 500,
  sleep: 1000,
})

function isKafkaConfig(item: ConfigItem) {
  return String(item.suitLog ?? '').toLowerCase() === 'kafka'
}

async function loadConfigOptions() {
  const configList = await fetchConfigList()
  configOptions.value = configList
    .filter(isKafkaConfig)
    .map((item: ConfigItem) => ({
      label: `${item.topicName} (#${item.configId ?? '-'})`,
      value: Number(item.configId ?? 0),
    }))

  if (
    selectedConfigId.value
    && !configOptions.value.some((item) => Number(item.value) === selectedConfigId.value)
  ) {
    selectedConfigId.value = undefined
  }
}

function collectConfigIds(...values: Array<number | undefined>) {
  return Array.from(
    new Set(
      values.filter((value): value is number => Number.isInteger(value) && value > 0),
    ),
  )
}

async function tryLoadTempTaskOverview(configId: number) {
  const payload = await fetchTempTaskProgress(configId)
  const normalized = normalizeTempTaskProgress(payload)
  if (!normalized) {
    return false
  }

  tempTask.value = normalized
  tempForm.configId = configId
  return true
}

async function loadTempTaskOverview(preferredConfigId?: number) {
  const candidateIds = collectConfigIds(
    preferredConfigId,
    tempForm.configId,
    selectedConfigId.value,
  )

  for (const configId of candidateIds) {
    try {
      if (await tryLoadTempTaskOverview(configId)) {
        return
      }
    } catch {
      continue
    }
  }

  try {
    const payload = await fetchTempTaskList()
    const discoveredConfigIds = extractTempTaskConfigIds(payload)

    for (const configId of discoveredConfigIds) {
      if (candidateIds.includes(configId)) {
        continue
      }

      try {
        if (await tryLoadTempTaskOverview(configId)) {
          return
        }
      } catch {
        continue
      }
    }
  } catch {
  }

  tempTask.value = null
}

async function loadSubscribeTasks() {
  subscribeLoading.value = true
  try {
    const payload = await fetchSubscribeTaskList(selectedConfigId.value)
    subscribeTasks.value = normalizeSubscribeTaskList(payload)
  } finally {
    subscribeLoading.value = false
  }
}

async function loadAllTaskData() {
  await Promise.all([loadConfigOptions(), loadSubscribeTasks(), loadTempTaskOverview()])
}

async function handleRestartSubscribe() {
  if (!subscribeConfigId.value) {
    ElMessage.warning('请先输入配置 ID')
    return
  }

  await restartSubscribeTask({ configId: subscribeConfigId.value, graceful: true })
  ElMessage.success('已发送 Subscribe 重启指令')
  await loadSubscribeTasks()
}

async function handleQuerySubscribeProgress() {
  if (!subscribeConfigId.value) {
    ElMessage.warning('请先输入配置 ID')
    return
  }

  const payload = await fetchSubscribeProgress(subscribeConfigId.value)
  subscribeProgressText.value = JSON.stringify(payload)
}

async function handleResetOffset() {
  if (!subscribeConfigId.value || !resetTime.value) {
    ElMessage.warning('请先填写配置 ID 和重置时间')
    return
  }

  await resetSubscribeOffset({
    configId: subscribeConfigId.value,
    resetTime: resetTime.value,
  })
  ElMessage.success('已发送位点重置指令')
}

async function handleRegisterTemp() {
  if (!tempForm.configId) {
    ElMessage.warning('请先输入配置 ID')
    return
  }

  await registerTempTask(tempForm.configId, tempForm.maxMessageCount)
  ElMessage.success('已发送临时注册任务指令')
  await loadTempTaskOverview(tempForm.configId)
}

async function handleStartTemp() {
  if (!tempForm.configId) {
    ElMessage.warning('请先输入配置 ID')
    return
  }

  await startTempTask({
    configId: tempForm.configId,
    consumerCount: tempForm.consumerCount,
    emptyThreshold: tempForm.emptyThreshold,
    customBatchSize: tempForm.customBatchSize,
    sleep: tempForm.sleep,
  })
  ElMessage.success('已发送临时消费启动指令')
  await loadTempTaskOverview(tempForm.configId)
}

async function handleQueryTemp() {
  if (!tempForm.configId) {
    ElMessage.warning('请先输入配置 ID')
    return
  }

  await tryLoadTempTaskOverview(tempForm.configId)
}

async function handleStopTemp() {
  if (!tempForm.configId) {
    ElMessage.warning('请先输入配置 ID')
    return
  }

  const payload = await stopTempTask(tempForm.configId)
  tempTask.value = normalizeTempTaskProgress(payload)
  ElMessage.success('已发送临时任务停止指令')
}

loadAllTaskData()
</script>
