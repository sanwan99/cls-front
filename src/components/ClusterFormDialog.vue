<template>
  <el-dialog
    :model-value="modelValue"
    :title="mode === 'create' ? '新增集群' : '编辑集群'"
    width="520px"
    @close="closeDialog"
  >
    <el-form
      ref="formRef"
      :model="formState"
      label-width="88px"
      :rules="rules"
    >
      <el-form-item
        label="集群名称"
        prop="custerName"
      >
        <el-input
          v-model="formState.custerName"
          placeholder="例如：cls-shanghai"
        />
      </el-form-item>

      <el-form-item
        label="访问地址"
        prop="host"
      >
        <el-input
          v-model="formState.host"
          placeholder="http://127.0.0.1:8080"
        />
      </el-form-item>

      <el-form-item label="备注">
        <el-input
          v-model="formState.remark"
          type="textarea"
          :rows="3"
          placeholder="补充集群用途或说明"
        />
      </el-form-item>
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

import type { ClusterItem } from '@/types/entities'

const props = defineProps<{
  modelValue: boolean
  mode: 'create' | 'edit'
  loading?: boolean
  initialData?: Partial<ClusterItem> | null
}>()

const emit = defineEmits<{
  'update:modelValue': [value: boolean]
  submit: [payload: ClusterItem]
}>()

const formRef = ref<FormInstance>()
const formState = reactive<ClusterItem>({
  custerName: '',
  host: '',
  remark: '',
})

const rules: FormRules<ClusterItem> = {
  custerName: [{ required: true, message: '请输入集群名称', trigger: 'blur' }],
  host: [{ required: true, message: '请输入访问地址', trigger: 'blur' }],
}

watch(
  () => props.modelValue,
  (visible) => {
    if (visible) {
      formState.custerName = props.initialData?.custerName ?? ''
      formState.host = props.initialData?.host ?? ''
      formState.remark = props.initialData?.remark ?? ''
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
