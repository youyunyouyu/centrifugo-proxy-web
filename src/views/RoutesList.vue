<script setup lang="ts">
import { h, onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import { useAdminStore } from '@/stores/admin'
import { deleteRoute, updateRoute } from '@/api/admin'
import type { Route } from '@/api/types'
import { NDataTable, NButton, NSwitch, NPopconfirm, NTag, NSpin, useMessage } from 'naive-ui'
import { Pencil, Trash2, Plus, RefreshCw } from 'lucide-vue-next'

const store = useAdminStore()
const router = useRouter()
const message = useMessage()

onMounted(() => store.refreshRoutes())

const tableLoading = ref(false)

async function toggleEnabled(row: Route, enabled: boolean) {
  tableLoading.value = true
  try {
    await updateRoute({ ...row, enabled })
    message.success(`${row.name} ${enabled ? '已启用' : '已禁用'}`)
    await store.refreshRoutes()
  } catch (err) {
    message.error(err instanceof Error ? err.message : String(err))
    await store.refreshRoutes() // rollback UI
  } finally {
    tableLoading.value = false
  }
}

async function removeRoute(row: Route) {
  tableLoading.value = true
  try {
    await deleteRoute(row.name)
    message.success(`路由 ${row.name} 已删除`)
    await store.refreshRoutes()
  } catch (err) {
    message.error(err instanceof Error ? err.message : String(err))
  } finally {
    tableLoading.value = false
  }
}

const columns = [
  {
    title: '名称',
    key: 'name',
    width: 160,
    render: (row: Route) =>
      h(NButton, { text: true, type: 'primary', onClick: () => router.push(`/routes/${row.name}/edit`) }, { default: () => row.name }),
  },
  {
    title: '启用',
    key: 'enabled',
    width: 80,
    render: (row: Route) =>
      h(NSwitch, {
        checked: row.enabled !== false,
        loading: tableLoading.value,
        onUpdateChecked: (v: boolean) => toggleEnabled(row, v),
      }),
  },
  {
    title: 'Source',
    key: 'source',
    width: 120,
    render: (row: Route) =>
      row.source
        ? h(NTag, { size: 'small', bordered: false }, { default: () => row.source })
        : h(NTag, { size: 'small', bordered: false, type: 'warning' }, { default: () => '全部' }),
  },
  {
    title: '优先级',
    key: 'priority',
    width: 90,
    render: (row: Route) => row.priority ?? 0,
  },
  {
    title: '匹配类型',
    key: 'match.type',
    width: 100,
    render: (row: Route) => h(NTag, { size: 'small', bordered: false, type: 'info' }, { default: () => row.match.type }),
  },
  {
    title: '匹配模式',
    key: 'match.pattern',
    ellipsis: { tooltip: true },
  },
  {
    title: '目标 Subject',
    key: 'target.subject',
    ellipsis: { tooltip: true },
  },
  {
    title: 'Fan-out',
    key: 'continue_on_match',
    width: 80,
    render: (row: Route) => (row.continue_on_match ? '是' : '否'),
  },
  {
    title: '操作',
    key: 'actions',
    width: 140,
    render: (row: Route) =>
      h('div', { style: 'display:flex;gap:8px' }, [
        h(NButton, {
          size: 'small',
          text: true,
          type: 'primary',
          onClick: () => router.push(`/routes/${row.name}/edit`),
        }, { icon: () => h(Pencil, { size: 14 }), default: () => '编辑' }),
        h(
          NPopconfirm,
          { onPositiveClick: () => removeRoute(row) },
          {
            trigger: () =>
              h(
                NButton,
                { size: 'small', text: true, type: 'error' },
                { icon: () => h(Trash2, { size: 14 }), default: () => '删除' },
              ),
            default: () => `确定删除路由 "${row.name}" ?`,
          },
        ),
      ]),
  },
]
</script>

<template>
  <div>
    <h1 class="page-title">路由规则</h1>
    <p class="page-sub">配置 NATS 动态路由，支持 4 种匹配模式 + 优先级 + fan-out + 去重</p>

    <div class="toolbar">
      <NTag :bordered="false" size="medium">共 {{ store.routesCount }} 条规则，已启用 {{ store.enabledCount }}</NTag>
      <div style="display:flex;gap:8px">
        <NButton @click="store.refreshRoutes">
          <template #icon><RefreshCw :size="14" /></template>
          刷新
        </NButton>
        <NButton type="primary" @click="router.push('/routes/new')">
          <template #icon><Plus :size="14" /></template>
          新增路由
        </NButton>
      </div>
    </div>

    <NSpin :show="tableLoading || store.loading">
      <NDataTable
        :columns="columns"
        :data="store.routes"
        :bordered="false"
        :pagination="false"
        :single-line="false"
        :empty="() => h('div', { class: 'empty-state' }, '暂无路由规则，点击右上角「新增路由」开始配置')"
      />
    </NSpin>
  </div>
</template>
