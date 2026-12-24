<script setup lang="ts">
import { onMounted, watch } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { useAdminStore } from '@/stores/admin'
import AdminUrlInput from '@/components/AdminUrlInput.vue'
import { NLayout, NLayoutHeader, NLayoutContent, NGrid, NGi, NButton, NMessageProvider, NDialogProvider } from 'naive-ui'
import { Activity, Route as RouteIcon, RefreshCw } from 'lucide-vue-next'

const store = useAdminStore()
const router = useRouter()
const route = useRoute()

onMounted(() => {
  store.fetchAll()
  // 自动刷新：Dashboard 页面每 15s 检查一次 health
  setInterval(() => {
    if (route.name === 'dashboard') store.refreshHealth()
  }, 15_000)
})

watch(
  () => store.baseURL,
  () => store.fetchAll(),
)
</script>

<template>
  <NMessageProvider>
    <NDialogProvider>
      <NLayout class="n-layout">
    <NLayoutHeader :bordered="false">
      <div class="brand">
        <Activity class="brand-icon" />
        centrifugo-proxy
        <span style="font-weight:400;color:#888">Admin</span>
      </div>
      <div class="nav-links">
        <NButton
          text
          type="primary"
          :class="{ active: route.name === 'dashboard' }"
          @click="router.push('/')"
        >
          仪表盘
        </NButton>
        <NButton
          text
          type="primary"
          :class="{ active: route.name === 'routes-list' || route.name === 'route-new' || route.name === 'route-edit' }"
          @click="router.push('/routes')"
        >
          <template #icon><RouteIcon :size="16" /></template>
          路由规则
        </NButton>
        <NButton text :disabled="store.loading" @click="store.fetchAll">
          <template #icon><RefreshCw :size="16" /></template>
          刷新
        </NButton>
      </div>
      <div class="header-right">
        <AdminUrlInput />
        <span v-if="store.error" style="color:#d03050;font-size:12px" :title="store.error">⚠ 连接错误</span>
      </div>
    </NLayoutHeader>

    <NLayoutContent class="n-layout-content">
      <NGrid responsive="screen" item-responsive>
        <NGi span="24 m:24">
          <div class="page">
            <router-view />
          </div>
        </NGi>
      </NGrid>
    </NLayoutContent>
      </NLayout>
    </NDialogProvider>
  </NMessageProvider>
</template>

<style scoped>
.active {
  font-weight: 600;
  text-decoration: underline;
  text-underline-offset: 4px;
}
</style>
