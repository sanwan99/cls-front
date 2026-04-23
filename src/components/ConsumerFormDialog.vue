<template>
  <el-dialog
    :model-value="modelValue"
    :title="mode === 'create' ? '新增消费者' : '编辑消费者'"
    width="640px"
    @close="closeDialog"
  >
    <el-form
      ref="formRef"
      :model="formState"
      label-width="110px"
      :rules="rules"
    >
      <el-form-item
        label="所属配置"
        prop="configId"
      >
        <el-select
          v-model="formState.configId"
          placeholder="选择配置"
          class="field-full"
        >
          <el-option
            v-for="item in configOptions"
            :key="item.value"
            :label="item.label"
            :value="Number(item.value)"
          />
        </el-select>
      </el-form-item>

      <el-form-item
        label="消费组"
        prop="consumerGroup"
      >
        <el-input v-model="formState.consumerGroup" />
      </el-form-item>

      <el-form-item
        label="消费者名"
        prop="consumerName"
      >
        <el-input v-model="formState.consumerName" />
      </el-form-item>

      <el-form-item
        label="分区"
        prop="partitions"
      >
        <el-input
          v-model="formState.partitions"
          placeholder="例如：0,1,2"
        />
      </el-form-item>

      <div class="dialog-grid">
        <el-form-item
          label="批量大小"
          prop="batchSize"
        >
          <el-input-number
            v-model="formState.batchSize"
            :min="1"
            class="field-full"
          />
        </el-form-item>

        <el-form-item
          label="轮询间隔"
          prop="sleepTime"
        >
          <el-input-number
            v-model="formState.sleepTime"
            :min="0"
            :step="500"
            class="field-full"
          />
        </el-form-item>

        <el-form-item
          label="实例数"
          prop="consumerCount"
        >
          <el-input-number
            v-model="formState.consumerCount"
            :min="1"
            :max="10"
            class="field-full"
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

import type { ConsumerItem, SelectOption } from '@/types/entities'

const props = defineProps<{
  modelValue: boolean
  mode: 'create' | 'edit'
  loading?: boolean
  initialData?: Partial<ConsumerItem> | null
  configOptions: SelectOption[]
}>()

const emit = defineEmits<{
  'update:modelValue': [value: boolean]
  submit: [payload: ConsumerItem]
}>()

const formRef = ref<FormInstance>()
const formState = reactive<ConsumerItem>({
  configId: undefined,
  consumerGroup: '',
  consumerName: '',
  partitions: '',
  batchSize: 500,
  sleepTime: 1000,
  consumerCount: 1,
})

const rules: FormRules<ConsumerItem> = {
  configId: [{ required: true, message: '请选择配置', trigger: 'change' }],
  consumerGroup: [{ required: true, message: '请输入消费组', trigger: 'blur' }],
  consumerName: [{ required: true, message: '请输入消费者名', trigger: 'blur' }],
}

watch(
  () => props.modelValue,
  (visible) => {
    if (visible) {
      Object.assign(formState, {
        configId: props.initialData?.configId,
        consumerGroup: props.initialData?.consumerGroup ?? '',
        consumerName: props.initialData?.consumerName ?? '',
        partitions: props.initialData?.partitions ?? '',
        batchSize: props.initialData?.batchSize ?? 500,
        sleepTime: props.initialData?.sleepTime ?? 1000,
        consumerCount: props.initialData?.consumerCount ?? 1,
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
