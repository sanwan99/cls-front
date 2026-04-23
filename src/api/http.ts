import axios, { AxiosError } from 'axios'
import { ElMessage } from 'element-plus'

type LegacyPayload<T> = {
  code?: number
  msg?: string
  message?: string
  success?: boolean
  data?: T
}

function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null
}

export function unwrapBusinessResponse<T>(payload: unknown): T {
  if (!isObject(payload)) {
    return payload as T
  }

  const candidate = payload as LegacyPayload<T> & Record<string, unknown>

  if (candidate.success === false || candidate.code === 1) {
    throw new Error(String(candidate.message ?? candidate.msg ?? '请求失败'))
  }

  if (candidate.data !== undefined && (candidate.success === true || candidate.code === 0)) {
    return candidate.data
  }

  return payload as T
}

const http = axios.create({
  baseURL: '/api',
  timeout: 15000,
})

http.interceptors.response.use(
  (response) => response.data,
  (error: AxiosError<{ message?: string; msg?: string }>) => {
    const message =
      error.response?.data?.message ??
      error.response?.data?.msg ??
      error.message ??
      '网络请求失败'

    ElMessage.error(message)
    return Promise.reject(error)
  },
)

export default http
