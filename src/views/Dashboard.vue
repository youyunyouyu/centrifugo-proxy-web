<script setup lang="ts">
import { computed } from 'vue'
import { useAdminStore } from '@/stores/admin'
import { NSpin, NTag, NButton } from 'naive-ui'

const store = useAdminStore()

const version = computed(() => store.status?.version ?? '—')
const natsEnabled = computed(() => store.status?.nats_enabled ?? false)
const handlersCount = computed(() => store.handlers?.count ?? 0)
const handlersList = computed(() => store.handlers?.names ?? [])
</script>

<template>
  <NSpin :show="store.loading">
    <div>
      <h1 class="page-title">仪表盘</h1>
      <p class="page-sub">centrifugo-proxy 运行状态概览</p>

      <!-- health status -->
      <div style="margin-bottom:20px">
        <NTag :bordered="false" size="medium">
          <span
            :class="[
              'status-dot',
              store.healthOk === null ? 'status-unknown' : store.healthOk ? 'status-ok' : 'status-bad',
            ]"
          />
          {{
            store.healthOk === null
              ? '正在检测...'
              : store.healthOk
                ? '后端连接正常'
                : '后端连接失败'
          }}
        </NTag>
        <span v-if="store.error" style="color:#d03050;font-size:12px;margin-left:12px">{{ store.error }}</span>
      </div>

      <div class="stat-grid">
        <div class="stat-card">
          <div class="stat-label">版本</div>
          <div class="stat-value">{{ version }}</div>
          <div style="color:#888;font-size:12px;margin-top:8px">{{ store.status?.service }}</div>
        </div>
        <div class="stat-card">
          <div class="stat-label">NATS 状态</div>
          <div class="stat-value">{{ natsEnabled ? '已启用' : '未启用' }}</div>
          <div style="color:#888;font-size:12px;margin-top:8px">{{ store.status?.grpc_address }} · {{ store.status?.admin_address }}</div>
        </div>
        <div class="stat-card">
          <div class="stat-label">注册 Handlers</div>
          <div class="stat-value">{{ handlersCount }}</div>
          <div style="color:#888;font-size:12px;margin-top:8px">通过 Registry 动态扩展</div>
        </div>
        <div class="stat-card">
          <div class="stat-label">路由规则</div>
          <div class="stat-value">{{ store.routesCount }}</div>
          <div style="color:#888;font-size:12px;margin-top:8px">已启用 {{ store.enabledCount }}</div>
        </div>
      </div>

      <div class="handlers-card">
        <div class="section-title">已注册 Handlers</div>
        <div class="tag-list">
          <NTag v-for="h in handlersList" :key="h" :bordered="false" type="info">{{ h }}</NTag>
          <span v-if="handlersList.length === 0" style="color:#aaa;font-size:13px">暂无</span>
        </div>
      </div>

      <div style="margin-top:24px;display:flex;gap:8px">
        <NButton type="primary" @click="$router.push('/routes')">管理路由规则</NButton>
        <NButton @click="store.fetchAll">刷新状态</NButton>
      </div>
    </div>
  </NSpin>
</template>
