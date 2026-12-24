<script setup lang="ts">
import { computed, onMounted, reactive, ref } from 'vue'
import { useRouter } from 'vue-router'
import MatchConfig from '@/components/MatchConfig.vue'
import { useAdminStore } from '@/stores/admin'
import { createRoute, updateRoute, deleteRoute } from '@/api/admin'
import type { Route } from '@/api/types'
import { NForm, NFormItem, NInput, NSelect, NSwitch, NInputNumber, NButton, useMessage } from 'naive-ui'

interface Props {
  mode: 'new' | 'edit'
  routeName?: string
}
const props = defineProps<Props>()

const store = useAdminStore()
const message = useMessage()
const router = useRouter()

// ---- reactive form ----
const form = reactive<Route>({
  name: '',
  enabled: true,
  source: '',
  priority: 0,
  match: { type: 'template', pattern: '' },
  target: { subject: '' },
  continue_on_match: false,
})

function resetForm() {
  form.name = ''
  form.enabled = true
  form.source = ''
  form.priority = 0
  form.match = { type: 'template', pattern: '' }
  form.target = { subject: '' }
  form.continue_on_match = false
}

// edit mode: load existing
onMounted(async () => {
  if (props.mode === 'edit' && props.routeName) {
    const found = store.routes.find(r => r.name === props.routeName)
    if (found) {
      Object.assign(form, JSON.parse(JSON.stringify(found)))
      return
    }
    await store.refreshRoutes()
    const fresh = store.routes.find(r => r.name === props.routeName)
    if (fresh) Object.assign(form, JSON.parse(JSON.stringify(fresh)))
    else message.error(`未找到路由 ${props.routeName}`)
  }
})

// ---- validation ----
const formErrors = reactive<Record<string, string>>({})

function validate(): boolean {
  for (const k of Object.keys(formErrors)) delete formErrors[k]

  if (!form.name?.trim()) {
    formErrors['name'] = '路由名必填'
  }
  if (!form.target.subject?.trim()) {
    formErrors['target.subject'] = '目标 subject 必填'
  }
  if (!form.match.pattern?.trim()) {
    formErrors['match.pattern'] = '匹配模式必填'
  }
  if (form.match.type === 'regex' && form.match.pattern) {
    try {
      new RegExp(form.match.pattern)
    } catch (e) {
      formErrors['match.pattern'] = `无效的正则：${(e as Error).message}`
    }
  }

  return Object.keys(formErrors).length === 0
}

// ---- submit ----
const submitting = ref(false)

async function onSubmit() {
  if (!validate()) return
  submitting.value = true
  try {
    if (props.mode === 'new') {
      await createRoute({ ...form })
      message.success(`路由 ${form.name} 已创建`)
    } else {
      await updateRoute({ ...form })
      message.success(`路由 ${form.name} 已更新`)
    }
    await store.refreshRoutes()
    router.push('/routes')
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err)
    if (msg.includes('409')) {
      formErrors['name'] = '路由名已存在'
      message.error('路由名已存在')
    } else {
      message.error(msg)
    }
  } finally {
    submitting.value = false
  }
}

async function onDelete() {
  if (!form.name) return
  try {
    await deleteRoute(form.name)
    message.success(`路由 ${form.name} 已删除`)
    await store.refreshRoutes()
    router.push('/routes')
  } catch (err) {
    message.error(err instanceof Error ? err.message : String(err))
  }
}

function onCancel() {
  router.push('/routes')
}

const matchTypeOptions = computed(() => [
  { label: 'exact — 精确匹配', value: 'exact' },
  { label: 'prefix — 前缀匹配', value: 'prefix' },
  { label: 'template — 模板参数', value: 'template' },
  { label: 'regex — 正则匹配', value: 'regex' },
])
</script>

<template>
  <div>
    <h1 class="page-title">{{ mode === 'new' ? '新增路由规则' : `编辑路由 · ${form.name}` }}</h1>
    <p class="page-sub">定义 Centrifugo Proxy 请求到 NATS subject 的转发规则</p>

    <div class="form-card">
      <NForm label-placement="left" label-width="140">
        <NFormItem label="名称" required :feedback="formErrors.name || undefined" show-label>
          <NInput
            v-model:value="form.name"
            placeholder="device-event"
            :disabled="mode === 'edit'"
          />
        </NFormItem>

        <NFormItem label="启用">
          <NSwitch v-model:value="form.enabled" />
        </NFormItem>

        <NFormItem label="Source">
          <NInput
            v-model:value="form.source"
            placeholder="留空匹配所有类型，如 publish / map_publish"
          />
        </NFormItem>

        <NFormItem label="优先级">
          <NInputNumber v-model:value="form.priority" :min="-9999" :max="9999" style="width:160px" />
          <span style="margin-left:8px;color:#888;font-size:12px">高优先级先匹配</span>
        </NFormItem>

        <NFormItem label="匹配类型" required>
          <NSelect v-model:value="form.match.type" :options="matchTypeOptions" style="width:220px" />
        </NFormItem>

        <NFormItem label="匹配模式" required :feedback="formErrors['match.pattern'] || undefined">
          <MatchConfig v-model:pattern="form.match.pattern" :type="form.match.type" />
        </NFormItem>

        <NFormItem label="目标 Subject" required :feedback="formErrors['target.subject'] || undefined">
          <NInput v-model:value="form.target.subject" placeholder="device.{device_id}.event" />
        </NFormItem>

        <NFormItem label="Fan-out">
          <NSwitch v-model:value="form.continue_on_match" />
          <span style="margin-left:8px;color:#888;font-size:12px">true = 继续匹配；false = first-wins</span>
        </NFormItem>
      </NForm>

      <div class="form-actions">
        <NButton type="primary" :loading="submitting" @click="onSubmit">
          {{ mode === 'new' ? '创建' : '保存' }}
        </NButton>
        <NButton :disabled="submitting" @click="resetForm">重置</NButton>
        <NButton :disabled="submitting" @click="onCancel">取消</NButton>
        <NButton
          v-if="mode === 'edit'"
          type="error"
          ghost
          :disabled="submitting"
          style="margin-left:auto"
          @click="onDelete"
        >
          删除路由
        </NButton>
      </div>
    </div>
  </div>
</template>
