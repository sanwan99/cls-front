import { createRouter, createWebHistory, type RouteRecordRaw } from 'vue-router'

import AdminLayout from '@/layouts/AdminLayout.vue'
import CheckpointListView from '@/views/checkpoints/CheckpointListView.vue'
import ClusterListView from '@/views/clusters/ClusterListView.vue'
import ConfigListView from '@/views/configs/ConfigListView.vue'
import ConsumerListView from '@/views/consumers/ConsumerListView.vue'
import FailedLogsDashboardView from '@/views/monitor/FailedLogsDashboardView.vue'
import TaskManageView from '@/views/tasks/TaskManageView.vue'

const routes: RouteRecordRaw[] = [
  {
    path: '/',
    component: AdminLayout,
    redirect: '/clusters',
    children: [
      {
        path: '/clusters',
        name: 'clusters',
        component: ClusterListView,
        meta: { title: '集群管理' },
      },
      {
        path: '/configs',
        name: 'configs',
        component: ConfigListView,
        meta: { title: 'CLS 配置管理' },
      },
      {
        path: '/consumers',
        name: 'consumers',
        component: ConsumerListView,
        meta: { title: '消费者管理' },
      },
      {
        path: '/checkpoints',
        name: 'checkpoints',
        component: CheckpointListView,
        meta: { title: 'Checkpoint 进度' },
      },
      {
        path: '/tasks',
        name: 'tasks',
        component: TaskManageView,
        meta: { title: '任务管理' },
      },
      {
        path: '/monitor',
        name: 'monitor',
        component: FailedLogsDashboardView,
        meta: { title: '失败日志概览' },
      },
    ],
  },
]

export default createRouter({
  history: createWebHistory(),
  routes,
})
