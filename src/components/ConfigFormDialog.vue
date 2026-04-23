<template>
  <el-dialog
    :model-value="modelValue"
    :title="mode === 'create' ? '新增配置' : '编辑配置'"
    width="760px"
    @close="closeDialog"
  >
    <el-form
      ref="formRef"
      :model="formState"
      label-width="110px"
      :rules="rules"
    >
      <div class="dialog-grid">
        <el-form-item
          label="所属集群"
          prop="clusterId"
        >
          <el-select
            v-model="formState.clusterId"
            placeholder="选择集群"
            class="field-full"
          >
            <el-option
              v-for="item in clusterOptions"
              :key="item.value"
              :label="item.label"
              :value="Number(item.value)"
            />
          </el-select>
        </el-form-item>

        <el-form-item
          label="协议类型"
          prop="suitLog"
        >
          <el-select
            v-model="formState.suitLog"
            class="field-full"
          >
            <el-option
              label="kafka"
              value="kafka"
            />
            <el-option
              label="cls"
              value="cls"
            />
          </el-select>
        </el-form-item>

        <el-form-item
          label="Project"
          prop="projectName"
        >
          <el-input v-model="formState.projectName" />
        </el-form-item>

        <el-form-item
          label="Store"
          prop="storeName"
        >
          <el-input v-model="formState.storeName" />
        </el-form-item>

        <el-form-item
          label="Topic"
          prop="topic"
        >
          <el-input v-model="formState.topic" />
        </el-form-item>

        <el-form-item
          label="Topic 名称"
          prop="topicName"
        >
          <el-input v-model="formState.topicName" />
        </el-form-item>

        <el-form-item
          label="Endpoint"
          prop="endPoint"
        >
          <el-input v-model="formState.endPoint" />
        </el-form-item>

        <el-form-item
          label="App ID"
          prop="appId"
        >
          <el-input v-model="formState.appId" />
        </el-form-item>

        <el-form-item
          label="Logset ID"
          prop="logsetId"
        >
          <el-input v-model="formState.logsetId" />
        </el-form-item>

        <el-form-item
          label="轮询间隔"
          prop="sleep"
        >
          <el-input-number
            v-model="formState.sleep"
            :min="0"
            :step="500"
            class="field-full"
          />
        </el-form-item>

        <el-form-item
          label="状态"
          prop="status"
        >
          <el-radio-group v-model="formState.status">
            <el-radio :value="1">启用</el-radio>
            <el-radio :value="0">停用</el-radio>
          </el-radio-group>
        </el-form-item>

        <el-form-item label="备注">
          <el-input
            v-model="formState.remark"
            type="textarea"
            :rows="3"
          />
        </el-form-item>
      </div>
    </el-form>

    <template #footer>
      <el-button @click="closeDialog">取消</el-button>
      <el-button
        type="primary"
        :loading="loading"
        @click="submitForm"
      >
        保存
      </el-button>
    </template>
  </el-dialog>
</template>

<script setup lang="ts">
import { reactive, ref, watch } from 'vue'
import type { FormInstance, FormRules } from 'element-plus'

import type { ConfigItem, SelectOption } from '@/types/entities'

const props = defineProps<{
  modelValue: boolean
  mode: 'create' | 'edit'
  loading?: boolean
  initialData?: Partial<ConfigItem> | null
  clusterOptions: SelectOption[]
}>()

const emit = defineEmits<{
  'update:modelValue': [value: boolean]
  submit: [payload: ConfigItem]
}>()

const formRef = ref<FormInstance>()
const formState = reactive<ConfigItem>({
  clusterId: undefined,
  endPoint: '',
  projectName: '',
  storeName: '',
  status: 1,
  remark: '',
  suitLog: 'kafka',
  topic: '',
  topicName: '',
  appId: '',
  sleep: 1000,
  logsetId: '',
})

const rules: FormRules<ConfigItem> = {
  clusterId: [{ required: true, message: '请选择集群', trigger: 'change' }],
  projectName: [{ required: true, message: '请输入 Project 名称', trigger: 'blur' }],
  storeName: [{ required: true, message: '请输入 Store 名称', trigger: 'blur' }],
  topicName: [{ required: true, message: '请输入 Topic 名称', trigger: 'blur' }],
  endPoint: [{ required: true, message: '请输入 Endpoint', trigger: 'blur' }],
}

watch(
  () => props.modelValue,
  (visible) => {
    if (visible) {
      Object.assign(formState, {
        clusterId: props.initialData?.clusterId,
        endPoint: props.initialData?.endPoint ?? '',
        projectName: props.initialData?.projectName ?? '',
        storeName: props.initialData?.storeName ?? '',
        status: props.initialData?.status ?? 1,
        remark: props.initialData?.remark ?? '',
        suitLog: props.initialData?.suitLog ?? 'kafka',
        topic: props.initialData?.topic ?? '',
        topicName: props.initialData?.topicName ?? '',
        appId: props.initialData?.appId ?? '',
        sleep: props.initialData?.sleep ?? 1000,
        logsetId: props.initialData?.logsetId ?? '',
      })
    }
  },
  { immediate: true },
)

function closeDialog() {
  emit('update:modelValue', false)
}

async function submitForm() {
  await formRef.value?.validate()
  emit('submit', { ...formState })
}
</script>
