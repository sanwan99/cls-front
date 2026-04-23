# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## 项目定位

GC CLS 运维前端（`gc-cls-admin`），Vue 3 + Vite + TypeScript + Element Plus 技术栈，面向集群/配置/消费者/任务/失败日志等 CLS 运维场景。单页应用，无鉴权层，所有接口走 `/api` 代理到后端。

## 常用命令

- `npm install`：安装依赖。
- `npm run dev`：启动开发服务，端口 `5178`，`/api` 代理默认指向 `http://localhost:9007`（见 `vite.config.ts`，README 里写的 8080 已过期）。
- `VITE_API_TARGET=http://localhost:8081 npm run dev`：覆盖后端代理目标。
- `npm run build`：先 `vue-tsc --noEmit` 做全量类型检查，再执行 `vite build` 产出到 `dist/`。提交前至少跑一次。
- `npm run preview`：本地预览生产构建。
- `npm run test`：Vitest 一次性执行全部测试（`run` 模式，不开 watch）。
- 运行单个测试：`npx vitest run src/utils/__tests__/normalizers.test.ts`；`-t "<用例名>"` 按名称过滤。

## 代码架构

### 分层约定

- `src/views/<模块>/<XxxView>.vue`：页面级组件，挂到路由上，按模块分子目录（`clusters / configs / consumers / checkpoints / tasks / monitor`）。
- `src/components/*Dialog.vue`：跨页面复用的 Element Plus 弹窗（集群/配置/消费者的新增编辑表单）。
- `src/layouts/AdminLayout.vue`：全局后台壳，左侧导航 + 顶部标题栏 + `<RouterView>`，新增页面需同时在此处登记导航项并在 `src/router/index.ts` 中注册路由 meta 标题。
- `src/api/`：按业务模块拆分的接口函数，**必须**通过 `src/api/http.ts` 的 axios 实例调用，并把原始响应塞进 `unwrapBusinessResponse<T>(payload)` 统一解包。
- `src/types/`：跨层共享类型。`entities.ts` 存实体 DTO，`tasks.ts` 存任务/失败日志相关的 view 类型。
- `src/utils/`：纯函数集合。`normalizers.ts` 把后端原始 payload 归一成 view 层类型（参见 `normalizeSubscribeTaskList` / `normalizeTempTaskProgress` / `normalizeFailedLogDashboard` / `extractTempTaskConfigIds`），`datetime.ts` 存时间格式化。新增纯函数按此目录分类。
- `src/styles/main.css`：唯一全局样式入口，组件样式写在 `<style scoped>` 中。

### 请求层关键规则

- `http.interceptors.response` 里直接 `return response.data`，调用方拿到的是后端原 payload；错误分支会调 `ElMessage.error` 再 reject，**页面层不要再弹一次同样的错误提示**。
- `unwrapBusinessResponse` 同时兼容两种响应约定：
  - 新版：`{ success: true, data: T }` → 返回 `data`；`success: false` 抛错。
  - 旧版：`{ code: 0, data: T }` → 返回 `data`；`code: 1` 抛错。
  - 其他形状（直接是数组、对象、`null`）→ 原样透传。
  修改接口层时继续复用这套解包逻辑，不要各自造轮子。
- 后端返回字段常缺失或类型不稳时，走 `src/utils/normalizers.ts` 里的 `safeNumber` / `normalize*` 模式做归一，**不要**在 Vue 组件里散落防御性判空。

### 路由与构建

- `src/router/index.ts` 使用 `createWebHistory()`，所有业务路由作为 `AdminLayout` 的 children，首页重定向到 `/clusters`。页面标题统一放在 route meta 里，`AdminLayout` 消费 `route.meta.title`。
- `vite.config.ts` 中 `manualChunks` 把 `element-plus` / `vue` + `vue-router` / `axios` 三组拆成独立 chunk；`chunkSizeWarningLimit` 设成 700KB。若引入新大依赖，优先在此处加分片。
- Element Plus 通过 `unplugin-vue-components` 的 `ElementPlusResolver` 自动按需引入（`importStyle: 'css'`），组件里直接写 `<el-xxx>` 无需手动 import；但 `ElMessage`、`ElMessageBox` 等命令式 API 仍需显式 `import { ElMessage } from 'element-plus'`。
- `@` 指向 `src/`，源码里一律用 `@/...` 绝对路径引用。

### 测试约定

- Vitest + `jsdom`，匹配 `src/**/*.{test,spec}.ts`（只认 `.ts`，不会加载 `.vue`）。测试文件紧邻被测模块放入 `__tests__/` 子目录。
- 覆盖重点：`src/utils/` 纯函数、数据归一化、边界值；页面逻辑如需可测，先下沉为 `utils` 纯函数再单测，避免直接 mock `axios` 或拉起真实网络。

## 代码风格

- 2 空格缩进、单引号、结尾逗号；Vue 单文件组件统一 `<script setup lang="ts">`。
- 页面 / 组件文件 PascalCase（`ClusterListView.vue`、`ConsumerFormDialog.vue`），API / 工具文件小写（`cluster.ts`、`normalizers.ts`）。
- 不在源码中硬编码后端真实地址、密钥、令牌；本地联调一律通过 `/api` 代理 + `VITE_API_TARGET`。
