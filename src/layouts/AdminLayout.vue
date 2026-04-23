<template>
  <div class="admin-shell">
    <aside class="admin-sidebar">
      <div class="brand-block">
        <span class="brand-kicker">CLS Console</span>
        <h1>GC CLS 运维台</h1>
        <p>配置维护、任务运维、失败日志概览</p>
      </div>

      <nav class="nav-links">
        <RouterLink
          v-for="item in navItems"
          :key="item.to"
          :to="item.to"
          class="nav-link"
          active-class="is-active"
        >
          <span class="nav-link__label">{{ item.label }}</span>
          <span class="nav-link__hint">{{ item.hint }}</span>
        </RouterLink>
      </nav>
    </aside>

    <main class="admin-main">
      <header class="admin-header">
        <div>
          <p class="admin-header__eyebrow">GreenCloud / CLS</p>
          <h2>{{ currentTitle }}</h2>
        </div>

        <div class="admin-header__actions">
          <span class="admin-header__target">API: /api</span>
          <el-button
            type="primary"
            plain
            @click="refreshPage"
          >
            刷新当前页
          </el-button>
        </div>
      </header>

      <section class="admin-content">
        <RouterView />
      </section>
    </main>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'

const route = useRoute()
const router = useRouter()

const navItems = [
  { to: '/clusters', label: '集群管理', hint: 'cluster_config' },
  { to: '/configs', label: 'CLS 配置管理', hint: 'loghub_config' },
  { to: '/consumers', label: '消费者管理', hint: 'loghub_consumer' },
  { to: '/checkpoints', label: 'Checkpoint 进度', hint: 'kafka 消费进度' },
  { to: '/tasks', label: '任务管理', hint: '任务启停与进度' },
  { to: '/monitor', label: '失败日志概览', hint: '失败率与健康状态' },
]

const currentTitle = computed(() => String(route.meta.title ?? 'GC CLS 运维台'))

function refreshPage() {
  router.go(0)
}
</script>
