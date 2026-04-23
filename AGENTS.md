# 仓库指南

## 项目结构与模块组织

这是一个基于 Vue 3、Vite、TypeScript、Element Plus 的运维前端。核心代码位于 `src/`：`src/views/` 按业务页面拆分，`src/components/` 存放复用弹窗与组件，`src/api/` 统一管理接口请求，`src/types/` 维护共享类型，`src/router/` 管理路由，`src/utils/` 放纯函数和数据归一化逻辑。全局样式在 `src/styles/main.css`。`dist/` 为构建产物，不要手改；`node_modules/` 不提交。

## 构建、测试与开发命令

- `npm install`：安装项目依赖。
- `npm run dev`：启动本地开发服务，默认端口 `5178`。
- `VITE_API_TARGET=http://localhost:8081 npm run dev`：覆盖后端代理地址。
- `npm run build`：先执行 `vue-tsc --noEmit` 类型检查，再构建生产包到 `dist/`。
- `npm run preview`：本地预览生产构建结果。
- `npm run test`：使用 Vitest 执行测试。

## 编码风格与命名约定

保持现有风格：2 空格缩进、单引号、`<script setup lang="ts">`、多行对象或数组保留尾随逗号。页面和组件文件使用 PascalCase，例如 `ClusterListView.vue`、`ConsumerFormDialog.vue`；接口模块使用小写文件名，例如 `src/api/cluster.ts`。统一使用 `@` 指向 `src/`。请求逻辑集中在 `src/api/`，共享类型放在 `src/types/`，响应转换优先放在 `src/utils/` 或 `src/api/http.ts`。仓库未配置独立格式化脚本，提交前至少执行一次 `npm run build`。

## 测试规范

测试框架为 Vitest，运行环境为 `jsdom`，匹配规则为 `src/**/*.{test,spec}.ts`。新增测试时优先贴近被测模块，例如 `src/utils/__tests__/normalizers.test.ts`。优先覆盖纯函数、数据转换、边界值和异常输入；页面逻辑尽量拆成可单测函数，避免在测试中直接耦合真实网络请求。

## 提交与合并要求

当前目录未携带 `.git` 历史，无法从提交记录提炼既有规范，建议统一采用 Conventional Commits，例如 `feat: 新增 checkpoint 筛选`、`fix: 修复监控数据归一化`。提交合并请求时，请写清变更范围、影响页面或接口、验证命令与结果；涉及界面调整时附截图；涉及代理或环境变量调整时注明 `VITE_API_TARGET` 的使用方式。

## 安全与配置提示

不要在源码中硬编码真实后端地址、密钥或令牌。本地联调统一通过 `/api` 代理访问后端，并用 `VITE_API_TARGET` 覆盖目标服务。修改接口层时优先复用 `unwrapBusinessResponse`，同时兼容旧版 `code/msg` 与新版 `success/data` 响应结构。
