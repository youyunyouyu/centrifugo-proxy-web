import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { getBaseURL, setBaseURL as persistBaseURL } from '@/api/client'
import { getHealthz, getHandlers, getStatus, listRoutes } from '@/api/admin'
import type { HandlersInfo, Route, StatusInfo } from '@/api/types'

export const useAdminStore = defineStore('admin', () => {
  const baseURL = ref<string>(getBaseURL())
  const status = ref<StatusInfo | null>(null)
  const handlers = ref<HandlersInfo | null>(null)
  const routes = ref<Route[]>([])
  const healthOk = ref<boolean | null>(null)

  const loading = ref(false)
  const error = ref<string | null>(null)

  const routesCount = computed(() => routes.value.length)
  const enabledCount = computed(() => routes.value.filter(r => r.enabled !== false).length)

  function setBaseURL(value: string) {
    baseURL.value = value.trim().replace(/\/+$/, '')
    persistBaseURL(baseURL.value)
  }

  async function fetchAll() {
    loading.value = true
    error.value = null
    try {
      await Promise.all([
        refreshStatus(),
        refreshHealth(),
        refreshHandlers(),
        refreshRoutes(),
      ])
    } catch (err) {
      error.value = err instanceof Error ? err.message : String(err)
    } finally {
      loading.value = false
    }
  }

  async function refreshStatus() {
    status.value = await getStatus()
  }

  async function refreshHealth() {
    try {
      await getHealthz()
      healthOk.value = true
    } catch {
      healthOk.value = false
    }
  }

  async function refreshHandlers() {
    handlers.value = await getHandlers()
  }

  async function refreshRoutes() {
    const r = await listRoutes()
    // handle case where server returns empty or missing
    routes.value = (r?.routes ?? []) as Route[]
  }

  return {
    baseURL, status, handlers, routes, healthOk,
    loading, error,
    routesCount, enabledCount,
    setBaseURL,
    fetchAll, refreshStatus, refreshHealth, refreshHandlers, refreshRoutes,
  }
})
