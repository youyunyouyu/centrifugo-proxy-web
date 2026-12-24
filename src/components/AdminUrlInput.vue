<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { useAdminStore } from '@/stores/admin'
import { NInput, NButton, NIcon } from 'naive-ui'
import { Link2 } from 'lucide-vue-next'

const store = useAdminStore()
const local = ref<string>(store.baseURL)
const editing = ref(false)

watch(() => store.baseURL, (v) => { local.value = v })

const current = computed(() => store.baseURL)

function save() {
  store.setBaseURL(local.value)
  editing.value = false
}
</script>

<template>
  <div class="admin-url-input">
    <template v-if="editing">
      <NInput
        v-model:value="local"
        size="small"
        placeholder="http://localhost:9001"
        style="width: 240px"
        @keyup.enter="save"
      >
        <template #prefix>
          <NIcon :size="14"><Link2 /></NIcon>
        </template>
      </NInput>
      <NButton size="small" type="primary" @click="save">保存</NButton>
      <NButton size="small" @click="editing = false">取消</NButton>
    </template>
    <template v-else>
      <NButton text size="small" style="color:#666" @click="editing = true">
        <template #icon><Link2 :size="14" /></template>
        {{ current }}
      </NButton>
    </template>
  </div>
</template>
